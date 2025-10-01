import 'dotenv/config';
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { organization } from '../src/db/schema/auth-schema';
import { tenantTable } from '../src/db';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === "true",
});

export const db = drizzle(pool);

async function main() {
  
  const __filename = fileURLToPath(import.meta.url);
	const __dirname = dirname(__filename);
	const migrationsFolder = join(__dirname, "../../drizzle/migrations");
  
  try {
    console.log('Starting migration...');
    const tenant = tenantTable(organization, 'auth');
    
    // TODO: switch to iterator here once supported by drizzle
    const schemas =  await db.select({schema: tenant.slug}).from(tenant)
    for (const {schema} of schemas) {
      console.log(`Migrating schema: ${schema}`);
      await db.execute(`SET search_path TO ${schema}`);
      await migrate(db, { migrationsFolder, migrationsSchema: schema });
    }
    
    
    
    console.log('Tables migrated!');
    process.exit(0);
  } catch (error) {
    console.error('Error performing migration: ', error);
    process.exit(1);
  }
}

main();
