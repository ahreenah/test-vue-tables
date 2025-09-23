export default function uiDateToApiDate(uiDate: string) {
  const [date, month, year] = uiDate.split('.')
  return `${year}-${month}-${date}`
}
