import { CATEGORIES } from "../format";
import { button, ghost, input } from "../ui";

/** Formats an ISO instant for a datetime-local input. */
const toLocal = (iso) => {
  const d = new Date(iso);
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export default function EventForm({ event, onSave, onClose }) {
  function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    onSave({
      ...data,
      startsAt: new Date(data.startsAt).toISOString(),
      price: Number(data.price),
      seatsAvailable: Number(data.seatsAvailable),
    });
  }
  const field = (name, label, props) => (
    <label className="text-sm">{label}<input className={input} name={name} required defaultValue={event?.[name]} {...props} /></label>
  );

  return (
    <form onSubmit={submit} className="mb-6 grid gap-3 rounded-xl bg-white p-5 sm:grid-cols-2">
      <h2 className="font-display text-2xl font-bold sm:col-span-2">{event ? `Edit ${event.name}` : "Add event"}</h2>
      {field("code", "Event code")}
      {field("name", "Name")}
      {field("venue", "Venue")}
      <label className="text-sm">Category
        <select className={input} name="category" defaultValue={event?.category}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      {field("startsAt", "Date and time", { type: "datetime-local", defaultValue: event ? toLocal(event.startsAt) : "" })}
      {field("price", "Ticket price", { type: "number", min: 0, step: "0.01" })}
      {field("seatsAvailable", "Seats available", { type: "number", min: 0, step: 1 })}
      <div className="flex items-end gap-2"><button className={button}>Save event</button><button type="button" className={ghost} onClick={onClose}>Close</button></div>
    </form>
  );
}
