import { expect, it } from 'vitest'
import { classifyEntries, type VatEntry } from '../classify'
import { computeVatReturn } from '../compute'

const line = (code: string, value: number) => ({ code, debitCents: Math.max(value, 0), creditCents: Math.max(-value, 0) })
function sale(reference: string, base: number, vat: number): VatEntry {
  return { id: reference, number: 'SEC-' + reference, journalCode: 'VE', reference, date: '2026-01-01',
    lines: [line('411', base + vat), line('706100', -base), line('44574', -vat)] }
}
function receipt(invoice: VatEntry, id: string, vat: number): VatEntry {
  return { ...invoice, id, number: 'SEC-EXT-' + id.repeat(64), journalCode: 'OD', date: '2026-01-02',
    lines: [line('44574', vat), line('44571', -vat)] }
}

const first = sale('FAC-2026-000001', 4538, 908)
const other = sale('FAC-2026-000002', 750, 150)
const half = receipt(first, 'a', 454)
const rest = receipt(first, 'b', 454)

it('reports only paid services on A1 and 08, with no change to tax due', () => {
  const entries = [rest, other, first, receipt(other, 'c', 150), half]
  const movements = classifyEntries(entries)
  expect(movements.unidentified).toEqual([])
  expect(movements.pendingCollectedCents).toBe(0)
  const report = computeVatReturn({ movements, form: 'CA3', creditCarriedCents: 0 })
  expect(report.lines.find(l => l.code === 'A1')?.baseCents).toBe(5288)
  expect(report.lines.find(l => l.code === '08')).toMatchObject({ baseCents: 5288, amountCents: 1058 })
  expect(report.result.booksNetCents).toBe(1058)
  expect(classifyEntries([first, half]).collected).toEqual([{ rateBp: 2000, baseCents: 2269, vatCents: 454 }])
})

it('preserves the final cent across partial receipts', () => {
  const odd = sale('FAC-2026-000003', 1001, 200)
  expect(classifyEntries([odd, receipt(odd, 'a', 100), receipt(odd, 'b', 100)]).collected[0].baseCents).toBe(1001)
})

it('leaves missing, mixed, duplicate, inconsistent and unrelated sources for review', () => {
  for (const entries of [[half], [first, { ...first, id: 'dup' }, half],
    [first, { ...half, number: 'manual' }], [first, { ...half, date: '2025-12-01' }],
    [first, { ...half, reference: other.reference }], [first, half, { ...half, id: 'dup' }],
    [first, half, receipt(first, 'd', 455)], [{ ...first, lines: [...first.lines, line('706200', 1)] }, half]]) {
    const m = classifyEntries(entries)
    expect(m.collected).toEqual([])
    expect(m.unidentified.length).toBeGreaterThan(0)
  }
})
