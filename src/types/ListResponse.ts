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

export interface ListResponse<T> {
  data: Array<T>
  meta: ListResponseMeta
  Links: ListResponseLinks
}
