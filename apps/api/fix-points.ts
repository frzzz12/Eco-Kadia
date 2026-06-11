import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { env } from './src/env.js';
import { deposits, userProfiles } from './src/db/schema/index.js';
import { lt } from 'drizzle-orm';

const queryClient = postgres(env.DATABASE_URL, { prepare: false });
const db = drizzle(queryClient);

async function fix() {
  await db.update(deposits).set({ totalPoints: 500 }).where(lt(deposits.totalPoints, 0));
  await db.update(userProfiles).set({ totalPoints: 500 }).where(lt(userProfiles.totalPoints, 0));
  console.log("Fixed negative points!");
  process.exit(0);
}

fix();
