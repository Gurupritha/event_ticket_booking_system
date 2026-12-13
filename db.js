const Database = require("better-sqlite3");

/** Opens the database and creates the schema. Money is stored in paise to avoid rounding errors. */
function createDb(file) {
  const db = new Database(file);
  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin'))
    );
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL COLLATE NOCASE,
      name TEXT NOT NULL,
      venue TEXT NOT NULL,
      category TEXT NOT NULL,
      starts_at TEXT NOT NULL,
      price_paise INTEGER NOT NULL CHECK (price_paise >= 0),
      seats_available INTEGER NOT NULL CHECK (seats_available >= 0),
      deleted INTEGER NOT NULL DEFAULT 0
    );
    -- Deleted events keep their rows for booking history but release their codes.
    CREATE UNIQUE INDEX IF NOT EXISTS unique_event_code ON events(code) WHERE deleted = 0;
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      event_id INTEGER NOT NULL REFERENCES events(id),
      tickets INTEGER NOT NULL CHECK (tickets >= 1),
      total_paise INTEGER NOT NULL,
      booked_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed','cancelled'))
    );
  `);
  return db;
}

module.exports = { createDb };
