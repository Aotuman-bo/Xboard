export function formatBytes(bytes: number | null | undefined, digits = 2): string {
  if (bytes === null || bytes === undefined || isNaN(bytes)) return '0 B'
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
  const i = Math.min(Math.floor(Math.log(Math.abs(bytes)) / Math.log(1024)), units.length - 1)
  const value = bytes / Math.pow(1024, i)
  return `${value.toFixed(i === 0 ? 0 : digits)} ${units[i]}`
}

export function formatMoney(cents: number | null | undefined, symbol = '¥'): string {
  if (cents === null || cents === undefined) return `${symbol}0.00`
  return `${symbol}${(cents / 100).toFixed(2)}`
}

export function formatDate(ts: number | null | undefined, withTime = true): string {
  if (!ts) return '—'
  const d = new Date(ts * 1000)
  const pad = (n: number) => String(n).padStart(2, '0')
  const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  return withTime ? `${date} ${pad(d.getHours())}:${pad(d.getMinutes())}` : date
}

export function daysUntil(ts: number | null | undefined): number | null {
  if (!ts) return null
  return Math.ceil((ts * 1000 - Date.now()) / 86400000)
}

export const PERIODS = [
  'month_price',
  'quarter_price',
  'half_year_price',
  'year_price',
  'two_year_price',
  'three_year_price',
  'onetime_price',
  'reset_price'
] as const

export type Period = (typeof PERIODS)[number]

export const PERIOD_I18N: Record<Period, string> = {
  month_price: 'period.month',
  quarter_price: 'period.quarter',
  half_year_price: 'period.halfYear',
  year_price: 'period.year',
  two_year_price: 'period.twoYear',
  three_year_price: 'period.threeYear',
  onetime_price: 'period.onetime',
  reset_price: 'period.reset'
}

export function availablePeriods(plan: Record<string, any>): Period[] {
  return PERIODS.filter((p) => plan[p] !== null && plan[p] !== undefined)
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const el = document.createElement('textarea')
    el.value = text
    el.style.position = 'fixed'
    el.style.opacity = '0'
    document.body.appendChild(el)
    el.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(el)
    return ok
  }
}