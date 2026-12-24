import {
  createDatabaseClient,
  type DatabaseClient,
  type DatabaseRole,
} from "@lobbystack/db";

const DATABASES_SYMBOL = Symbol.for("lobbystack.admin.databases");
type GlobalWithDatabases = typeof globalThis & {
  [DATABASES_SYMBOL]?: Map<DatabaseRole, DatabaseClient>;
};

const moduleDatabases = new Map<DatabaseRole, DatabaseClient>();

function databaseMap(): Map<DatabaseRole, DatabaseClient> {
  if (process.env.NODE_ENV === "test") return moduleDatabases;
  const g = globalThis as GlobalWithDatabases;
  g[DATABASES_SYMBOL] ??= new Map<DatabaseRole, DatabaseClient>();
  return g[DATABASES_SYMBOL];
}

/** Keep exactly one pg Pool per database role in the admin process. */
export function getDatabase(role: DatabaseRole): DatabaseClient {
  const store = databaseMap();
  const existing = store.get(role);
  if (existing) return existing;

  const database = createDatabaseClient(role);
  store.set(role, database);
  return database;
}
