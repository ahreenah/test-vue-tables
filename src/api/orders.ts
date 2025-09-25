import type { ListResponse } from '@/types/ListResponse'
import { fetchApi } from '.'
import type { Nullable } from '@/types/Nullable'

interface SalesRequestParams {
  dateFrom: string
  page: number
  limit: number
  dateTo?: string
}

export interface Order {
  // common fields
  date: string
  last_change_date: string
  supplier_article: string
  tech_size: string
  barcode: number
  warehouse_name: string
  category: string
  brand: string
  subject: string
  nm_id: number
  // order-specific-fields
  g_number: string
  oblast: string
  is_cancel: boolean
  cancel_dt: Nullable<string>
  total_price: string
  discount_percent: string
  odid: null
  income_id: number
}

export async function getOrders({
  limit,
  page,
  dateFrom,
  dateTo,
}: SalesRequestParams): Promise<ListResponse<Order>> {
  const response = await fetchApi<ListResponse<Order>>('GET', '/orders', {
    dateFrom,
    limit,
    page,
    ...(dateTo ? { dateTo } : {}),
  })
  return {
    ...response,
    data: response.data.map((item) => ({
      ...item,
      total_price: Number(item.total_price).toFixed(2),
    })),
  }
}
