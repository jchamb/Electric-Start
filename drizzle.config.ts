import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  
  dialect: 'postgresql',
  dbCredentials: {
    // host: process.env.DB_HOST || 'localhost',
    // port: Number(process.env.DB_PORT) || 5432,
    // user: process.env.DB_USER || 'postgres',
    // password: process.env.DB_PASSWORD || 'postgres',
    // database: process.env.DB_NAME || 'appt',
    url: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/postgres?sslmode=disable',
    ssl: false,
  },
});
