export type SearchKind = 'openalex-author' | 'orcid' | 'name';

export function normalizeOpenAlexAuthorId(value: string): string | null {
  const id = value.trim().match(/(?:openalex\.org\/)?(A\d+)\/?$/i)?.[1];
  return id ? id.toUpperCase() : null;
}

export function normalizeOpenAlexWorkId(value: string): string | null {
  const id = value.trim().match(/(?:openalex\.org\/)?(W\d+)\/?$/i)?.[1];
  return id ? id.toUpperCase() : null;
}

export function normalizeOrcid(value: string): string | null {
  const trimmed = value.trim().replace(/^https?:\/\/orcid\.org\//i, '');
  const match = trimmed.match(/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/i);
  return match ? trimmed.toUpperCase() : null;
}

export function getSearchKind(value: string): SearchKind {
  if (normalizeOpenAlexAuthorId(value)) return 'openalex-author';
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
