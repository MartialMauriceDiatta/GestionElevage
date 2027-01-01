import * as repository from '@/src/repositories/operationRepository';

export async function recordMortality(input: repository.MortalityInput): Promise<void> {
  await repository.createMortality(input);
}

export async function recordReform(input: Omit<repository.MortalityInput, 'kind'>): Promise<void> {
  await repository.createReform(input);
}

export async function recordSale(input: repository.SaleInput): Promise<void> {
  await repository.createSale(input);
}

export async function recordFeedDistribution(input: repository.FeedDistributionInput): Promise<void> {
  await repository.createFeedDistribution(input);
}

export async function recordFeedPurchase(input: repository.FeedPurchaseInput): Promise<void> {
  await repository.createFeedPurchase(input);
}
