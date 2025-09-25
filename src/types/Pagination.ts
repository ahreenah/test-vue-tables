export default interface Pagination {
  page: number
  rowsPerPage: number
  sortBy: string | null
  descending: boolean
  rowsNumber?: number
}
