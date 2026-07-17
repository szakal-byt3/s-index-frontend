const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api/openalex').replace(/\/$/, '');
const API_DEBUG = import.meta.env.DEV || import.meta.env.VITE_API_DEBUG === 'true';

export const OPENALEX_RATE_LIMIT_MESSAGE =
  'The site has temporarily reached OpenAlex’s rate limit, likely because of high traffic. Please try again later. We’re working on hosting our own snapshot of the OpenAlex database to remove this limit and speed up calculations. Until then, the site has limited capacity. Sorry!';

export interface Institution {
  id?: string | null;
  display_name?: string | null;
  country_code?: string | null;
  type?: string | null;
}

export interface AuthorSummary {
  openalex_id: string;
  orcid?: string | null;
  display_name?: string | null;
  longest_name?: string | null;
  full_name?: string | null;
  works_count?: number | null;
  cited_by_count?: number | null;
  h_index?: number | null;
  i10_index?: number | null;
  institution?: Institution | null;
  last_known_institutions?: Institution[];
  domain?: string | null;
  field?: string | null;
}

export interface WorkSummary {
  id: string;
  doi?: string | null;
  title?: string | null;
  type?: string | null;
  publication_year?: number | null;
  cited_by_count?: number | null;
  authors?: AuthorSummary[];
}

export interface EnabledResearcher {
  openalex_id: string;
  orcid?: string | null;
  display_name?: string | null;
  raw_author_name?: string | null;
  datasets?: WorkSummary[];
  source_works?: WorkSummary[];
}

export interface DatasetContribution extends WorkSummary {
  s_index: number;
  enabled_researchers: EnabledResearcher[];
}

export interface AuthorDetail extends AuthorSummary {
  name?: string | null;
  s_index: number;
  's-index'?: number;
  h_index?: number | null;
  'h-index'?: number | null;
  num_datasets: number;
  datasets: DatasetContribution[];
  enabled_researchers: EnabledResearcher[];
  life_sciences?: number;
  social_sciences?: number;
  physical_sciences?: number;
  health_sciences?: number;
  no_domain?: number;
}

export interface DatasetDetail extends WorkSummary {
  s_index: number;
  enabled_researchers: EnabledResearcher[];
  domain?: string | null;
  field?: string | null;
  landing_page_url?: string | null;
  source?: {
    id?: string | null;
    display_name?: string | null;
    type?: string | null;
  } | null;
}

type ApiErrorBody = {
  detail?: string;
  source?: string;
  upstream_status?: number | null;
  upstream_body?: string | null;
  endpoint?: string | null;
  request_id?: string | null;
  failure_hint?: string | null;
  [key: string]: unknown;
};

export class ApiError extends Error {
  status: number;
  url: string;
  requestId: string | null;
  body: ApiErrorBody | string | null;
  source?: string;
  upstreamStatus?: number | null;

  constructor(
    message: string,
    options: {
      status: number;
      url: string;
      requestId: string | null;
      body: ApiErrorBody | string | null;
      source?: string;
      upstreamStatus?: number | null;
    },
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status;
    this.url = options.url;
    this.requestId = options.requestId;
    this.body = options.body;
    this.source = options.source;
    this.upstreamStatus = options.upstreamStatus;
  }
}

function requestId() {
  const cryptoObject = globalThis.crypto;
  if (cryptoObject?.randomUUID) return cryptoObject.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

async function parseBody(response: Response): Promise<ApiErrorBody | string | null> {
  const contentType = response.headers.get('content-type') || '';
  try {
    if (contentType.includes('application/json')) return (await response.json()) as ApiErrorBody;
    const text = await response.text();
    return text || null;
  } catch {
    return null;
  }
}

function bodyMessage(body: ApiErrorBody | string | null): string | null {
  if (!body) return null;
  if (typeof body === 'string') return body;
  if (typeof body.detail === 'string') return body.detail;
  return null;
}

function errorMessage(status: number, body: ApiErrorBody | string | null): string {
  const detail = bodyMessage(body);
  if (status === 404) return detail || 'No matching OpenAlex record was found.';
  if (status === 429) return OPENALEX_RATE_LIMIT_MESSAGE;
  if (status === 502 || status === 503 || status === 504) {
    const hint =
      typeof body === 'object' && body && typeof body.failure_hint === 'string'
        ? body.failure_hint
        : null;
    return (
      detail ||
      hint ||
      'OpenAlex returned an upstream error. Check the backend logs for the matching request ID.'
    );
  }
  return detail || `Request failed with status ${status}`;
}

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  const url = `${API_BASE}${path}`;
  const id = requestId();
  const started = performance.now();

  if (API_DEBUG) {
    console.debug('[S-index API] request', { requestId: id, url });
  }

  let response: Response;
  try {
    response = await fetch(url, {
      signal,
      headers: {
        'X-Request-ID': id,
      },
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    console.error('[S-index API] network error', { requestId: id, url, error });
    throw new Error(
      'Could not reach the S-index backend. Check that the API server and Vite proxy are running.',
    );
  }

  const durationMs = Math.round(performance.now() - started);
  const responseRequestId = response.headers.get('X-Request-ID') || id;

  if (!response.ok) {
    const body = await parseBody(response);
    const apiError = new ApiError(errorMessage(response.status, body), {
      status: response.status,
      url,
      requestId: responseRequestId,
      body,
      source: typeof body === 'object' && body ? String(body.source || '') : undefined,
      upstreamStatus:
        typeof body === 'object' && body ? Number(body.upstream_status || 0) || null : null,
    });

    console.error('[S-index API] response error', {
      requestId: responseRequestId,
      url,
      status: response.status,
      durationMs,
      source: apiError.source,
      upstreamStatus: apiError.upstreamStatus,
      body,
    });
    throw apiError;
  }

  if (API_DEBUG) {
    console.debug('[S-index API] response ok', {
      requestId: responseRequestId,
      url,
      status: response.status,
      durationMs,
    });
  }

  return response.json() as Promise<T>;
}

export function searchAuthors(query: string, perPage = 10, signal?: AbortSignal) {
  return request<{ query: string; count: number; results: AuthorSummary[] }>(
    `/authors/search?q=${encodeURIComponent(query)}&per_page=${perPage}`,
    signal,
  );
}

export function getAuthorByOpenAlexId(openalexId: string, signal?: AbortSignal) {
  return request<AuthorDetail>(`/authors/id/${encodeURIComponent(openalexId)}/detail`, signal);
}

export function getAuthorByOrcid(orcid: string, signal?: AbortSignal) {
  return request<AuthorDetail>(`/authors/orcid/${encodeURIComponent(orcid)}/detail`, signal);
}

export function getDatasetDetail(workId: string, signal?: AbortSignal) {
  return request<DatasetDetail>(`/works/${encodeURIComponent(workId)}/dataset-detail`, signal);
}

export function getRandomAuthor() {
  return request<AuthorSummary>('/authors/random');
}

export function getRandomDataset() {
  return request<DatasetDetail>('/works/random-dataset');
}

export function isOpenAlexRateLimitError(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 429 || error.upstreamStatus === 429);
}

export function formatApiError(error: unknown, fallback: string): string {
  if (isOpenAlexRateLimitError(error)) return OPENALEX_RATE_LIMIT_MESSAGE;
  if (error instanceof ApiError) {
    const requestHint = error.requestId ? ` (request ${error.requestId})` : '';
    const upstreamHint = error.upstreamStatus ? ` OpenAlex status: ${error.upstreamStatus}.` : '';
    return `${error.message}${upstreamHint}${requestHint}`;
  }
  return error instanceof Error ? error.message : fallback;
}
