import * as SQLite from 'expo-sqlite';

export const db = SQLite.openDatabaseSync('gestion-poulailler.db');

export async function initializeDatabase(): Promise<void> {
  await db.execAsync(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS flocks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      breed TEXT NOT NULL DEFAULT '',
      supplier TEXT NOT NULL DEFAULT '',
      ordered_date TEXT NOT NULL,
      received_date TEXT,
      ordered_quantity INTEGER NOT NULL DEFAULT 0,
      received_quantity INTEGER NOT NULL DEFAULT 0,
      deaths_on_receipt INTEGER NOT NULL DEFAULT 0,
      initial_living INTEGER NOT NULL DEFAULT 0,
      purchase_price_xof INTEGER NOT NULL DEFAULT 0,
      additional_cost_xof INTEGER NOT NULL DEFAULT 0,
      building TEXT NOT NULL DEFAULT '',
      observations TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'planned' CHECK(status IN ('planned','active','closed'))
    );
    CREATE TABLE IF NOT EXISTS mortalities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      flock_id INTEGER NOT NULL REFERENCES flocks(id),
      occurred_on TEXT NOT NULL,
      quantity INTEGER NOT NULL CHECK(quantity > 0),
      reason TEXT NOT NULL,
      comment TEXT NOT NULL DEFAULT '',
      kind TEXT NOT NULL DEFAULT 'elevage' CHECK(kind IN ('reception','elevage','reforme')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS feed_purchases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL CHECK(category IN ('demarrage','croissance','finition')),
      quantity_kg INTEGER NOT NULL CHECK(quantity_kg > 0),
      bags INTEGER NOT NULL DEFAULT 0,
      price_xof INTEGER NOT NULL CHECK(price_xof >= 0),
      supplier TEXT NOT NULL DEFAULT '',
      purchased_on TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS feed_distributions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      flock_id INTEGER NOT NULL REFERENCES flocks(id),
      quantity_kg INTEGER NOT NULL CHECK(quantity_kg > 0),
      distributed_on TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      flock_id INTEGER NOT NULL REFERENCES flocks(id),
      sold_on TEXT NOT NULL,
      quantity INTEGER NOT NULL CHECK(quantity > 0),
      total_weight_kg INTEGER NOT NULL DEFAULT 0,
      unit_price_xof INTEGER NOT NULL DEFAULT 0,
      total_xof INTEGER NOT NULL CHECK(total_xof >= 0),
      paid_xof INTEGER NOT NULL DEFAULT 0,
      customer TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      amount_xof INTEGER NOT NULL CHECK(amount_xof >= 0),
      paid_xof INTEGER NOT NULL DEFAULT 0,
      occurred_on TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS stock_movements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_name TEXT NOT NULL,
      category TEXT NOT NULL,
      movement_type TEXT NOT NULL CHECK(movement_type IN ('entree','sortie','ajustement')),
      quantity INTEGER NOT NULL,
      unit TEXT NOT NULL DEFAULT 'kg',
      occurred_on TEXT NOT NULL,
      created_at TEXT NOT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_mortalities_flock ON mortalities(flock_id);
    CREATE INDEX IF NOT EXISTS idx_distributions_flock ON feed_distributions(flock_id);
    CREATE INDEX IF NOT EXISTS idx_sales_flock ON sales(flock_id);
    INSERT OR IGNORE INTO schema_migrations(version) VALUES (1);
  `);

  const flockColumns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(flocks)');
  if (flockColumns.length === 0) {
    throw new Error('Impossible de créer la table des bandes.');
  }
  const names = new Set(flockColumns.map(column => column.name));
  const additions: Array<[string, string]> = [
    ['breed', "TEXT NOT NULL DEFAULT ''"],
    ['supplier', "TEXT NOT NULL DEFAULT ''"],
    ['received_date', 'TEXT'],
    ['ordered_quantity', 'INTEGER NOT NULL DEFAULT 0'],
    ['received_quantity', 'INTEGER NOT NULL DEFAULT 0'],
    ['deaths_on_receipt', 'INTEGER NOT NULL DEFAULT 0'],
    ['initial_living', 'INTEGER NOT NULL DEFAULT 0'],
    ['purchase_price_xof', 'INTEGER NOT NULL DEFAULT 0'],
    ['additional_cost_xof', 'INTEGER NOT NULL DEFAULT 0'],
    ['building', "TEXT NOT NULL DEFAULT ''"],
    ['observations', "TEXT NOT NULL DEFAULT ''"],
  ];
  for (const [name, definition] of additions) {
    if (!names.has(name)) await db.execAsync(`ALTER TABLE flocks ADD COLUMN ${name} ${definition};`);
  }
}
