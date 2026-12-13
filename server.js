require("dotenv").config({ quiet: true });
const path = require("path");
const bcrypt = require("bcryptjs");
const { createDb } = require("./db");
const { createApp } = require("./app");
const { seed } = require("./seed");

const { PORT = 5000, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!JWT_SECRET) {
  console.error("Set JWT_SECRET in backend/.env (see .env.example)");
  process.exit(1);
}

const db = createDb(process.env.DB_PATH || path.join(__dirname, "..", "events.db"));
seed(db, { email: ADMIN_EMAIL, password: ADMIN_PASSWORD, hash: (p) => bcrypt.hashSync(p, 10) });
createApp({ db, jwtSecret: JWT_SECRET }).listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
