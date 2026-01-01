const { createClient } = require('@libsql/client');

let client = null;

function getDb() {
  if (!client) {
    // Use Turso for production (Vercel serverless)
    const url = process.env.TURSO_DATABASE_URL;
    const authToken = process.env.TURSO_AUTH_TOKEN;

    if (!url || !authToken) {
      throw new Error('TURSO_DATABASE_URL and TURSO_AUTH_TOKEN environment variables are required for Vercel deployment. Please set up a Turso database at https://turso.tech');
    }

    // Production - use Turso (libSQL)
    client = createClient({
      url,
      authToken
    });
    
    // Initialize schema (idempotent)
    client.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `).catch(() => {});
    
    client.execute(`
      CREATE TABLE IF NOT EXISTS days (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date DATE UNIQUE NOT NULL,
        queue_order TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `).catch(() => {});
    
    client.execute(`
      CREATE TABLE IF NOT EXISTS gifts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        day_id INTEGER NOT NULL,
        sender_id INTEGER NOT NULL,
        receiver_id INTEGER NOT NULL,
        sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (day_id) REFERENCES days(id),
        FOREIGN KEY (sender_id) REFERENCES users(id),
        FOREIGN KEY (receiver_id) REFERENCES users(id),
        UNIQUE(day_id, sender_id, receiver_id)
      )
    `).catch(() => {});
  }
  return client;
}

const dbHelpers = {
  all: async (query, params = []) => {
    const db = getDb();
    const result = await db.execute(query, params);
    return result.rows;
  },

  get: async (query, params = []) => {
    const db = getDb();
    const result = await db.executeOne(query, params);
    return result;
  },

  run: async (query, params = []) => {
    const db = getDb();
    const result = await db.executeRaw(query, params);
    return { id: result.lastInsertRowid, changes: result.changes };
  }
};

module.exports = { dbHelpers, getDb };
