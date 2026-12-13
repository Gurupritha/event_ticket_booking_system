const { setup, tokenFor, sampleEvent } = require("./helpers");

let ctx, admin, user;
beforeEach(async () => {
  ctx = setup();
  admin = await tokenFor(ctx, "admin@example.com", "admin");
  user = await tokenFor(ctx);
});

const create = (overrides, token = admin) =>
  ctx.api.post("/api/events").set("Authorization", token).send(sampleEvent(overrides));
const list = () => ctx.api.get("/api/events").set("Authorization", user);

describe("access control", () => {
  it("requires a token", async () => {
    expect((await ctx.api.get("/api/events")).status).toBe(401);
  });
  it("rejects a tampered token", async () => {
    expect((await ctx.api.get("/api/events").set("Authorization", "Bearer nope")).status).toBe(401);
  });
  it("forbids normal users from creating, updating, deleting and adding seats", async () => {
    await create();
    const responses = await Promise.all([
      create({ code: "X" }, user),
      ctx.api.put("/api/events/1").set("Authorization", user).send(sampleEvent()),
      ctx.api.delete("/api/events/1").set("Authorization", user),
      ctx.api.post("/api/events/1/add-seats").set("Authorization", user).send({ seats: 1 }),
    ]);
    expect(responses.map((r) => r.status)).toEqual([403, 403, 403, 403]);
  });
});

describe("creating events", () => {
  it("returns the stored event", async () => {
    const res = await create();
    expect(res.status).toBe(201);
    expect(res.body.event).toEqual({ id: 1, ...sampleEvent() });
  });

  it("rejects a duplicate event code, ignoring case", async () => {
    await create();
    const res = await create({ code: "rock-1" });
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/code/i);
  });

  it.each([
    [{ code: "" }], [{ name: "" }], [{ venue: " " }], [{ category: "party" }],
    [{ startsAt: "soon" }], [{ price: -1 }], [{ price: "10" }],
    [{ seatsAvailable: 1.5 }], [{ seatsAvailable: -1 }],
  ])("rejects %j", async (bad) => {
    expect((await create(bad)).status).toBe(400);
  });
});

describe("listing events", () => {
  it("shows only upcoming events, soonest first", async () => {
    await create({ code: "LATE", startsAt: "2027-05-01T00:00:00.000Z" });
    await create({ code: "PAST", startsAt: "2026-05-01T00:00:00.000Z" });
    await create({ code: "SOON", startsAt: "2027-02-01T00:00:00.000Z" });
    expect((await list()).body.events.map((e) => e.code)).toEqual(["SOON", "LATE"]);
  });
});

describe("updating and deleting", () => {
  const update = (id, overrides) =>
    ctx.api.put(`/api/events/${id}`).set("Authorization", admin).send(sampleEvent(overrides));

  it("updates an event, keeping its own code", async () => {
    await create();
    const res = await update(1, { name: "Renamed" });
    expect(res.status).toBe(200);
    expect(res.body.event.name).toBe("Renamed");
  });
  it("rejects changing the code to one already used", async () => {
    await create();
    await create({ code: "OTHER" });
    expect((await update(2, {})).status).toBe(409);
  });
  it("returns 404 for unknown events", async () => {
    expect((await update(99, {})).status).toBe(404);
    expect((await ctx.api.delete("/api/events/99").set("Authorization", admin)).status).toBe(404);
  });
  it("deletes an event and frees its code", async () => {
    await create();
    expect((await ctx.api.delete("/api/events/1").set("Authorization", admin)).status).toBe(204);
    expect((await list()).body.events).toEqual([]);
    expect((await create()).status).toBe(201);
  });
});

describe("POST /api/events/:id/add-seats", () => {
  const add = (seats) => ctx.api.post("/api/events/1/add-seats").set("Authorization", admin).send({ seats });

  it("increases the seats available", async () => {
    await create();
    expect((await add(50)).body.event.seatsAvailable).toBe(60);
  });
  it.each([0, -5, 1.5, "3", undefined])("rejects %j", async (seats) => {
    await create();
    expect((await add(seats)).status).toBe(400);
  });
});
