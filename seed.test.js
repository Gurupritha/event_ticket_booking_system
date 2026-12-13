const { createDb } = require("../src/db");
const { seed } = require("../src/seed");

it("seeds one admin and future sample events only once", () => {
  const db = createDb(":memory:");
  const options = { email: "A@x.com", password: "secret", hash: (p) => `hashed-${p}` };
  seed(db, options);
  seed(db, options);
  expect(db.prepare("SELECT email, role FROM users").all()).toEqual([{ email: "a@x.com", role: "admin" }]);
  expect(db.prepare("SELECT COUNT(*) AS n FROM events WHERE starts_at > ?").get(new Date().toISOString()).n).toBe(4);
});
