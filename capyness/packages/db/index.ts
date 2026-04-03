import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema/index";
import dotenv from "dotenv";
import { seedData } from "./script/seed-data";

dotenv.config();

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");

const pool = mysql.createPool({
	uri: process.env.DATABASE_URL,
	waitForConnections: true,
	connectionLimit: 10,
	queueLimit: 0,
	enableKeepAlive: true,
});

export const db = drizzle(pool, { schema, mode: 'default' });

async function main() {
//   await seedData();
}

main().catch(console.error);
