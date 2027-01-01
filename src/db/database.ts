import * as SQLite from 'expo-sqlite';

export const db = SQLite.openDatabaseSync('gestion-poulailler.db');

type Migration = {
  version: number;
  apply: (database: SQLite.SQLiteDatabase) => Promise<void>;
};

const REQUIRED_COLUMNS: Record<string, string[]> = {
  flocks: [
    'id',
    'reference',
    'name',
    'breed',
    'supplier',
    'ordered_date',
    'received_date',
    'ordered_quantity',
    'received_quantity',
    'deaths_on_receipt',
    'initial_living',
    'purchase_price_xof',
    'additional_cost_xof',
    'building',
    'observations',
    'status',
  ],
  mortalities: ['id', 'flock_id', 'occurred_on', 'quantity', 'reason', 'comment', 'kind', 'created_at'],
  feed_purchases: [
    'id',
    'category',
    'quantity_kg',
    'bags',
    'price_xof',
    'supplier',
    'purchased_on',
    'created_at',
  ],
  feed_distributions: ['id', 'flock_id', 'quantity_kg', 'distributed_on', 'created_at'],
  sales: [
    'id',
    'flock_id',
    'sold_on',
    'quantity',
    'total_weight_kg',
    'unit_price_xof',
    'total_xof',
    'paid_xof',
    'customer',
    'created_at',
  ],
  expenses: ['id', 'category', 'amount_xof', 'paid_xof', 'occurred_on', 'description', 'created_at'],
  stock_movements: [
    'id',
    'product_name',
    'category',
    'movement_type',
    'quantity',
    'unit',
    'occurred_on',
    'created_at',
  ],
};

async function ensureColumns(
  database: SQLite.SQLiteDatabase,
  table: string,
  additions: Array<[string, string]>
): Promise<void> {
  const existing = await database.getAllAsync<{ name: string }>(`PRAGMA table_info(${table})`);
  if (existing.length === 0) {
    throw new Error(`La table SQLite attendue est absente: ${table}`);
  }

  const names = new Set(existing.map(column => column.name));
  for (const [name, definition] of additions) {
    if (!names.has(name)) {
      await database.execAsync(`ALTER TABLE ${table} ADD COLUMN ${name} ${definition};`);
    }
  }
}

async function verifySchema(database: SQLite.SQLiteDatabase): Promise<void> {
  for (const [table, requiredColumns] of Object.entries(REQUIRED_COLUMNS)) {
    const columns = await database.getAllAsync<{ name: string }>(`PRAGMA table_info(${table})`);
    if (columns.length === 0) {
      throw new Error(`La table SQLite attendue est absente: ${table}`);
    }

    const names = new Set(columns.map(column => column.name));
    const missing = requiredColumns.filter(column => !names.has(column));
    if (missing.length > 0) {
      throw new Error(`Schéma SQLite incomplet pour ${table}: colonnes manquantes ${missing.join(', ')}`);
    }
  }

  const integrity = await database.getAllAsync<{ integrity_check: string }>('PRAGMA integrity_check');
  if (integrity.some(row => row.integrity_check !== 'ok')) {
    throw new Error('La vérification d’intégrité SQLite a échoué.');
  }

  const foreignKeyViolations = await database.getAllAsync('PRAGMA foreign_key_check');
  if (foreignKeyViolations.length > 0) {
    throw new Error('Des violations de clés étrangères existent dans la base SQLite.');
  }
}

const migrations: Migration[] = [
  {
    version: 1,
    apply: async database => {
      await database.execAsync(`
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
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
      `);
    },
  },
  {
    version: 2,
    apply: async database => {
      await ensureColumns(database, 'flocks', [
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
        ['status', "TEXT NOT NULL DEFAULT 'planned' CHECK(status IN ('planned','active','closed'))"],
      ]);
      await ensureColumns(database, 'mortalities', [
        ['comment', "TEXT NOT NULL DEFAULT ''"],
        ['kind', "TEXT NOT NULL DEFAULT 'elevage' CHECK(kind IN ('reception','elevage','reforme'))"],
        ['created_at', 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP'],
      ]);
      await ensureColumns(database, 'feed_purchases', [
        ['bags', 'INTEGER NOT NULL DEFAULT 0'],
        ['supplier', "TEXT NOT NULL DEFAULT ''"],
        ['created_at', 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP'],
      ]);
      await ensureColumns(database, 'feed_distributions', [
        ['created_at', 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP'],
      ]);
      await ensureColumns(database, 'sales', [
        ['total_weight_kg', 'INTEGER NOT NULL DEFAULT 0'],
        ['unit_price_xof', 'INTEGER NOT NULL DEFAULT 0'],
        ['paid_xof', 'INTEGER NOT NULL DEFAULT 0'],
        ['customer', "TEXT NOT NULL DEFAULT ''"],
        ['created_at', 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP'],
      ]);
      await ensureColumns(database, 'expenses', [
        ['paid_xof', 'INTEGER NOT NULL DEFAULT 0'],
        ['description', "TEXT NOT NULL DEFAULT ''"],
        ['created_at', 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP'],
      ]);
      await ensureColumns(database, 'stock_movements', [
        ['unit', "TEXT NOT NULL DEFAULT 'kg'"],
        ['created_at', 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP'],
      ]);

      await database.execAsync(`
        CREATE INDEX IF NOT EXISTS idx_mortalities_flock ON mortalities(flock_id);
        CREATE INDEX IF NOT EXISTS idx_distributions_flock ON feed_distributions(flock_id);
        CREATE INDEX IF NOT EXISTS idx_sales_flock ON sales(flock_id);
      `);
    },
  },
];

export async function initializeDatabase(): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
  `);

  await db.withTransactionAsync(async () => {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    const appliedRows = await db.getAllAsync<{ version: number }>(
      'SELECT version FROM schema_migrations ORDER BY version'
    );
    const appliedVersions = new Set(appliedRows.map(row => row.version));

    for (const migration of migrations) {
      if (!appliedVersions.has(migration.version)) {
        await migration.apply(db);
        await db.runAsync(
          'INSERT INTO schema_migrations(version) VALUES (?)',
          migration.version
        );
      }
    }
  });

  await verifySchema(db);
}
