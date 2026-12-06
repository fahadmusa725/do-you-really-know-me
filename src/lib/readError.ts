export async function readError(res: Response, fallback?: string): Promise<string> {
  try {
    const data = await res.json()
    if (data && typeof data === 'object') {
      if (typeof data.error === 'string' && data.error.trim()) {
        return data.error
      }
      if (Array.isArray(data.errors) && data.errors[0]?.message) {
        return String(data.errors[0].message)
      }
    }
  } catch {
    // Ignore JSON parse errors
  }
  return fallback || `Request failed (${res.status})`
}
