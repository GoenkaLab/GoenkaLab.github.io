import { describe, expect, it } from 'vitest'
import {
  compareIsoDateLiteralsDesc,
  formatIsoDateLiteral,
  formatIsoMonthYearLiteral,
} from '../lib/date'

describe('literal ISO date helpers', () => {
  it('formats full dates without constructing a Date object', () => {
    expect(formatIsoDateLiteral('2025-09-08')).toBe('September 8, 2025')
    expect(formatIsoMonthYearLiteral('2025-09-08')).toBe('Sep 2025')
  })

  it('falls back to the original string for unexpected formats', () => {
    expect(formatIsoDateLiteral('2025/09/08')).toBe('2025/09/08')
    expect(formatIsoMonthYearLiteral('soon')).toBe('soon')
  })

  it('sorts ISO literals newest first by string value', () => {
    expect(['2022-01-12', '2025-09-08', '2023-11-28'].sort(compareIsoDateLiteralsDesc))
      .toEqual(['2025-09-08', '2023-11-28', '2022-01-12'])
  })
})