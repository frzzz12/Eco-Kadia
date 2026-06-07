import { db } from './src/db/index.js';
import { sql } from 'drizzle-orm';

async function run() {
  try {
    await db.execute(sql`DROP TABLE IF EXISTS "user_profiles" CASCADE;`);
    console.log("Dropped user_profiles successfully.");
  } catch (err) {
    console.error(err);
  } finally {
    process.exit();
  }
}

run();
