const { Router } = require("express");
const { requireAdmin } = require("../middleware");

function eventRoutes(events, bookings) {
  const router = Router();
  router.get("/", (req, res) => res.json({ events: events.listUpcoming() }));
  router.get("/search", (req, res) => res.json({ events: events.listUpcoming(req.query) }));
  router.post("/", requireAdmin, (req, res) => res.status(201).json({ event: events.create(req.body) }));
  router.put("/:id", requireAdmin, (req, res) => res.json({ event: events.update(req.params.id, req.body) }));
  router.delete("/:id", requireAdmin, (req, res) => {
    events.remove(req.params.id);
    res.status(204).end();
  });
  router.post("/:id/add-seats", requireAdmin, (req, res) =>
    res.json({ event: events.addSeats(req.params.id, req.body?.seats) }));
  router.post("/:id/book", (req, res) =>
    res.status(201).json({ booking: bookings.book(req.user.id, req.params.id, req.body?.tickets) }));
  return router;
}

module.exports = { eventRoutes };
