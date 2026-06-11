import { db } from './src/db/index.js';
import { deposits } from './src/db/schema/deposit.js';
import { DepositService } from './src/services/deposit.service.js';
import { eq } from 'drizzle-orm';

async function test() {
  try {
    const pending = await db.query.deposits.findFirst({
      where: eq(deposits.status, 'pending')
    });
    
    if (!pending) {
      console.log("No pending deposits found.");
      process.exit(0);
    }
    
    console.log("Found pending deposit:", pending.id);
    
    const res = await DepositService.complete(pending.id);
    console.log("Completed successfully:", res);
    process.exit(0);
  } catch (err) {
    console.error("Error completing deposit:", err);
    process.exit(1);
  }
}

test();
