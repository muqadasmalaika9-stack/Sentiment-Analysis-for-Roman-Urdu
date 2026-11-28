// Thin wrapper around the backend. Relative URLs so the same code works in
// dev (Vite proxies /api) and production (FastAPI serves the built assets).

const TIMEOUT_MS = 15000

export class ApiError extends Error {
  constructor(message, { status = 0, kind = 'network' } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.kind = kind // 'network' | 'timeout' | 'server' | 'validation'
  }
}

async function request(path, options = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const res = await fetch(path, { ...options, signal: controller.signal })

    if (!res.ok) {
      let detail = `Request failed (${res.status})`
      try {
        const body = await res.json()
        if (typeof body?.detail === 'string') detail = body.detail
      } catch {
        // Response had no JSON body; keep the generic message.
      }
      throw new ApiError(detail, {
        status: res.status,
        kind: res.status === 422 ? 'validation' : 'server',
      })
    }

    return await res.json()
  } catch (err) {
    if (err instanceof ApiError) throw err
    if (err.name === 'AbortError') {
      throw new ApiError('The analysis took too long. Try again.', { kind: 'timeout' })
    }
    throw new ApiError(
      'Cannot reach the server. Is the backend running?',
      { kind: 'network' },
    )
  } finally {
    clearTimeout(timer)
  }
}

export function predict(text) {
  return request('/api/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
}

export function fetchExamples() {
  return request('/api/examples')
}
