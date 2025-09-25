import { fetchApi } from '.'

interface SalesRequestParams {
  dateFrom: string
  page: number
  limit: number
  dateTo?: string
}

export interface Sale {
  g_number: string
  date: string
  last_change_date: string
  supplier_article: string
  tech_size: string
  barcode: number
  total_price: string
  discount_percent: string
  is_supply: boolean
  is_realization: boolean
  promo_code_discount: null
  warehouse_name: string
  country_name: string
  oblast_okrug_name: string
  region_name: string
  income_id: number
  sale_id: string
  odid: null
  spp: string
  for_pay: string
  finished_price: string
  price_with_disc: string
  nm_id: number
  subject: string
  category: string
  brand: string
  is_storno: null
}

interface ListResponseMeta {
  current_page: number
  from: number
  last_page: number
  to: number
  total: number
}

interface ListResponseLinks {
  first: string
  last: string
  prev: string
  next: string
}

interface ListResponse<T> {
  data: Array<T>
  meta: ListResponseMeta
  Links: ListResponseLinks
}

export async function getSales({
  limit,
  page,
  dateFrom,
  dateTo,
}: SalesRequestParams): Promise<ListResponse<Sale>> {
  const response = await fetchApi<ListResponse<Sale>>('GET', '/sales', {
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
