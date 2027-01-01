jest.mock('expo-sqlite', () => ({
  openDatabaseSync: jest.fn(() => ({
    execAsync: jest.fn().mockResolvedValue(undefined),
    runAsync: jest.fn().mockResolvedValue(undefined),
    withTransactionAsync: jest.fn((callback: () => Promise<void>) => callback()),
    getAllAsync: jest.fn().mockResolvedValue([]),
  })),
}));

import { initializeDatabase } from './database';
import * as SQLite from 'expo-sqlite';

type MockDatabase = {
  execAsync: jest.Mock<Promise<void>, [string]>;
  runAsync: jest.Mock<Promise<void>, [string, number]>;
  withTransactionAsync: jest.Mock<Promise<void>, [() => Promise<void>]>;
  getAllAsync: jest.Mock<Promise<Array<any>>, [string]>;
};

const database = (SQLite.openDatabaseSync as jest.Mock).mock.results[0].value as MockDatabase;
const allColumns = ['id', 'reference', 'name', 'breed', 'supplier', 'ordered_date', 'received_date',
  'ordered_quantity', 'received_quantity', 'deaths_on_receipt', 'initial_living', 'purchase_price_xof',
  'additional_cost_xof', 'building', 'observations', 'status'];
const schemaColumns = [...new Set([
  ...allColumns,
  'flock_id', 'occurred_on', 'quantity', 'reason', 'comment', 'kind', 'created_at',
  'category', 'quantity_kg', 'bags', 'price_xof', 'purchased_on', 'distributed_on',
  'sold_on', 'total_weight_kg', 'unit_price_xof', 'total_xof', 'paid_xof', 'customer',
  'amount_xof', 'description', 'product_name', 'movement_type', 'unit',
])];

function mockCompleteSchema(flockColumns = allColumns): void {
  let flockTableReads = 0;
  database.getAllAsync.mockImplementation(async (sql: string) => {
    if (sql.includes('schema_migrations')) return [];
    if (sql.includes('PRAGMA table_info(flocks)')) {
      flockTableReads += 1;
      return flockTableReads === 1
        ? flockColumns.map(name => ({ name }))
        : allColumns.map(name => ({ name }));
    }
    if (sql.includes('PRAGMA table_info')) return schemaColumns.map(name => ({ name }));
    if (sql === 'PRAGMA integrity_check') return [{ integrity_check: 'ok' }];
    if (sql === 'PRAGMA foreign_key_check') return [];
    return [];
  });
}

describe('initialisation SQLite', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    database.withTransactionAsync.mockImplementation(callback => callback());
    database.execAsync.mockResolvedValue(undefined);
    database.runAsync.mockResolvedValue(undefined);
  });

  it('crée les tables métier, contraintes et migration initiale', async () => {
    mockCompleteSchema();

    await initializeDatabase();

    const sql = database.execAsync.mock.calls.map(call => call[0]).join('\n');
    expect(sql).toContain('PRAGMA foreign_keys = ON');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS schema_migrations');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS flocks');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS mortalities');
    expect(sql).toContain("quantity INTEGER NOT NULL CHECK(quantity > 0)");
    expect(sql).toContain("status TEXT NOT NULL DEFAULT 'planned' CHECK(status IN ('planned','active','closed'))");
    expect(sql).toContain('CREATE INDEX IF NOT EXISTS idx_mortalities_flock');
    expect(database.runAsync).toHaveBeenCalledWith(
      'INSERT INTO schema_migrations(version) VALUES (?)',
      1
    );
    expect(database.runAsync).toHaveBeenCalledWith(
      'INSERT INTO schema_migrations(version) VALUES (?)',
      2
    );
  });

  it('ajoute les colonnes absentes lors d’une migration existante', async () => {
    mockCompleteSchema(['id']);

    await initializeDatabase();

    const alterStatements = database.execAsync.mock.calls
      .slice(1)
      .map(call => call[0])
      .join('\n');
    expect(alterStatements).toContain('ALTER TABLE flocks ADD COLUMN breed');
    expect(alterStatements).toContain('ALTER TABLE flocks ADD COLUMN initial_living');
    expect(alterStatements).toContain('ALTER TABLE flocks ADD COLUMN observations');
  });

  it('échoue si la création de la table des bandes est impossible', async () => {
    database.getAllAsync.mockImplementation(async (sql: string) => {
      if (sql.includes('schema_migrations')) return [];
      if (sql.includes('PRAGMA table_info(flocks)')) return [];
      return [];
    });

    await expect(initializeDatabase()).rejects.toThrow('La table SQLite attendue est absente: flocks');
  });
});
