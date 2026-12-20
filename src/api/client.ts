/** How long a request may take before it is aborted. */
export const REQUEST_TIMEOUT_MS = 10_000

/** Base URL of the backend API, without a trailing slash. */
export const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '')

/** A response with a non-2xx status. `body` is the parsed response body. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export type QueryParams = Record<string, string | number | boolean | null | undefined>

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  /** Sent as JSON. */
  body?: unknown
  /** Appended to the URL; null and undefined values are left out. */
  query?: QueryParams
  /** Milliseconds before the request is aborted. */
  timeout?: number
}

function buildUrl(path: string, query: QueryParams = {}): string {
  const url = `${API_BASE_URL}/${path.replace(/^\/+/, '')}`
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== null && value !== undefined) params.append(key, String(value))
  }
  const search = params.toString()
  return search ? `${url}?${search}` : url
}

async function parseBody(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined
  const type = response.headers.get('Content-Type') ?? ''
  return type.includes('application/json') ? response.json() : response.text()
}

/**
 * Sends a request to the API and resolves with the parsed body.
 * Rejects with `ApiError` on a non-2xx status, and with the abort reason on timeout or cancel.
 *
 * The body is `unknown` on purpose: validate it with a schema before use.
 */
export async function request(path: string, options: RequestOptions = {}): Promise<unknown> {
  const { body, query, timeout = REQUEST_TIMEOUT_MS, signal, headers, ...init } = options

  const requestHeaders = new Headers(headers)
  requestHeaders.set('Accept', 'application/json')
  if (body !== undefined) requestHeaders.set('Content-Type', 'application/json')

  const timeoutSignal = AbortSignal.timeout(timeout)
  const response = await fetch(buildUrl(path, query), {
    ...init,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal,
  })

  const data = await parseBody(response)
  if (!response.ok) {
    throw new ApiError(`Request failed with status ${response.status}`, response.status, data)
  }
  return data
}
