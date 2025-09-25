export default function apiDateToUiDate(uiDate: string | undefined) {
  if (!uiDate) return '-'
  const [year, month, date] = uiDate.split('-')
  return `${date}.${month}.${year}`
}
