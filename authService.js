const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { HttpError } = require("../errors");

const toPublicUser = ({ id, name, email, role }) => ({ id, name, email, role });
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const text = (value) => (typeof value === "string" ? value.trim() : "");

function createAuthService(db, jwtSecret) {
  const findById = (id) => db.prepare("SELECT * FROM users WHERE id = ?").get(id);

  return {
    register(body = {}) {
      const name = text(body.name);
      const email = text(body.email).toLowerCase();
      const { password } = body;
      if (!name) throw new HttpError(400, "Name is required");
      if (!EMAIL.test(email)) throw new HttpError(400, "A valid email is required");
      if (typeof password !== "string" || password.length < 8) {
        throw new HttpError(400, "Password must be at least 8 characters");
      }
      if (db.prepare("SELECT 1 FROM users WHERE email = ?").get(email)) {
        throw new HttpError(409, "Email is already registered");
      }
      const { lastInsertRowid } = db
        .prepare("INSERT INTO users (name,email,password_hash) VALUES (?,?,?)")
        .run(name, email, bcrypt.hashSync(password, 10));
      return toPublicUser(findById(lastInsertRowid));
    },

    login(body = {}) {
      const user = db.prepare("SELECT * FROM users WHERE email = ?").get(text(body.email));
      if (!user || typeof body.password !== "string" || !bcrypt.compareSync(body.password, user.password_hash)) {
        throw new HttpError(401, "Invalid email or password");
      }
      const token = jwt.sign({ sub: String(user.id) }, jwtSecret, { expiresIn: "8h" });
      return { token, user: toPublicUser(user) };
    },

    /** Resolves a token to the current user, so role changes apply immediately. */
    authenticate(token) {
      try {
        const user = findById(Number(jwt.verify(token, jwtSecret).sub));
        if (user) return toPublicUser(user);
      } catch {
        // fall through to the single 401 below
      }
      throw new HttpError(401, "Please log in to continue");
    },
  };
}

module.exports = { createAuthService };
