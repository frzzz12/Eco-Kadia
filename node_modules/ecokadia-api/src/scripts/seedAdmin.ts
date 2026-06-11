import 'dotenv/config';
import { db } from '../db/index.js';
import { user } from '../db/schema/auth.js';
import { eq, sql } from 'drizzle-orm';
import { auth } from '../auth/index.js';

async function seedAdmin() {
  console.log('Adding role column if it does not exist...');
  try {
    await db.execute(sql`ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "role" text DEFAULT 'warga' NOT NULL`);
    console.log('Role column verified/added successfully.');
  } catch (err: any) {
    console.error('Failed to add role column:', err.message);
  }

  const adminEmail = 'admin@ecokadia.com';
  const adminPassword = 'admin123';
  const adminName = 'Admin EcoKadia';

  console.log(`Checking if admin user ${adminEmail} exists...`);
  
  const existingUser = await db.query.user.findFirst({
    where: eq(user.email, adminEmail)
  });

  if (existingUser) {
    console.log(`User exists. Updating role to admin...`);
    await db.update(user).set({ role: 'admin' }).where(eq(user.id, existingUser.id));
    console.log('Admin role updated successfully!');
  } else {
    console.log(`User does not exist. Creating new admin user...`);
    try {
      // Use better-auth API to create user so password gets hashed properly
      const newUser = await auth.api.signUpEmail({
        body: {
          email: adminEmail,
          password: adminPassword,
          name: adminName
        }
      });
      console.log('User created successfully!');
      
      // Update role
      if (newUser && newUser.user) {
         await db.update(user).set({ role: 'admin' }).where(eq(user.email, adminEmail));
         console.log('Role updated to admin!');
      }
    } catch (err: any) {
      console.error('Failed to create admin:', err.message);
    }
  }

  console.log('Seed completed.');
  process.exit(0);
}

seedAdmin().catch(err => {
  console.error(err);
  process.exit(1);
});
