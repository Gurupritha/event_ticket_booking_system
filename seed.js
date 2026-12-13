const DAY = 24 * 60 * 60 * 1000;

const SAMPLES = [
  ["MUSIC-01", "Monsoon Strings Live", "Phoenix Arena, Pune", "concert", 14, 799, 200],
  ["TECH-01", "Craft and Code Summit", "Riverfront Hall, Ahmedabad", "conference", 21, 1499, 150],
  ["CRIC-01", "City Cricket Final", "Holkar Stadium, Indore", "sports", 30, 500, 300],
  ["PLAY-01", "The Last Local Train", "Ravindra Natya Griha, Indore", "theatre", 45, 350, 3],
];

/** Creates the admin account and, on an empty database, sample events dated in the future. */
function seed(db, { email, password, hash, now = new Date() }) {
  if (email && password) {
    db.prepare("INSERT OR IGNORE INTO users (name,email,password_hash,role) VALUES ('Admin',?,?,'admin')")
      .run(email.toLowerCase(), hash(password));
  }
  if (db.prepare("SELECT 1 FROM events").get()) return;
  const insert = db.prepare(
    "INSERT INTO events (code,name,venue,category,starts_at,price_paise,seats_available) VALUES (?,?,?,?,?,?,?)");
  for (const [code, name, venue, category, days, price, seats] of SAMPLES) {
    const startsAt = new Date(now.getTime() + days * DAY).toISOString();
    insert.run(code, name, venue, category, startsAt, price * 100, seats);
  }
}

module.exports = { seed };
