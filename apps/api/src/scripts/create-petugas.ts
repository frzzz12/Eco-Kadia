import { db } from '../db/index.js';
import { user, account } from '../db/schema/auth.js';
import { eq } from 'drizzle-orm';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

async function createPetugas() {
  const email = 'petugas@ecokadia.com';
  const password = 'password123';
  
  console.log(`Creating petugas account with email: ${email}...`);

  try {
    const existingUser = await db.query.user.findFirst({
        where: (user, { eq }) => eq(user.email, email)
    });

    if (existingUser) {
        console.log('User already exists! Updating role and password...');
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.update(user).set({ role: 'petugas' }).where(eq(user.id, existingUser.id));
        await db.update(account).set({ password: hashedPassword }).where(eq(account.userId, existingUser.id));
        console.log('Role and password updated successfully!');
        process.exit(0);
    }

    const userId = crypto.randomUUID();
    const hashedPassword = await bcrypt.hash(password, 10);
    
    await db.insert(user).values({
      id: userId,
      name: 'Petugas Kebersihan',
      email: email,
      role: 'petugas',
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    await db.insert(account).values({
      id: crypto.randomUUID(),
      accountId: email,
      providerId: 'credentials',
      userId: userId,
      password: hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    console.log('====================================');
    console.log('✅ Petugas account created successfully!');
    console.log(`📧 Email: ${email}`);
    console.log(`🔑 Password: ${password}`);
    console.log('====================================');
    process.exit(0);
  } catch (err) {
    console.error('Failed to create petugas:', err);
    process.exit(1);
  }
}

createPetugas();
