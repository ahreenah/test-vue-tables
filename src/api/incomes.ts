import type { ListResponse } from '@/types/ListResponse'
import { fetchApi } from '.'

interface IncomesRequestParams {
  dateFrom: string
  page: number
  limit: number
  dateTo?: string
}

export interface Income {
  // common fields
  date: string
  last_change_date: string
  supplier_article: string
  tech_size: string
  barcode: number
  warehouse_name: string
  nm_id: number
  // income-specific-fields

  income_id: number
  number: string
  quantity: number
  total_price: string
  date_close: string
}

export async function getIncomes({
  limit,
  page,
  dateFrom,
  dateTo,
}: IncomesRequestParams): Promise<ListResponse<Income>> {
  const response = await fetchApi<ListResponse<Income>>('GET', '/incomes', {
    dateFrom,
    limit,
    page,
    ...(dateTo ? { dateTo } : {}),
  })
  return response
}
