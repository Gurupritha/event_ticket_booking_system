import { dateTime, money } from "../format";
import { ghost } from "../ui";

export default function BookingList({ bookings, onCancel }) {
  if (bookings.length === 0) return <p>You have no bookings yet. Pick an event to get started.</p>;
  return (
    <ul className="space-y-3">
      {bookings.map((b) => (
        <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-5">
          <div>
            <h3 className="font-display text-xl font-bold">{b.event.name}</h3>
            <p className="text-sm">{dateTime(b.event.startsAt)}, {b.event.venue}</p>
            <p className="text-sm text-plum/70">
              Tickets: {b.tickets}, total {money(b.totalPrice)}, booked {dateTime(b.bookedAt)}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-sm font-semibold capitalize ${b.status === "confirmed" ? "text-green-700" : "text-red-700"}`}>{b.status}</span>
            {b.canCancel && <button className={ghost} onClick={() => onCancel(b.id)}>Cancel booking</button>}
          </div>
        </li>
      ))}
    </ul>
  );
}
