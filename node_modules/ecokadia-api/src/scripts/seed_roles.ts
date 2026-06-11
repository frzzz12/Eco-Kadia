import { db } from '../db/index.js';
import { user, account } from '../db/schema/auth.js';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid'; // need to check if uuid is available, else use crypto.randomUUID()

async function seedRoles() {
  try {
    const usersToCreate = [
      { name: 'Petugas Lapangan', email: 'petugas@ecokadia.com', role: 'petugas' },
      { name: 'Mitra Daur Ulang', email: 'mitra@ecokadia.com', role: 'mitra' }
    ];

    for (const u of usersToCreate) {
      const existing = await db.query.user.findFirst({
        where: eq(user.email, u.email)
      });

      if (existing) {
         console.log(`User ${u.email} already exists. Updating role to ${u.role}.`);
         await db.update(user).set({ role: u.role }).where(eq(user.id, existing.id));
         continue;
      }

      // Create using Drizzle
      const userId = crypto.randomUUID();
      await db.insert(user).values({
        id: userId,
        name: u.name,
        email: u.email,
        emailVerified: true,
        role: u.role,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      // hash password
      const hashedPassword = bcrypt.hashSync('password123', 10);
      
      await db.insert(account).values({
        id: crypto.randomUUID(),
        accountId: u.email,
        providerId: 'credential',
        userId: userId,
        password: hashedPassword,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      console.log(`Created ${u.email} with role ${u.role}`);
    }
    
    console.log('Seed roles completed.');
    process.exit(0);
  } catch (err) {
    console.error('Seed roles failed:', err);
    process.exit(1);
  }
}

seedRoles();
