import { defineConfig } from 'drizzle-kit';
import dotenv from 'dotenv';
import { resolve } from 'node:path';

dotenv.config();

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');

export default defineConfig({
	schema: './schema/*.ts',
	out: './migrations', 
	dbCredentials: { url: process.env.DATABASE_URL },
	verbose: true,
	strict: true,
	dialect: 'mysql'
});