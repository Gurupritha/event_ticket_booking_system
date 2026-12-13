const { setup, tokenFor, sampleEvent } = require("./helpers");

let ctx, user;
beforeAll(async () => {
  ctx = setup();
  const admin = await tokenFor(ctx, "admin@example.com", "admin");
  user = await tokenFor(ctx);
  const events = [
    { code: "A", name: "Rock Night", venue: "City Arena", category: "concert", startsAt: "2027-02-01T12:00:00.000Z", price: 500 },
    { code: "B", name: "Dev Summit", venue: "Tech Park", category: "conference", startsAt: "2027-03-01T12:00:00.000Z", price: 1500 },
    { code: "C", name: "100% Comedy", venue: "Town Hall", category: "theatre", startsAt: "2027-04-01T12:00:00.000Z", price: 200 },
    { code: "D", name: "Old Rock", venue: "City Arena", category: "concert", startsAt: "2026-01-01T12:00:00.000Z", price: 500 },
  ];
  for (const e of events) await ctx.api.post("/api/events").set("Authorization", admin).send(sampleEvent(e));
});

const search = (query) => ctx.api.get("/api/events/search").query(query).set("Authorization", user);
const codes = async (query) => (await search(query)).body.events.map((e) => e.code);

describe("GET /api/events/search", () => {
  it.each([
    [{ name: "rock" }, ["A"]],
    [{ venue: "park" }, ["B"]],
    [{ category: "theatre" }, ["C"]],
    [{ from: "2027-02-15", to: "2027-03-01" }, ["B"]],
    [{ minPrice: "300", maxPrice: "1000" }, ["A"]],
    [{ name: "%" }, ["C"]],
    [{ name: "rock", category: "conference" }, []],
    [{}, ["A", "B", "C"]],
  ])("filters by %j", async (query, expected) => {
    expect(await codes(query)).toEqual(expected);
  });

  it.each([[{ minPrice: "abc" }], [{ from: "yesterday" }]])("rejects %j", async (query) => {
    expect((await search(query)).status).toBe(400);
  });
});
