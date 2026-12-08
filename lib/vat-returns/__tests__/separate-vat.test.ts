import { describe, expect, it } from 'vitest'
import { classifyEntries, type VatEntry } from '../classify'
import { computeVatReturn } from '../compute'

function pair(base: number, vat: number, cost: string): VatEntry[] {
  const entry = { date: '2026-11-30', reference: 'invoice-1', number: '1' }
  const line = (code: string, debitCents: number, creditCents: number) => ({ code, debitCents, creditCents })
  return [
    { ...entry, journalCode: 'AC', id: 'buy', purchase: { number: 'invoice-1', serviceBaseCents: base },
      lines: [line('6511', base, 0), line('401', 0, base)] },
    { ...entry, journalCode: 'OD', id: 'tax', lines: [line(cost, vat, 0), line('4452', 0, vat)] },
  ]
}

describe('separate service reverse charge', () => {
  it.each([[81, 16, '6352'], [91, 18, '6352'], [162, 32, '6352'], [1800, 360, '6511']] as const)(
    'takes the invoice base %i and the tax %i once', (base, vat, cost) => {
      const movements = classifyEntries(pair(base, vat, cost))
      const report = computeVatReturn({ movements, form: 'CA3', creditCarriedCents: 0 })
      expect(movements.unidentified).toEqual([])
      expect(report.lines.find(l => l.code === '08')).toMatchObject({ baseCents: base, amountCents: vat })
      expect(report.lines.find(l => l.code === 'A3')?.baseCents).toBe(base)
      expect(report.result.booksNetCents).toBe(vat)
    })
  it('keeps ambiguous invoice references and duplicate tax entries for review', () => {
    const [buy, tax] = pair(91, 18, '6352')
    expect(classifyEntries([buy, { ...buy, id: 'other' }, tax]).unidentified).toHaveLength(1)
    expect(classifyEntries([buy, tax, { ...tax, id: 'other' }]).unidentified).toHaveLength(2)
  })
})
