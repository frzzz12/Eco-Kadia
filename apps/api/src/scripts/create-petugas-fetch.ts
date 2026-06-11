import { db } from '../db/index.js';
import { user } from '../db/schema/auth.js';
import { eq } from 'drizzle-orm';

async function run() {
  const email = 'petugas99@ecokadia.com';
  const password = 'password123';
  const name = 'Petugas Kebersihan';

  console.log('Registering user via API...');
  
  try {
      const res = await fetch('http://localhost:3001/api/auth/sign-up/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name })
      });
      const data = await res.json();
      console.log('Signup response:', data);
  } catch (e) {
      console.log('Signup error (might already exist):', e);
  }

  console.log('Setting role to petugas...');
  await db.update(user).set({ role: 'petugas' }).where(eq(user.email, email));
  console.log('====================================');
  console.log('✅ Akun petugas berhasil dibuat!');
  console.log(`📧 Email: ${email}`);
  console.log(`🔑 Password: ${password}`);
  console.log('====================================');
  process.exit(0);
}

run();
