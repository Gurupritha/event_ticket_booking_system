const express = require("express");
const cors = require("cors");
const { createAuthService } = require("./services/authService");
const { authRoutes } = require("./routes/auth");
const { createEventService } = require("./services/eventService");
const { eventRoutes } = require("./routes/events");
const { createBookingService } = require("./services/bookingService");
const { bookingRoutes } = require("./routes/bookings");
const { requireUser } = require("./middleware");

/** Builds the API. Dependencies are injected so tests control the database and clock. */
function createApp({ db, jwtSecret, now = () => new Date() }) {
  if (!jwtSecret) throw new Error("jwtSecret is required");
  const auth = createAuthService(db, jwtSecret);
  const events = createEventService(db, now);
  const bookings = createBookingService(db, events, now);
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use("/api/auth", authRoutes(auth));
  app.use("/api/events", requireUser(auth), eventRoutes(events, bookings));
  app.use("/api/bookings", requireUser(auth), bookingRoutes(bookings));
  app.use((req, res) => res.status(404).json({ message: "Route not found" }));
  app.use((err, req, res, next) => {
    const status = err.status || 500;
    if (status === 500) console.error(err);
    res.status(status).json({ message: status === 500 ? "Something went wrong" : err.message });
  });
  return app;
}

module.exports = { createApp };
