import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import EventCard from "./EventCard";
import BookingList from "./BookingList";

afterEach(cleanup);

const event = {
  id: 1, code: "A", name: "Rock Night", venue: "Arena", category: "concert",
  startsAt: "2999-01-01T10:00:00.000Z", price: 500, seatsAvailable: 5,
};
const card = (overrides, props) => render(<EventCard event={{ ...event, ...overrides }} onBook={vi.fn()} {...props} />);
const bookButton = () => screen.getByRole("button", { name: /book|sold out|started/i });

describe("EventCard", () => {
  it("books the chosen number of tickets", () => {
    const onBook = vi.fn();
    card({}, { onBook });
    fireEvent.change(screen.getByLabelText("Tickets"), { target: { value: "3" } });
    fireEvent.click(bookButton());
    expect(onBook).toHaveBeenCalledWith(1, 3);
  });
  it("disables booking when sold out", () => {
    card({ seatsAvailable: 0 });
    expect(bookButton().disabled).toBe(true);
  });
  it("disables booking once the event has started", () => {
    card({ startsAt: "2000-01-01T00:00:00.000Z" });
    expect(bookButton().disabled).toBe(true);
  });
  it("shows admin actions only to admins", () => {
    card();
    expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
    cleanup();
    card({}, { isAdmin: true });
    expect(screen.getByRole("button", { name: "Delete" })).toBeTruthy();
  });
});

describe("BookingList", () => {
  const booking = { id: 7, tickets: 2, totalPrice: 1000, status: "confirmed", bookedAt: event.startsAt, event };

  it("offers Cancel only for cancellable bookings", () => {
    const onCancel = vi.fn();
    render(<BookingList onCancel={onCancel} bookings={[
      { ...booking, canCancel: true },
      { ...booking, id: 8, status: "cancelled", canCancel: false },
    ]} />);
    const buttons = screen.getAllByRole("button", { name: "Cancel booking" });
    expect(buttons).toHaveLength(1);
    fireEvent.click(buttons[0]);
    expect(onCancel).toHaveBeenCalledWith(7);
  });
});
