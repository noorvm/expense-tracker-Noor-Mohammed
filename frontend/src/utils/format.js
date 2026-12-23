export const STORAGE_KEY = 'transactions'

export const CATEGORIES = {
  income: ['Salary', 'Investments', 'Other'],
  expense: ['Food', 'Transportation', 'Rent & Bills', 'Other']
}

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})

export function formatCurrency(value) {
  const numeric = Number(value) || 0
  return currencyFormatter.format(numeric)
}

export function formatSignedCurrency(value, type) {
  const formatted = formatCurrency(Math.abs(Number(value) || 0))
  return type === 'income' ? `+${formatted}` : `-${formatted}`
}

export function getTodayISO() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getCurrentMonthKey() {
  return getTodayISO().slice(0, 7)
}

function parseISODate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null
  const parts = dateStr.split('-').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null
  return new Date(parts[0], parts[1] - 1, parts[2])
}

export function formatDateGroupLabel(dateStr) {
  const dateObj = parseISODate(dateStr)
  if (!dateObj) return dateStr || 'Undated'

  const todayStr = getTodayISO()
  if (dateStr === todayStr) return 'Today'

  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`
  if (dateStr === yStr) return 'Yesterday'

  const sameYear = dateObj.getFullYear() === new Date().getFullYear()
  return dateObj.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' })
  })
}

export function formatShortDate(dateStr) {
  const dateObj = parseISODate(dateStr)
  if (!dateObj) return dateStr || ''
  return dateObj.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

export function formatMonthLabel(monthKey) {
  if (!monthKey || typeof monthKey !== 'string') return monthKey
  const [year, month] = monthKey.split('-').map(Number)
  if (Number.isNaN(year) || Number.isNaN(month)) return monthKey
  return new Date(year, month - 1, 1).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric'
  })
}

export function loadStoredTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      item =>
        item &&
        typeof item === 'object' &&
        (item.type === 'income' || item.type === 'expense') &&
        Number.isFinite(Number(item.amount))
    ).map(item => ({
      ...item,
      id: String(item.id),
      amount: Number(item.amount),
      description: String(item.description || ''),
      date: String(item.date || getTodayISO()),
      category: String(item.category || 'Other')
    }))
  } catch {
    return []
  }
}

export function getCategoryTone(category, type) {
  if (type === 'income') {
    return 'tone-pine'
  }
  switch (category) {
    case 'Food':
      return 'tone-amber'
    case 'Transportation':
      return 'tone-slate'
    case 'Rent & Bills':
      return 'tone-brick'
    default:
      return 'tone-neutral'
  }
}
