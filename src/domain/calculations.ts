export interface FlockCounts {
  initialLiving: number;
  mortality: number;
  reforms: number;
  sales: number;
}

export function calculateRemaining({ initialLiving, mortality, reforms, sales }: FlockCounts): number {
  return initialLiving - mortality - reforms - sales;
}

export function calculateMortalityRate(initialLiving: number, cumulativeMortality: number): number {
  return initialLiving > 0 ? (cumulativeMortality / initialLiving) * 100 : 0;
}

export function calculateFcr(feedKg: number, weightGainKg: number): number | null {
  return weightGainKg > 0 ? feedKg / weightGainKg : null;
}

export function calculateEstimatedResult(revenueXof: number, expensesXof: number): number {
  return revenueXof - expensesXof;
}
