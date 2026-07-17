#!/usr/bin/env python3
"""Generate bounded, static researcher previews for featured datasets.

Each output contains dataset metadata plus 100 unique researchers drawn from
the 100 most-cited qualifying works that cite the dataset. The generated files
are frontend assets; serving them does not call the S-index backend or OpenAlex.
"""

from __future__ import annotations

import argparse
import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any


PROJECT_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_OUTPUT_DIR = PROJECT_ROOT / "src" / "core" / "data" / "static-dataset-snapshots"
DEFAULT_ENV_FILE = PROJECT_ROOT.parent / "s-index-backend" / ".env"
OPENALEX_BASE_URL = "https://api.openalex.org"
PREVIEW_SIZE = 100
PUBLICATION_TYPES = (
    "article",
    "book-chapter",
    "dissertation",
    "preprint",
    "book",
    "review",
    "letter",
    "report",
)
WORK_SELECT = ",".join(
    (
        "id",
        "doi",
        "title",
        "display_name",
        "type",
        "publication_year",
        "cited_by_count",
        "authorships",
    )
)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("work_ids", nargs="+", help="OpenAlex work IDs to snapshot")
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=DEFAULT_OUTPUT_DIR,
        help=f"Generated JSON directory (default: {DEFAULT_OUTPUT_DIR})",
    )
    parser.add_argument(
        "--env-file",
        type=Path,
        default=DEFAULT_ENV_FILE,
        help="Optional .env containing OPENALEX_API_KEY and OPENALEX_MAILTO",
    )
    return parser.parse_args()


def load_openalex_credentials(env_file: Path) -> dict[str, str]:
    values: dict[str, str] = {}
    if env_file.is_file():
        for raw_line in env_file.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            values[key.strip()] = value.strip().strip("\"'")

    api_key = os.environ.get("OPENALEX_API_KEY") or values.get("OPENALEX_API_KEY")
    mailto = (
        os.environ.get("OPENALEX_MAILTO")
        or os.environ.get("OPENALEX_EMAIL")
        or values.get("OPENALEX_MAILTO")
        or values.get("OPENALEX_EMAIL")
    )
    return {
        key: value
        for key, value in (("api_key", api_key), ("mailto", mailto))
        if value
    }


def get_json(path: str, params: dict[str, Any], credentials: dict[str, str]) -> dict:
    query = urllib.parse.urlencode({**credentials, **params})
    request = urllib.request.Request(
        f"{OPENALEX_BASE_URL}{path}?{query}",
        headers={"User-Agent": "s-index-static-snapshot-generator/1.0"},
    )

    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            if error.code not in {429, 500, 502, 503, 504} or attempt == 2:
                raise
            retry_after = error.headers.get("Retry-After", "")
            delay = int(retry_after) if retry_after.isdigit() else 2**attempt
            time.sleep(min(delay, 15))

    raise RuntimeError("OpenAlex request retry loop exited unexpectedly")


def short_id(value: str | None) -> str | None:
    return value.rstrip("/").rsplit("/", 1)[-1] if value else None


def source_work(work: dict) -> dict:
    return {
        "id": short_id(work.get("id")),
        "doi": work.get("doi"),
        "title": work.get("title") or work.get("display_name"),
        "type": work.get("type"),
        "publication_year": work.get("publication_year"),
        "cited_by_count": work.get("cited_by_count"),
    }


def build_snapshot(work_id: str, credentials: dict[str, str]) -> dict:
    dataset = get_json(
        f"/works/{work_id}",
        {"select": "id,publication_year,cited_by_count,authorships"},
        credentials,
    )
    excluded_author_ids = {
        short_id((authorship.get("author") or {}).get("id"))
        for authorship in dataset.get("authorships", [])
    }

    works = get_json(
        "/works",
        {
            "filter": f"cites:{work_id},type:{'|'.join(PUBLICATION_TYPES)}",
            "sort": "cited_by_count:desc",
            "per_page": 100,
            "select": WORK_SELECT,
        },
        credentials,
    )

    researchers: dict[str, dict] = {}
    for work in works.get("results", []):
        work_reference = source_work(work)
        for authorship in work.get("authorships", []):
            author = authorship.get("author") or {}
            author_id = short_id(author.get("id"))
            if not author_id or author_id in excluded_author_ids:
                continue

            if author_id not in researchers:
                researchers[author_id] = {
                    "openalex_id": author_id,
                    "orcid": short_id(author.get("orcid")),
                    "display_name": author.get("display_name")
                    or authorship.get("raw_author_name"),
                    "raw_author_name": authorship.get("raw_author_name"),
                    "source_works": [work_reference],
                }
            if len(researchers) == PREVIEW_SIZE:
                break
        if len(researchers) == PREVIEW_SIZE:
            break

    if len(researchers) != PREVIEW_SIZE:
        raise RuntimeError(
            f"{work_id}: expected {PREVIEW_SIZE} preview researchers, found {len(researchers)}"
        )

    today = date.today()
    return {
        "workId": work_id,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "calculatedOn": f"{today:%B} {today.day}, {today.year}",
        "selection": (
            "First 100 unique qualifying researchers encountered in the "
            "100 most-cited citing works"
        ),
        "publicationYear": dataset.get("publication_year"),
        "citedByCount": dataset.get("cited_by_count"),
        "researchers": list(researchers.values()),
    }


def main() -> int:
    args = parse_args()
    credentials = load_openalex_credentials(args.env_file)
    args.output_dir.mkdir(parents=True, exist_ok=True)

    for raw_work_id in args.work_ids:
        work_id = raw_work_id.strip().upper()
        if not work_id.startswith("W") or not work_id[1:].isdigit():
            raise ValueError(f"Invalid OpenAlex work ID: {raw_work_id}")

        snapshot = build_snapshot(work_id, credentials)
        output_path = args.output_dir / f"{work_id}.generated.json"
        output_path.write_text(
            json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        print(f"wrote {work_id}: {len(snapshot['researchers'])} researchers -> {output_path}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
