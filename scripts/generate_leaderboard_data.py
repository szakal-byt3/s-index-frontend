#!/usr/bin/env python3
"""Generate the committed static researcher leaderboard snapshot."""

from __future__ import annotations

import argparse
import csv
import json
import re
import sys
from pathlib import Path
from typing import TypedDict


FRONTEND_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_INPUT = FRONTEND_ROOT.parent / "cleaned_data.csv"
DEFAULT_OUTPUT = (
    FRONTEND_ROOT
    / "src"
    / "core"
    / "data"
    / "researcherLeaderboard.generated.json"
)
RANKING_SIZE = 25
REQUIRED_COLUMNS = {
    "openalex_id",
    "name",
    "s_index",
    "h_index",
    "cited_by_count",
    "num_datasets",
    "primary_domain",
}
SOURCE_DOMAINS = (
    "Life Sciences",
    "Physical Sciences",
    "Health Sciences",
    "Social Sciences",
    "no_domain",
)
OUTPUT_DOMAINS = (
    "All Domains",
    "Life Sciences",
    "Physical Sciences",
    "Health Sciences",
    "Social Sciences",
    "Unclassified",
)
OPENALEX_AUTHOR_ID = re.compile(r"A\d+")
HIDDEN_STEWARD_IDS = (
    "A5001290144",
    "A5057927661",
    "A5000890981",
    "A5010930368",
    "A5011750267",
    "A5103535824",
    "A5104269129",
    "A5014649294",
    "A5021161256",
    # A5054495364 and A5006255538 were removed in the 2026-07-25 third-pass audit:
    # both scores came entirely from journal-ingested scielo.figshare.com article mirrors.
)


class LeaderboardEntry(TypedDict):
    openalexId: str
    name: str
    sIndex: int
    hIndex: int
    citedByCount: int
    numDatasets: int
    domain: str


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--input",
        type=Path,
        default=DEFAULT_INPUT,
        help=f"Source CSV (default: {DEFAULT_INPUT})",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=DEFAULT_OUTPUT,
        help=f"Generated JSON (default: {DEFAULT_OUTPUT})",
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Fail if the committed snapshot does not match the source CSV.",
    )
    return parser.parse_args()


def parse_non_negative_int(raw_value: str | None, field: str, line: int) -> int:
    value = (raw_value or "").strip()
    try:
        parsed = int(value)
    except ValueError as error:
        raise ValueError(f"line {line}: {field} must be an integer, got {value!r}") from error

    if parsed < 0:
        raise ValueError(f"line {line}: {field} must be non-negative, got {parsed}")
    return parsed


def read_entries(source: Path) -> list[LeaderboardEntry]:
    if not source.is_file():
        raise ValueError(f"source CSV not found: {source}")

    entries: list[LeaderboardEntry] = []
    seen_ids: set[str] = set()

    with source.open(newline="", encoding="utf-8-sig") as csv_file:
        reader = csv.DictReader(csv_file)
        columns = set(reader.fieldnames or [])
        missing = sorted(REQUIRED_COLUMNS - columns)
        if missing:
            raise ValueError(f"source CSV is missing required columns: {', '.join(missing)}")

        for line, row in enumerate(reader, start=2):
            openalex_id = (row.get("openalex_id") or "").strip().upper()
            name = (row.get("name") or "").strip()
            source_domain = (row.get("primary_domain") or "").strip()

            if not OPENALEX_AUTHOR_ID.fullmatch(openalex_id):
                raise ValueError(f"line {line}: invalid OpenAlex author ID {openalex_id!r}")
            if openalex_id in seen_ids:
                raise ValueError(f"line {line}: duplicate OpenAlex author ID {openalex_id}")
            if not name:
                raise ValueError(f"line {line}: name must not be blank")
            if source_domain not in SOURCE_DOMAINS:
                raise ValueError(f"line {line}: unrecognized primary_domain {source_domain!r}")

            seen_ids.add(openalex_id)
            entries.append(
                {
                    "openalexId": openalex_id,
                    "name": name,
                    "sIndex": parse_non_negative_int(row.get("s_index"), "s_index", line),
                    "hIndex": parse_non_negative_int(row.get("h_index"), "h_index", line),
                    "citedByCount": parse_non_negative_int(
                        row.get("cited_by_count"), "cited_by_count", line
                    ),
                    "numDatasets": parse_non_negative_int(
                        row.get("num_datasets"), "num_datasets", line
                    ),
                    "domain": "Unclassified" if source_domain == "no_domain" else source_domain,
                }
            )

    if not entries:
        raise ValueError("source CSV contains no researcher rows")
    return entries


def ranking_key(entry: LeaderboardEntry) -> tuple[int, int, str, str]:
    return (
        -entry["sIndex"],
        -entry["citedByCount"],
        entry["name"].casefold(),
        entry["openalexId"],
    )


def build_snapshot(entries: list[LeaderboardEntry]) -> dict[str, object]:
    if len(HIDDEN_STEWARD_IDS) != len(set(HIDDEN_STEWARD_IDS)):
        raise ValueError("hidden steward IDs must be unique")

    buckets: dict[str, list[LeaderboardEntry]] = {}
    for domain in OUTPUT_DOMAINS:
        domain_entries = (
            entries
            if domain == "All Domains"
            else [entry for entry in entries if entry["domain"] == domain]
        )
        candidates = [entry for entry in domain_entries if entry["sIndex"] > 0]
        buckets[domain] = sorted(candidates, key=ranking_key)[:RANKING_SIZE]

    entries_by_id = {entry["openalexId"]: entry for entry in entries}
    missing_hidden_stewards = [
        openalex_id for openalex_id in HIDDEN_STEWARD_IDS if openalex_id not in entries_by_id
    ]
    if missing_hidden_stewards:
        raise ValueError(
            "hidden steward IDs not found in source CSV: "
            + ", ".join(missing_hidden_stewards)
        )

    return {
        "sourceRowCount": len(entries),
        "rankingSize": RANKING_SIZE,
        "buckets": buckets,
        "hiddenStewards": [entries_by_id[openalex_id] for openalex_id in HIDDEN_STEWARD_IDS],
    }


def serialize_snapshot(snapshot: dict[str, object]) -> str:
    return json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n"


def main() -> int:
    args = parse_args()
    try:
        serialized = serialize_snapshot(build_snapshot(read_entries(args.input.resolve())))
    except (OSError, ValueError) as error:
        print(f"leaderboard generation failed: {error}", file=sys.stderr)
        return 1

    output = args.output.resolve()
    if args.check:
        if not output.is_file() or output.read_text(encoding="utf-8") != serialized:
            print(
                f"leaderboard snapshot is stale; run `npm run generate:leaderboards` to update {output}",
                file=sys.stderr,
            )
            return 1
        print(f"leaderboard snapshot is current: {output}")
        return 0

    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(serialized, encoding="utf-8")
    print(f"wrote leaderboard snapshot for {json.loads(serialized)['sourceRowCount']:,} researchers to {output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
