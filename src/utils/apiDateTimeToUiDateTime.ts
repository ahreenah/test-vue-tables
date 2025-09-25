export default function apiDateTimeToUiDateTime(apiDateTime: string | undefined) {
  if (!apiDateTime) return '-'
  const [apiDate, apiTime] = apiDateTime.split(' ')
  const [year, month, date] = apiDate.split('-')
  return `${date}.${month}.${year} ${apiTime}`
}
