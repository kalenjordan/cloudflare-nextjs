import { getCloudflareContext } from '@opennextjs/cloudflare';
import { D1Adapter } from '@auth/d1-adapter';

export async function GET() {
  try {
    const { env } = await getCloudflareContext();

    // Create the database schema
    const statements = [
      `CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT,
        email TEXT UNIQUE,
        emailVerified INTEGER,
        image TEXT
      )`,
      `CREATE TABLE IF NOT EXISTS accounts (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        type TEXT NOT NULL,
        provider TEXT NOT NULL,
        providerAccountId TEXT NOT NULL,
        refresh_token TEXT,
        access_token TEXT,
        expires_at INTEGER,
        token_type TEXT,
        scope TEXT,
        id_token TEXT,
        session_state TEXT,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        sessionToken TEXT UNIQUE,
        userId TEXT NOT NULL,
        expires INTEGER NOT NULL,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS verification_tokens (
        id TEXT PRIMARY KEY,
        token TEXT NOT NULL,
        identifier TEXT NOT NULL,
        expires INTEGER NOT NULL,
        UNIQUE(token, identifier)
      )`,
    ];

    // Execute all SQL statements
    for (const statement of statements) {
      await env.DB.prepare(statement).run();
    }

    return new Response('Migration completed', { status: 200 });
  } catch (error) {
    console.error('Migration failed:', error);
    return new Response('Migration failed: ' + error.message, { status: 500 });
  }
}
