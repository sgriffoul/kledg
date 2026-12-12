import { expect, it } from 'vitest'
import { classifyEntries, type VatEntry } from '../classify'
import { computeVatReturn } from '../compute'

function advance(base: number, vat: number, offset = '44566'): VatEntry {
  const line = (code: string, debitCents: number, creditCents: number) => ({ code, debitCents, creditCents })
  return { reference: String(base), id: String(base), number: String(base), date: '2026-01-01', journalCode: 'AC',
    purchase: { number: String(base), serviceBaseCents: base },
    lines: [line('4091', base, 0), line('401000', 0, base), line(offset, vat, 0), line('4452', 0, vat)] }
}

it('allocates the booked tax once and leaves the deduction unchanged', () => {
  const movements = classifyEntries([advance(1234, 247), advance(1051, 210), advance(1015, 203)])
  const report = computeVatReturn({ movements, form: 'CA3', creditCarriedCents: 0 })
  expect(movements.unidentified).toEqual([])
  expect(movements.deductibleOtherCents).toBe(660)
  expect(report.lines.find(l => l.code === '08')).toMatchObject({ baseCents: 3300, amountCents: 660 })
  expect(report.lines.find(l => l.code === 'A3')?.baseCents).toBe(3300)
  expect(report.result.booksNetCents).toBe(0)
})

it('does not create deductible VAT for a non-deductible advance', () => {
  const m = classifyEntries([advance(1000, 200, '6352')])
  expect(m.unidentified).toEqual([])
  expect(m.deductibleOtherCents).toBe(0)
})

it('keeps missing, inconsistent and ambiguous evidence for review', () => {
  const e = advance(1000, 200)
  for (const candidate of [{ ...e, purchase: undefined }, advance(1000, 199),
    { ...e, purchase: { number: '1', serviceBaseCents: 999 } }, advance(1000, 200, '512')]) {
    expect(classifyEntries([candidate]).unidentified).toHaveLength(1)
  }
  expect(classifyEntries([{ ...e, lines: e.lines.slice(0, 2) }]).groups.autoliquidation).toBe(0)
})
