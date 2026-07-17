export type SearchKind = 'openalex-author' | 'openalex-work' | 'orcid' | 'name';

function normalizeOpenAlexId(value: string, prefix: 'A' | 'W'): string | null {
  const pattern = new RegExp(
    `^(?:https?://)?openalex\\.org/(${prefix}\\d+)/?$|^(${prefix}\\d+)$`,
    'i',
  );
  const match = value.trim().match(pattern);
  const id = match?.[1] || match?.[2];
  return id ? id.toUpperCase() : null;
}

export function normalizeOpenAlexAuthorId(value: string): string | null {
  return normalizeOpenAlexId(value, 'A');
}

export function normalizeOpenAlexWorkId(value: string): string | null {
  return normalizeOpenAlexId(value, 'W');
}

export function normalizeOrcid(value: string): string | null {
  const trimmed = value.trim().replace(/^https?:\/\/orcid\.org\//i, '');
  const match = trimmed.match(/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/i);
  return match ? trimmed.toUpperCase() : null;
}

export function getSearchKind(value: string): SearchKind {
  if (normalizeOpenAlexAuthorId(value)) return 'openalex-author';
  if (normalizeOpenAlexWorkId(value)) return 'openalex-work';
  if (normalizeOrcid(value)) return 'orcid';
  return 'name';
}

export function displayDoi(doi?: string | null): string {
  if (!doi) return 'No DOI listed';
  return doi.replace(/^https?:\/\/doi\.org\//i, '');
}

export function doiHref(doi?: string | null): string | null {
  if (!doi) return null;
  return doi.startsWith('http') ? doi : `https://doi.org/${doi}`;
}

export function compactNumber(value?: number | null): string {
  if (value === null || value === undefined) return '—';
  return value.toLocaleString();
}
