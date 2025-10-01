import type { Table } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";

import { Pool } from "pg";
// export * as schema from "./schema";
import { TableSchemaProxyHandler } from "./utils";

import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const pool = new Pool({
	connectionString: process.env.DATABASE_URL,
	ssl: process.env.DB_SSL === "true",
});

export const db = drizzle(pool);


/**
 * Creates a proxy around a table to handle tenant-specific database operations.
 * This function allows for dynamic schema switching in a multi-tenant environment.
 * 
 * @template T - Type extending Table
 * @param {T} table - The database table to be proxied
 * @param {string | undefined} schema - The tenant schema name to use, or undefined for default schema
 * @returns {T} A proxied version of the original table that operates within the specified schema
 * 
 * @example
 * ```
 * const usersTable = tenantTable(db.users, 'tenant_123');
 * const users = await usersTable.findMany();  // Will query from tenant_123.users
 * ```
 */
export function tenantTable<T extends Table>(
	table: T,
	schema: string | undefined,
): T {
	return new Proxy(table, new TableSchemaProxyHandler(schema));
}


/**
 * Creates a new tenant in the database.
 * 
 * This function performs the following operations:
 * 1. Creates a new schema with the given tenant name
 * 2. Sets the search path to the newly created schema
 * 3. Runs all database migrations for the tenant
 * 
 * @param tenant - The name of the tenant to create
 * @returns A Promise that resolves when the tenant creation process is complete
 * @throws Will throw an error if schema creation, search path setting, or migration fails
 */
export async function createTenant(tenant: string) {
	const __filename = fileURLToPath(import.meta.url);
	const __dirname = dirname(__filename);
	const migrationsFolder = join(__dirname, "../../drizzle/migrations");
	
	await db.execute(`CREATE SCHEMA ${tenant}`);
	await db.execute(`SET search_path TO ${tenant}`);
	await migrate(db, { migrationsFolder, migrationsSchema: tenant });
}
