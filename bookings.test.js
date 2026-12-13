const { setup, tokenFor, sampleEvent, NOW } = require("./helpers");

let ctx, admin, user, other;
beforeEach(async () => {
  ctx = setup();
  admin = await tokenFor(ctx, "admin@example.com", "admin");
  user = await tokenFor(ctx);
  other = await tokenFor(ctx, "other@example.com");
  await ctx.api.post("/api/events").set("Authorization", admin).send(sampleEvent());
});

const book = (tickets, token = user, id = 1) =>
  ctx.api.post(`/api/events/${id}/book`).set("Authorization", token).send({ tickets });
const cancel = (token = user, id = 1) => ctx.api.post(`/api/bookings/${id}/cancel`).set("Authorization", token);
const mine = async (token = user) => (await ctx.api.get("/api/bookings/me").set("Authorization", token)).body.bookings;
const seats = async () =>
  (await ctx.api.get("/api/events").set("Authorization", user)).body.events[0].seatsAvailable;

describe("booking", () => {
  it("stores a complete record and reduces seats", async () => {
    const res = await book(2);
    expect(res.status).toBe(201);
    expect(res.body.booking).toMatchObject({
      tickets: 2, totalPrice: 999, status: "confirmed", bookedAt: NOW.toISOString(),
      event: { id: 1, name: "Rock Night" },
    });
    expect(ctx.db.prepare("SELECT user_id FROM bookings").get().user_id).toBe(2);
    expect(await seats()).toBe(8);
  });

  it("allows booking every remaining seat", async () => {
    expect((await book(10)).status).toBe(201);
    expect(await seats()).toBe(0);
  });

  it.each([0, -1, 1.5, "2", null, 11])("rejects %j tickets without changing seats", async (tickets) => {
    const res = await book(tickets);
    expect(res.status).toBe(400);
    expect(res.body.message).toBeTruthy();
    expect(await seats()).toBe(10);
  });

  it("rejects an event that has started", async () => {
    ctx.clock.now = new Date(sampleEvent().startsAt);
    expect((await book(1)).status).toBe(400);
    expect(await mine()).toEqual([]);
  });

  it("returns 404 for an unknown event", async () => {
    expect((await book(1, user, 99)).status).toBe(404);
  });

  it("keeps the price paid after the event price changes", async () => {
    await book(1);
    await ctx.api.put("/api/events/1").set("Authorization", admin).send(sampleEvent({ price: 900 }));
    expect((await mine())[0].totalPrice).toBe(499.5);
  });

  it("shows each user only their own bookings", async () => {
    await book(1);
    expect(await mine()).toHaveLength(1);
    expect(await mine(other)).toEqual([]);
  });
});

describe("cancelling", () => {
  beforeEach(() => book(3));

  it("marks the booking cancelled and returns the seats", async () => {
    const res = await cancel();
    expect(res.status).toBe(200);
    expect(res.body.booking.status).toBe("cancelled");
    expect(await seats()).toBe(10);
  });

  it("cannot be done twice", async () => {
    await cancel();
    expect((await cancel()).status).toBe(409);
    expect(await seats()).toBe(10);
  });

  it("is only allowed for the owner, even against admins", async () => {
    expect((await cancel(other)).status).toBe(403);
    expect((await cancel(admin)).status).toBe(403);
    expect(await seats()).toBe(7);
  });

  it("is refused once the event has started", async () => {
    ctx.clock.now = new Date(sampleEvent().startsAt);
    expect((await cancel()).status).toBe(400);
  });

  it("returns 404 for an unknown booking", async () => {
    expect((await cancel(user, 99)).status).toBe(404);
  });

  it("blocks deleting an event with confirmed bookings, but not cancelled ones", async () => {
    const remove = () => ctx.api.delete("/api/events/1").set("Authorization", admin);
    expect((await remove()).status).toBe(409);
    await cancel();
    expect((await remove()).status).toBe(204);
    expect((await mine())[0].event.name).toBe("Rock Night");
  });
});
