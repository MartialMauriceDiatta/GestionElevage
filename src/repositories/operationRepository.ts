import { db } from '@/src/db/database';
import { calculateFlockMetrics, FlockCounts, assertOperationQuantity } from '@/src/domain/calculations';

export type FlockSummary = {
  id: number;
  reference: string;
  name: string;
  initial_living: number;
  status: string;
};

export type MortalityInput = {
  flockId: number;
  occurredOn: string;
  quantity: number;
  reason: string;
  comment?: string;
  kind?: 'elevage' | 'reforme';
};

export type SaleInput = {
  flockId: number;
  soldOn: string;
  quantity: number;
  totalWeightKg?: number;
  unitPriceXof?: number;
  totalXof: number;
  paidXof?: number;
  customer?: string;
};

export type FeedDistributionInput = {
  flockId: number;
  quantityKg: number;
  distributedOn: string;
};

export type FeedPurchaseInput = {
  category: 'demarrage' | 'croissance' | 'finition';
  quantityKg: number;
  bags: number;
  priceXof: number;
  supplier?: string;
  purchasedOn: string;
};

type FlockCountRow = FlockCounts & { initial_living: number };

export async function getActiveFlocks(): Promise<FlockSummary[]> {
  return db.getAllAsync<FlockSummary>(
    "SELECT id, reference, name, initial_living, status FROM flocks WHERE status = 'active' ORDER BY id DESC"
  );
}

async function getFlockCounts(flockId: number): Promise<FlockCountRow> {
  const row = await db.getFirstAsync<FlockCountRow>(
    `SELECT f.initial_living,
      COALESCE((SELECT SUM(quantity) FROM mortalities m WHERE m.flock_id=f.id AND m.kind='elevage'),0) AS mortality,
      COALESCE((SELECT SUM(quantity) FROM mortalities m WHERE m.flock_id=f.id AND m.kind='reforme'),0) AS reforms,
      COALESCE((SELECT SUM(quantity) FROM sales s WHERE s.flock_id=f.id),0) AS sales
     FROM flocks f WHERE f.id=?`,
    [flockId]
  );
  if (!row) throw new Error('Bande introuvable.');
  return row;
}

export async function getFlockMetrics(flockId: number) {
  const counts = await getFlockCounts(flockId);
  return calculateFlockMetrics({
    initialLiving: counts.initial_living,
    mortality: counts.mortality,
    reforms: counts.reforms,
    sales: counts.sales,
  });
}

export async function createMortality(input: MortalityInput): Promise<number> {
  if (!input.reason.trim()) throw new Error('Le motif est requis.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.occurredOn)) throw new Error('Date invalide.');
  let insertedId = 0;
  await db.withTransactionAsync(async () => {
    const counts = await getFlockCounts(input.flockId);
    const metrics = calculateFlockMetrics({
      initialLiving: counts.initial_living,
      mortality: counts.mortality,
      reforms: counts.reforms,
      sales: counts.sales,
    });
    assertOperationQuantity(input.quantity, metrics.remaining);
    const result = await db.runAsync(
      `INSERT INTO mortalities(flock_id,occurred_on,quantity,reason,comment,kind)
       VALUES(?,?,?,?,?,?)`,
      [input.flockId, input.occurredOn, input.quantity, input.reason.trim(), input.comment?.trim() ?? '', input.kind ?? 'elevage']
    );
    insertedId = Number(result.lastInsertRowId);
  });
  return insertedId;
}

export async function createSale(input: SaleInput): Promise<number> {
  if (!Number.isInteger(input.totalXof) || input.totalXof < 0) throw new Error('Montant de vente invalide.');
  let insertedId = 0;
  await db.withTransactionAsync(async () => {
    const counts = await getFlockCounts(input.flockId);
    const metrics = calculateFlockMetrics({
      initialLiving: counts.initial_living,
      mortality: counts.mortality,
      reforms: counts.reforms,
      sales: counts.sales,
    });
    assertOperationQuantity(input.quantity, metrics.remaining);
    const result = await db.runAsync(
      `INSERT INTO sales(flock_id,sold_on,quantity,total_weight_kg,unit_price_xof,total_xof,paid_xof,customer)
       VALUES(?,?,?,?,?,?,?,?)`,
      [input.flockId, input.soldOn, input.quantity, input.totalWeightKg ?? 0, input.unitPriceXof ?? 0,
        input.totalXof, input.paidXof ?? 0, input.customer?.trim() ?? '']
    );
    insertedId = Number(result.lastInsertRowId);
  });
  return insertedId;
}

export async function createReform(input: Omit<MortalityInput, 'kind'>): Promise<number> {
  return createMortality({ ...input, kind: 'reforme' });
}

export async function createFeedDistribution(input: FeedDistributionInput): Promise<number> {
  assertPositiveInteger(input.quantityKg, 'La quantité alimentaire');
  const result = await db.runAsync(
    'INSERT INTO feed_distributions(flock_id,quantity_kg,distributed_on) VALUES(?,?,?)',
    [input.flockId, input.quantityKg, input.distributedOn]
  );
  return Number(result.lastInsertRowId);
}

export async function createFeedPurchase(input: FeedPurchaseInput): Promise<number> {
  assertPositiveInteger(input.quantityKg, 'La quantité');
  assertPositiveInteger(input.bags, 'Le nombre de sacs', true);
  assertNonNegativeInteger(input.priceXof, 'Le prix');
  const result = await db.runAsync(
    `INSERT INTO feed_purchases(category,quantity_kg,bags,price_xof,supplier,purchased_on)
     VALUES(?,?,?,?,?,?)`,
    [input.category, input.quantityKg, input.bags, input.priceXof, input.supplier?.trim() ?? '', input.purchasedOn]
  );
  return Number(result.lastInsertRowId);
}

function assertPositiveInteger(value: number, label: string, allowZero = false): void {
  if (!Number.isInteger(value) || value < (allowZero ? 0 : 1)) {
    throw new Error(`${label} doit être un nombre entier ${allowZero ? 'positif ou nul' : 'supérieur à zéro'}.`);
  }
}

function assertNonNegativeInteger(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 0) throw new Error(`${label} doit être un montant positif ou nul.`);
}
