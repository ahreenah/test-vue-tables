type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export async function fetchApi(
  method: HttpMethod,
  endpoint: string,
  queryParams: Record<string, string>,
) {
  const queryString = new URLSearchParams({
    ...queryParams,
    key: import.meta.env.VITE_API_KEY,
  }).toString()

  return await fetch(`http://${import.meta.env.VITE_API_HOST}/api${endpoint}?${queryString}`, {
    method,
  })
}
