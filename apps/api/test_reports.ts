import dotenv from 'dotenv';
dotenv.config();
import { db } from './src/db/index.ts';
import { AdminService } from './src/services/admin.service.ts';
import { deposits } from './src/db/schema/deposit.ts';
import { eq } from 'drizzle-orm';

async function test() {
  const data = await AdminService.getReportsData();
  console.log(JSON.stringify(data, null, 2));
  process.exit(0);
}

test();
