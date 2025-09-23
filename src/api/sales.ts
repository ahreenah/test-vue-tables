import { fetchApi } from '.'

export async function getSales() {
  return await fetchApi('GET', '/sales', {
    dateFrom: '2025-08-01',
    dateTo: '2025-08-02',
  })
}
