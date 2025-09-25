export default function formatDiscount(discount: number | undefined) {
  if (!discount) return ''
  return `${discount}%`
}
