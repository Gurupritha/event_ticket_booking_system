import { useState } from "react";
import { dateTime, money } from "../format";
import { button, ghost, input } from "../ui";

/** An event drawn as a ticket: details on the body, price and booking on the tear-off stub. */
export default function EventCard({ event, isAdmin, onBook, onEdit, onDelete, onAddSeats }) {
  const [tickets, setTickets] = useState("1");
  const [extra, setExtra] = useState("");
  const soldOut = event.seatsAvailable === 0;
  const started = new Date(event.startsAt) <= new Date();
  const label = started ? "Already started" : soldOut ? "Sold out" : "Book";

  return (
    <article className="flex flex-col overflow-hidden rounded-xl bg-white shadow-sm sm:flex-row">
      <div className="min-w-0 flex-1 p-5">
        <p className="text-sm capitalize text-plum/60">{event.category}, {event.code}</p>
        <h3 className="font-display text-2xl font-bold break-words">{event.name}</h3>
        <p className="mt-2 text-sm">{dateTime(event.startsAt)}</p>
        <p className="text-sm text-plum/70">{event.venue}</p>
        <p className="mt-2 text-sm font-medium">{event.seatsAvailable} seats available</p>
        {isAdmin && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button className={ghost} onClick={() => onEdit(event)}>Edit</button>
            <button className={ghost} onClick={() => onDelete(event)}>Delete</button>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); onAddSeats(event.id, Number(extra)); setExtra(""); }}>
              <input aria-label="Seats to add" className={`${input} !w-20`} type="number" min="1" step="1" required
                value={extra} onChange={(e) => setExtra(e.target.value)} />
              <button className={ghost}>Add seats</button>
            </form>
          </div>
        )}
      </div>
      <form className="flex flex-col justify-center gap-2 border-t-2 border-dashed border-plum/25 bg-marigold/15 p-5 sm:w-44 sm:border-t-0 sm:border-l-2"
        onSubmit={(e) => { e.preventDefault(); onBook(event.id, Number(tickets)); }}>
        <p className="font-display text-2xl font-bold">{money(event.price)}</p>
        <label className="text-sm">Tickets
          <input className={input} type="number" min="1" step="1" max={event.seatsAvailable} required
            disabled={soldOut || started} value={tickets} onChange={(e) => setTickets(e.target.value)} />
        </label>
        <button className={button} disabled={soldOut || started}>{label}</button>
      </form>
    </article>
  );
}
