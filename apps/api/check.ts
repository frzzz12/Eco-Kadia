import 'dotenv/config';
import postgres from 'postgres';
const sql = postgres(process.env.DATABASE_URL!);

async function run() {
  const users = await sql`SELECT * FROM "user"`;
  const profiles = await sql`SELECT * FROM user_profiles`;
  console.log("USERS:", users);
  console.log("PROFILES:", profiles);
  process.exit(0);
}
run();
