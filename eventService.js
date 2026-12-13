const { HttpError } = require("../errors");
const { parseEvent, parseFilters, wholeNumber } = require("../validation");

const toEvent = (row) => ({
  id: row.id, code: row.code, name: row.name, venue: row.venue, category: row.category,
  startsAt: row.starts_at, price: row.price_paise / 100, seatsAvailable: row.seats_available,
});

function createEventService(db, now) {
  function findRow(id) {
    const row = db.prepare("SELECT * FROM events WHERE id = ? AND deleted = 0").get(id);
    if (!row) throw new HttpError(404, "Event not found");
    return row;
  }

  function assertCodeFree(code, ownId = 0) {
    const clash = db.prepare("SELECT 1 FROM events WHERE code = ? AND deleted = 0 AND id <> ?").get(code, ownId);
    if (clash) throw new HttpError(409, `Event code ${code} already exists`);
  }

  const get = (id) => toEvent(findRow(id));

  return {
    findRow,
    listUpcoming(query = {}) {
      const { conditions, values } = parseFilters(query);
      const where = ["deleted = 0", "starts_at > ?", ...conditions].join(" AND ");
      return db.prepare(`SELECT * FROM events WHERE ${where} ORDER BY starts_at`)
        .all(now().toISOString(), ...values).map(toEvent);
    },
    create(body) {
      const event = parseEvent(body);
      assertCodeFree(event.code);
      const { lastInsertRowid } = db.prepare(`
        INSERT INTO events (code,name,venue,category,starts_at,price_paise,seats_available)
        VALUES (@code,@name,@venue,@category,@startsAt,@pricePaise,@seatsAvailable)`).run(event);
      return get(lastInsertRowid);
    },
    update(id, body) {
      findRow(id);
      const event = parseEvent(body);
      assertCodeFree(event.code, Number(id));
      db.prepare(`
        UPDATE events SET code=@code, name=@name, venue=@venue, category=@category,
          starts_at=@startsAt, price_paise=@pricePaise, seats_available=@seatsAvailable
        WHERE id=@id`).run({ ...event, id });
      return get(id);
    },
    remove(id) {
      findRow(id);
      if (db.prepare("SELECT 1 FROM bookings WHERE event_id = ? AND status = 'confirmed'").get(id)) {
        throw new HttpError(409, "Cannot delete an event that has confirmed bookings");
      }
      db.prepare("UPDATE events SET deleted = 1 WHERE id = ?").run(id);
    },
    addSeats(id, seats) {
      findRow(id);
      db.prepare("UPDATE events SET seats_available = seats_available + ? WHERE id = ?")
        .run(wholeNumber(seats, "Seats", 1), id);
      return get(id);
    },
  };
}

module.exports = { createEventService, toEvent };
