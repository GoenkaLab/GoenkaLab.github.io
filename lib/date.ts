const LONG_MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const

const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

type IsoDateParts = {
  year: number
  month: number
  day: number
}

function parseIsoDateLiteral(dateString: string): IsoDateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])

  if (!Number.isInteger(year) || month < 1 || month > 12 || day < 1 || day > 31) {
    return null
  }

  return { year, month, day }
}

export function compareIsoDateLiteralsDesc(left: string, right: string): number {
  if (left === right) return 0
  return left < right ? 1 : -1
}

export function formatIsoDateLiteral(dateString: string): string {
  const parsed = parseIsoDateLiteral(dateString)
  if (!parsed) return dateString

  return `${LONG_MONTH_NAMES[parsed.month - 1]} ${parsed.day}, ${parsed.year}`
}

export function formatIsoMonthYearLiteral(dateString: string): string {
  const parsed = parseIsoDateLiteral(dateString)
  if (!parsed) return dateString

  return `${SHORT_MONTH_NAMES[parsed.month - 1]} ${parsed.year}`
}