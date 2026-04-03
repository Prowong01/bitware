import { sql } from "drizzle-orm"
import { db } from "../../../../../../packages/db"

export const columnCheck = async (tableName: string, columnName: string) => {
    const result = await db.execute(
        sql`SELECT column_name FROM information_schema.columns
            WHERE table_name = ${tableName} AND column_name = ${columnName}`,
    );

    return result.length > 0;
}