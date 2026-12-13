const request = require("supertest");
const bcrypt = require("bcryptjs");
const { createDb } = require("../src/db");
const { createApp } = require("../src/app");

const NOW = new Date("2027-01-15T10:00:00.000Z");

// Fresh isolated database and a controllable clock for every test.
function setup() {
  const db = createDb(":memory:");
  const clock = { now: NOW };
  const app = createApp({ db, jwtSecret: "test-secret", now: () => clock.now });
  return { db, app, clock, api: request(app) };
}

async function tokenFor(ctx, email = "user@example.com", role = "user") {
  ctx.db.prepare("INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,?)")
    .run("Test", email, bcrypt.hashSync("password123", 4), role);
  const res = await ctx.api.post("/api/auth/login").send({ email, password: "password123" });
  return `Bearer ${res.body.token}`;
}

const sampleEvent = (overrides = {}) => ({
  code: "ROCK-1", name: "Rock Night", venue: "City Arena", category: "concert",
  startsAt: "2027-03-01T18:00:00.000Z", price: 499.5, seatsAvailable: 10, ...overrides,
});

module.exports = { setup, tokenFor, sampleEvent, NOW };
