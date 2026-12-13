const { setup } = require("./helpers");

const user = { name: "Asha", email: "asha@example.com", password: "password123" };

describe("POST /api/auth/register", () => {
  it("creates a normal user without exposing the password", async () => {
    const { api } = setup();
    const res = await api.post("/api/auth/register").send({ ...user, role: "admin" });
    expect(res.status).toBe(201);
    expect(res.body.user).toEqual({ id: 1, name: "Asha", email: user.email, role: "user" });
  });

  it.each([
    [{ name: " " }], [{ email: "not-an-email" }], [{ password: "short" }], [{ password: 12345678 }],
  ])("rejects invalid input %j", async (bad) => {
    const res = await setup().api.post("/api/auth/register").send({ ...user, ...bad });
    expect(res.status).toBe(400);
    expect(res.body.message).toBeTruthy();
  });

  it("rejects a duplicate email regardless of case", async () => {
    const { api } = setup();
    await api.post("/api/auth/register").send(user);
    const res = await api.post("/api/auth/register").send({ ...user, email: "ASHA@example.com" });
    expect(res.status).toBe(409);
  });
});

describe("POST /api/auth/login", () => {
  it("returns a token for valid credentials", async () => {
    const { api } = setup();
    await api.post("/api/auth/register").send(user);
    const res = await api.post("/api/auth/login").send(user);
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
  });

  it("rejects a wrong password", async () => {
    const { api } = setup();
    await api.post("/api/auth/register").send(user);
    const res = await api.post("/api/auth/login").send({ ...user, password: "wrong-pass" });
    expect(res.status).toBe(401);
  });

  it("answers malformed JSON with 400", async () => {
    const res = await setup().api.post("/api/auth/login").set("Content-Type", "application/json").send("{bad");
    expect(res.status).toBe(400);
  });
});
