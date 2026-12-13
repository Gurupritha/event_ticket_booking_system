const { HttpError } = require("../errors");
const { wholeNumber } = require("../validation");

const SELECT = `
  SELECT b.*, e.code, e.name, e.venue, e.starts_at
  FROM bookings b JOIN events e ON e.id = b.event_id`;

function createBookingService(db, events, now) {
  const hasStarted = (startsAt) => startsAt <= now().toISOString();

  const toBooking = (row) => ({
    id: row.id,
    tickets: row.tickets,
    totalPrice: row.total_paise / 100,
    bookedAt: row.booked_at,
    status: row.status,
    canCancel: row.status === "confirmed" && !hasStarted(row.starts_at),
    event: { id: row.event_id, code: row.code, name: row.name, venue: row.venue, startsAt: row.starts_at },
  });

  const get = (id) => toBooking(db.prepare(`${SELECT} WHERE b.id = ?`).get(id));

  // Transactions make the seat check and seat update one atomic step, so seats cannot be oversold.
  const book = db.transaction((userId, eventId, tickets) => {
    const event = events.findRow(eventId);
    if (hasStarted(event.starts_at)) throw new HttpError(400, "This event has already started");
    wholeNumber(tickets, "Tickets", 1);
    if (tickets > event.seats_available) {
      throw new HttpError(400, `Only ${event.seats_available} seats are available`);
    }
    db.prepare("UPDATE events SET seats_available = seats_available - ? WHERE id = ?").run(tickets, event.id);
    const { lastInsertRowid } = db
      .prepare("INSERT INTO bookings (user_id,event_id,tickets,total_paise,booked_at) VALUES (?,?,?,?,?)")
      .run(userId, event.id, tickets, event.price_paise * tickets, now().toISOString());
    return get(lastInsertRowid);
  });

  const cancel = db.transaction((userId, bookingId) => {
    const row = db.prepare(`${SELECT} WHERE b.id = ?`).get(bookingId);
    if (!row) throw new HttpError(404, "Booking not found");
    if (row.user_id !== userId) throw new HttpError(403, "You can only cancel your own bookings");
    if (row.status === "cancelled") throw new HttpError(409, "Booking is already cancelled");
    if (hasStarted(row.starts_at)) throw new HttpError(400, "Cannot cancel after the event has started");
    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(row.id);
    db.prepare("UPDATE events SET seats_available = seats_available + ? WHERE id = ?").run(row.tickets, row.event_id);
    return get(row.id);
  });

  const listForUser = (userId) =>
    db.prepare(`${SELECT} WHERE b.user_id = ? ORDER BY b.id DESC`).all(userId).map(toBooking);

  return { book, cancel, listForUser };
}

module.exports = { createBookingService };
