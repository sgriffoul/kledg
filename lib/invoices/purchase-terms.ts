import { z } from 'zod'
import { Prisma } from '@prisma/client'
import { ValidationError } from '@/lib/accounting/errors'
import { computeInvoiceTotals, isFrenchVatRate, totalsOfBreakdown, vatIncludedInCents, vatOnBaseCents, type AmountLine } from './amounts'

export const purchaseTermsSchema = z.object({
  exchange: z.object({
    currency: z.literal('USD'),
    total: z.string().regex(/^\d{1,12}(\.\d{1,2})?$/),
    rate: z.string().regex(/^\d{1,6}(\.\d{1,8})?$/),
    date: z.iso.date(),
    source: z.string().trim().min(1).max(120),
  }).strict().optional(),
  reverseChargeRateBp: z.number().int().positive().refine(isFrenchVatRate).optional(),
}).strict()

export type PurchaseTerms = z.infer<typeof purchaseTermsSchema>
export const isAdvance = (code?: string | null) => /^4091\d*$/.test(code ?? '')

/** A recharge credits the pretax units. The supplier is owed the full document total. */
export function walletNetInCurrency(total: string, rateBp: number) {
  const gross = new Prisma.Decimal(total).times(100).toNumber()
  const net = gross - vatIncludedInCents(gross, rateBp)
  if (net + vatOnBaseCents(net, rateBp) !== gross)
    throw new ValidationError('Le TTC d’origine ne correspond pas à une recharge unique à ce taux.')
  return new Prisma.Decimal(net).div(100).toFixed(2)
}

/** For a foreign recharge, use the EUR base entered from the document and its converted
 * gross. Independent currency rounding can differ from recomputing VAT on the EUR base. */
export function invoiceTotalsWithExchange(lines: Array<AmountLine & { accountCode?: string | null }>, terms?: PurchaseTerms) {
  const totals = computeInvoiceTotals(lines)
  const fx = terms?.exchange
  const line = lines[0]
  if (!fx || lines.length !== 1 || !isAdvance(line.accountCode) || !line.vatRateBp) return totals
  const rate = new Prisma.Decimal(fx.rate)
  if (!rate.gt(0)) throw new ValidationError('Le cours de change doit être positif.')
  const originalNet = walletNetInCurrency(fx.total, line.vatRateBp)
  const gross = new Prisma.Decimal(fx.total).times(100).div(rate).toDecimalPlaces(0).toNumber()
  const base = totals.totalExclTaxCents
  const vat = gross - base
  const convertedBase = new Prisma.Decimal(originalNet).times(100).div(rate).toDecimalPlaces(0)
  if (base <= 0 || vat < 0 || convertedBase.minus(base).abs().gt(1) || Math.abs(vat - totals.totalVatCents) > 1)
    throw new ValidationError('Vérifiez la base en euros, la TVA du document et le cours de la recharge.')
  return totalsOfBreakdown([base], [{ vatRateBp: line.vatRateBp, baseCents: base, vatCents: vat }])
}

export function checkPurchaseTerms(terms: PurchaseTerms | undefined, direction: string, day: string, totalCents: number,
  lines: Array<{ vatRateBp: number; fixedAsset: boolean; nature: string; accountCode?: string | null }>) {
  if (terms && direction !== 'PURCHASE') throw new ValidationError('Ces options sont réservées aux achats.')
  for (const line of lines) {
    if (isAdvance(line.accountCode) && (direction !== 'PURCHASE' || line.fixedAsset || terms?.reverseChargeRateBp || (line.vatRateBp && lines.length !== 1)))
      throw new ValidationError('Utilisez une ligne d’achat dédiée pour une recharge avec TVA, sans immobilisation ni autoliquidation.')
    if (terms?.reverseChargeRateBp && (line.nature !== 'SERVICES' || line.fixedAsset || line.vatRateBp))
      throw new ValidationError('L’autoliquidation proposée concerne les prestations courantes facturées hors taxe.')
  }
  const fx = terms?.exchange
  if (fx) {
    if (lines.some(l => isAdvance(l.accountCode)) && lines.length !== 1) throw new ValidationError('Une recharge en devise doit occuper une ligne unique pour suivre le solde du portefeuille.')
    const rate = new Prisma.Decimal(fx.rate)
    if (!rate.gt(0) || fx.date > day || !new Prisma.Decimal(fx.total).times(100).div(rate).toDecimalPlaces(0).eq(totalCents))
      throw new ValidationError('Vérifiez le cours, sa date et le total en euros des lignes converties.')
  }
}
