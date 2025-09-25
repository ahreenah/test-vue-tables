import type { ListResponse } from '@/types/ListResponse'
import { fetchApi } from '.'

interface StocksRequestParams {
  dateFrom: string
  page: number
  limit: number
  dateTo?: string
}

export interface Stock {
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
  // stock-specific-fields

  quantity: number
  is_supply: boolean
  is_realization: boolean
  quantity_full: number
  in_way_to_client: number
  in_way_from_client: number
  sc_code: number
  price: string
  discount: string
}

export async function getStocks({
  limit,
  page,
  dateFrom,
  dateTo,
}: StocksRequestParams): Promise<ListResponse<Stock>> {
  const response = await fetchApi<ListResponse<Stock>>('GET', '/stocks', {
    dateFrom,
    limit,
    page,
    ...(dateTo ? { dateTo } : {}),
  })
  return {
    ...response,
    data: response.data,
  }
}
