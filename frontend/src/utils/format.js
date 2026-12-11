// Display helpers for money, dates and names

// Change both for another currency, e.g. 'ro-RO' + 'RON'
const LOCALE = 'en-US'
const CURRENCY = 'USD'

const moneyFormatter = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: CURRENCY,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

// 1234.5 -> "$1,234.50"
export function formatMoney(amount) {
  return moneyFormatter.format(Number(amount) || 0)
}

// "+$50.00" for income, "−$50.00" for expense
export function formatSignedAmount(amount, type) {
  const sign = type === 'income' ? '+' : '−' // real minus sign
  return sign + formatMoney(Math.abs(amount))
}

// "2026-11-20" as a LOCAL date (new Date(iso) would be UTC and can shift the day)
export function parseISODate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(year, month - 1, day)
}

const dateFormatter = new Intl.DateTimeFormat(LOCALE, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

// "2026-11-20" -> "Nov 20, 2026"
export function formatDate(isoDate) {
  return dateFormatter.format(parseISODate(isoDate))
}

const monthFormatter = new Intl.DateTimeFormat(LOCALE, { month: 'long', year: 'numeric' })

// "2026-11-20" -> "November 2026"
export function formatMonth(isoDate) {
  return monthFormatter.format(parseISODate(isoDate))
}

// Today as "YYYY-MM-DD", local time zone
export function todayISO() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

// "ana.popescu@mail.com" -> "Ana"
export function nameFromEmail(email = '') {
  const first = email.split('@')[0].split(/[._-]/)[0] || ''
  return first.charAt(0).toUpperCase() + first.slice(1)
}

export function greeting(date = new Date()) {
  const hour = date.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}
