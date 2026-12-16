export class HttpError extends Error {
  readonly status: number

  constructor(status: number, url: string) {
    super(`Помилка запиту ${status}: ${url}`)
    this.name = 'HttpError'
    this.status = status
  }
}

export interface RequestOptions {
  /** Дозволяє скасувати запит, якщо його результат уже не потрібен. */
  signal?: AbortSignal
}

export async function getJson<T>(url: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(url, {
    signal: options.signal,
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) {
    throw new HttpError(response.status, url)
  }

  return response.json() as Promise<T>
}

export function isHttpError(error: unknown, status?: number): error is HttpError {
  return error instanceof HttpError && (status === undefined || error.status === status)
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}
