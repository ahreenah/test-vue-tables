export default function apiDateToUiDate(uiDate: string) {
  const [year, month, date] = uiDate.split('-')
  return `${date}.${month}.${year}`
}
