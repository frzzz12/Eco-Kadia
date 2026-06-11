import postgres from 'postgres';
import * as dotenv from 'dotenv';
dotenv.config();

const sql = postgres(process.env.DATABASE_URL, { ssl: 'require' });

async function migrate() {
  try {
    // Add seller_id column to products if not exists
    await sql`
      ALTER TABLE products 
      ADD COLUMN IF NOT EXISTS seller_id text REFERENCES "user"(id)
    `;
    console.log('✅ Added seller_id column to products table');
    
    // Also add forum_likes unique constraint if not exists (fixes the drizzle push prompt)
    await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'forum_likes_post_id_user_id_unique'
        ) THEN
          ALTER TABLE forum_likes ADD CONSTRAINT forum_likes_post_id_user_id_unique UNIQUE (post_id, user_id);
        END IF;
      END $$
    `;
    console.log('✅ Ensured forum_likes unique constraint exists');
    
  } catch (err) {
    console.error('Migration error:', err.message);
  } finally {
    await sql.end();
  }
}

migrate();
