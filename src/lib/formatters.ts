/**
 * Pure client-safe currency and trial-carton calculation helpers for KiranaIQ.
 */
export function formatINR(amount: number): string {
  const isNegative = amount < 0;
  const abs = Math.abs(Math.round(amount));
  const formatted = new Intl.NumberFormat('en-IN').format(abs);
  return `${isNegative ? '-' : ''}₹${formatted}`;
}

export interface TrialCartonCalcResult {
  totalCost: number;
  expectedRevenue: number;
  netProfit: number;
  marginPct: number;
}

export function calculateTrialCartonEconomics(params: {
  cartons: number;
  cartonCost: number;
  packSellPrice: number;
  unitsPerCarton?: number;
}): TrialCartonCalcResult {
  const safeCartons = Math.max(1, Math.min(10, Math.floor(params.cartons)));
  const safeCost = Math.max(100, params.cartonCost);
  const safeSell = Math.max(5, params.packSellPrice);
  const safeUnits = Math.max(1, params.unitsPerCarton ?? 24);

  const totalCost = safeCartons * safeCost;
  const expectedRevenue = safeCartons * safeUnits * safeSell;
  const netProfit = expectedRevenue - totalCost;
  const marginPct =
    totalCost > 0 ? Number(((netProfit / totalCost) * 100).toFixed(1)) : 0;

  return { totalCost, expectedRevenue, netProfit, marginPct };
}
