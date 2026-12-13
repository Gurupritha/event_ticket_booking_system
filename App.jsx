import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import AuthForm from "./components/AuthForm";
import BookingList from "./components/BookingList";
import EventCard from "./components/EventCard";
import EventForm from "./components/EventForm";
import SearchFilters from "./components/SearchFilters";
import { button, ghost } from "./ui";

const readSession = () => JSON.parse(localStorage.getItem("session") || "null");

export default function App() {
  const [session, setSession] = useState(readSession);
  const [page, setPage] = useState("events");
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [query, setQuery] = useState({});
  const [editing, setEditing] = useState(null); // null = closed, {} = new event
  const [notice, setNotice] = useState(null);
  const isAdmin = session?.user.role === "admin";

  function changeSession(next) {
    if (next) localStorage.setItem("session", JSON.stringify(next));
    else localStorage.removeItem("session");
    setSession(next);
    setPage("events");
    setEditing(null);
  }

  const fail = useCallback((err) => {
    if (err.status === 401) changeSession(null);
    setNotice({ error: true, text: err.message });
  }, []);

  const refresh = useCallback(async () => {
    if (!session) return;
    try {
      if (page === "bookings") setBookings((await api("/bookings/me")).bookings);
      else setEvents((await api(`/events/search?${new URLSearchParams(query)}`)).events);
    } catch (err) {
      fail(err);
    }
  }, [session, page, query, fail]);

  useEffect(() => { refresh(); }, [refresh]);

  /** Runs a change on the server, reports the outcome and reloads what is on screen. */
  async function act(path, options, success) {
    try {
      await api(path, options);
      setNotice({ text: success });
      return true;
    } catch (err) {
      fail(err);
      return false;
    } finally {
      refresh();
    }
  }

  async function saveEvent(body) {
    const path = editing.id ? `/events/${editing.id}` : "/events";
    if (await act(path, { method: editing.id ? "PUT" : "POST", body }, "Event saved")) setEditing(null);
  }

  // Two-step delete: the first click asks, the second confirms.
  const [pendingDelete, setPendingDelete] = useState(null);

  const tab = (id, label) => (
    <button onClick={() => { setPage(id); setNotice(null); }} aria-current={page === id}
      className={`py-1 ${page === id ? "border-b-2 border-marigold" : "opacity-75"}`}>{label}</button>
  );

  return (
    <>
      <header className="bg-plum text-white">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-5 p-4">
          <span className="font-display text-2xl font-extrabold text-marigold">Stub</span>
          {session && <>{tab("events", "Events")}{tab("bookings", "My Bookings")}
            <span className="ml-auto text-sm">{session.user.name}</span>
            <button className="text-sm underline" onClick={() => { changeSession(null); setNotice(null); }}>Log out</button></>}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl p-4">
        {notice && (
          <p role="status" className={`mb-4 rounded-md p-3 text-sm ${notice.error ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}>{notice.text}</p>
        )}
        {!session ? <AuthForm onLogin={(s) => { setNotice(null); changeSession(s); }} /> : page === "bookings" ? (
          <><h1 className="my-4 font-display text-4xl font-extrabold">My Bookings</h1>
            <BookingList bookings={bookings} onCancel={(id) => act(`/bookings/${id}/cancel`, { method: "POST" }, "Booking cancelled")} /></>
        ) : (
          <>
            <div className="my-4 flex flex-wrap items-center justify-between gap-3">
              <h1 className="font-display text-4xl font-extrabold">Upcoming events</h1>
              {isAdmin && <button className={button} onClick={() => setEditing({})}>Add event</button>}
            </div>
            {isAdmin && editing && <EventForm key={editing.id ?? "new"} event={editing.id ? editing : null} onSave={saveEvent} onClose={() => setEditing(null)} />}
            <SearchFilters onSearch={setQuery} />
            {pendingDelete && (
              <div className="mb-4 flex flex-wrap items-center gap-3 rounded-md bg-marigold/25 p-3">
                <span>Delete “{pendingDelete.name}”?</span>
                <button className={button} onClick={() => { act(`/events/${pendingDelete.id}`, { method: "DELETE" }, "Event deleted"); setPendingDelete(null); }}>Delete event</button>
                <button className={ghost} onClick={() => setPendingDelete(null)}>Keep it</button>
              </div>
            )}
            <div className="space-y-4">
              {events.map((event) => (
                <EventCard key={event.id} event={event} isAdmin={isAdmin}
                  onBook={(id, tickets) => act(`/events/${id}/book`, { method: "POST", body: { tickets } }, "Tickets booked")}
                  onEdit={(e) => { setEditing(e); window.scrollTo(0, 0); }}
                  onDelete={setPendingDelete}
                  onAddSeats={(id, seats) => act(`/events/${id}/add-seats`, { method: "POST", body: { seats } }, "Seats added")} />
              ))}
            </div>
            {events.length === 0 && <p>No events match. Try clearing the filters.</p>}
          </>
        )}
      </main>
    </>
  );
}
