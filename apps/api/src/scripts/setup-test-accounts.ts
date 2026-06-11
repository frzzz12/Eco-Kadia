import { db } from '../db/index.js';
import { user } from '../db/schema/auth.js';
import { eq } from 'drizzle-orm';

async function registerAndSetRole(email: string, name: string, role: string) {
  const password = 'password123';
  console.log(`\n--- Setting up ${role} account (${email}) ---`);
  
  try {
      const res = await fetch('http://localhost:3001/api/auth/sign-up/email', {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Origin': 'http://localhost:5173'
        },
        body: JSON.stringify({ email, password, name })
      });
      const data = await res.json();
      console.log('Signup response:', data.user ? 'Success' : data);
  } catch (e) {
      console.log('Signup error (might already exist):', e);
  }

  console.log(`Updating role to ${role}...`);
  await db.update(user).set({ role: role }).where(eq(user.email, email));
  console.log(`✅ Akun ${role} siap digunakan!`);
  console.log(`📧 Email: ${email}`);
  console.log(`🔑 Password: ${password}`);
}

async function run() {
  await registerAndSetRole('petugas-tes@ecokadia.com', 'Bapak Petugas', 'petugas');
  await registerAndSetRole('mitra-tes@ecokadia.com', 'Mitra Usaha', 'mitra');
  process.exit(0);
}

run();
