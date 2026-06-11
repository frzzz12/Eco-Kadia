const postgres = require('postgres');
require('dotenv').config();
const sql = postgres(process.env.DATABASE_URL);
sql`SELECT status, COUNT(*) as count FROM deposits GROUP BY status`.then(res => {
  console.log(res);
  process.exit(0);
});
