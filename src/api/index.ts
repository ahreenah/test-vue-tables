type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export async function fetchApi<T>(
  method: HttpMethod,
  endpoint: string,
  queryParams: Record<string, string | number | undefined>,
) {
  const queryString = new URLSearchParams({
    ...queryParams,
    key: import.meta.env.VITE_API_KEY,
  }).toString()

  const response = await fetch(
    `http://${import.meta.env.VITE_API_HOST}/api${endpoint}?${queryString}`,
    {
      method,
    },
  )

  return (await response.json()) as T
}
