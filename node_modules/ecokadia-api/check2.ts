import 'dotenv/config';
import postgres from 'postgres';
const sql = postgres(process.env.DATABASE_URL!);

async function run() {
  const deps = await sql`SELECT * FROM deposits`;
  console.log("DEPOSITS:", deps);
  process.exit(0);
}
run();
