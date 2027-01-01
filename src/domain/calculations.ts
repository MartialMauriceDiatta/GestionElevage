export interface FlockCounts {
  initialLiving: number;
  mortality: number;
  reforms: number;
  sales: number;
}

export interface FlockMetrics extends FlockCounts {
  remaining: number;
  mortalityRate: number;
}

export function calculateFlockMetrics(counts: FlockCounts): FlockMetrics {
  const remaining = calculateRemaining(counts);
  return {
    ...counts,
    remaining,
    mortalityRate: calculateMortalityRate(counts.initialLiving, counts.mortality),
  };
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

export function assertOperationQuantity(quantity: number, available: number): void {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error('La quantité doit être un nombre entier supérieur à zéro.');
  }
  if (quantity > available) {
    throw new Error(`Effectif insuffisant : ${available} sujet(s) disponible(s).`);
  }
}
