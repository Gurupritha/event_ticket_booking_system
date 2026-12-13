const { HttpError } = require("./errors");

const CATEGORIES = ["concert", "conference", "sports", "theatre", "other"];

function requiredText(value, label) {
  if (typeof value !== "string" || !value.trim()) throw new HttpError(400, `${label} is required`);
  return value.trim();
}

function wholeNumber(value, label, min) {
  if (!Number.isSafeInteger(value) || value < min) {
    throw new HttpError(400, `${label} must be a whole number of at least ${min}`);
  }
  return value;
}

function parseEvent(body = {}) {
  const category = requiredText(body.category, "Category").toLowerCase();
  if (!CATEGORIES.includes(category)) {
    throw new HttpError(400, `Category must be one of: ${CATEGORIES.join(", ")}`);
  }
  const startsAt = new Date(requiredText(body.startsAt, "Date and time"));
  if (Number.isNaN(startsAt.getTime())) throw new HttpError(400, "Date and time is invalid");
  if (!Number.isFinite(body.price) || body.price < 0) {
    throw new HttpError(400, "Price must be zero or more");
  }
  return {
    code: requiredText(body.code, "Event code").toUpperCase(),
    name: requiredText(body.name, "Name"),
    venue: requiredText(body.venue, "Venue"),
    category,
    startsAt: startsAt.toISOString(),
    pricePaise: Math.round(body.price * 100),
    seatsAvailable: wholeNumber(body.seatsAvailable, "Seats available", 0),
  };
}

/** Turns search query parameters into SQL conditions with bound values. */
function parseFilters(query) {
  const conditions = [];
  const values = [];
  const add = (condition, value) => {
    conditions.push(condition);
    values.push(value);
  };
  const given = (key) => typeof query[key] === "string" && query[key].trim() !== "";
  // instr() matches literally, so % and _ typed by a user are not wildcards.
  for (const field of ["name", "venue"]) {
    if (given(field)) add(`instr(lower(${field}), lower(?)) > 0`, query[field].trim());
  }
  if (given("category")) add("category = ?", query.category.trim().toLowerCase());
  for (const [key, operator, time] of [["from", ">=", "T00:00:00.000Z"], ["to", "<=", "T23:59:59.999Z"]]) {
    if (!given(key)) continue;
    const raw = query[key].trim();
    const date = new Date(raw.includes("T") ? raw : raw + time);
    if (Number.isNaN(date.getTime())) throw new HttpError(400, `${key} must be a valid date`);
    add(`starts_at ${operator} ?`, date.toISOString());
  }
  for (const [key, operator] of [["minPrice", ">="], ["maxPrice", "<="]]) {
    if (!given(key)) continue;
    const price = Number(query[key]);
    if (!Number.isFinite(price)) throw new HttpError(400, `${key} must be a number`);
    add(`price_paise ${operator} ?`, Math.round(price * 100));
  }
  return { conditions, values };
}

module.exports = { parseEvent, parseFilters, wholeNumber, CATEGORIES };
