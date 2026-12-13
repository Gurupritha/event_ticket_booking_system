import { CATEGORIES } from "../format";
import { button, ghost, input } from "../ui";

/** Converts the chosen local days into exact instants so date filters respect the user's time zone. */
function toQuery(form) {
  const query = Object.fromEntries([...new FormData(form)].filter(([, value]) => value !== ""));
  if (query.from) query.from = new Date(`${query.from}T00:00:00`).toISOString();
  if (query.to) query.to = new Date(`${query.to}T23:59:59.999`).toISOString();
  return query;
}

export default function SearchFilters({ onSearch }) {
  return (
    <form className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4"
      onSubmit={(e) => { e.preventDefault(); onSearch(toQuery(e.target)); }}
      onReset={() => onSearch({})}>
      <label className="text-sm">Name<input className={input} name="name" /></label>
      <label className="text-sm">Venue<input className={input} name="venue" /></label>
      <label className="text-sm">Category
        <select className={input} name="category">
          <option value="">All</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label className="text-sm">From date<input className={input} name="from" type="date" /></label>
      <label className="text-sm">To date<input className={input} name="to" type="date" /></label>
      <label className="text-sm">Min price<input className={input} name="minPrice" type="number" min="0" /></label>
      <label className="text-sm">Max price<input className={input} name="maxPrice" type="number" min="0" /></label>
      <div className="flex items-end gap-2"><button className={button}>Search</button><button type="reset" className={ghost}>Clear</button></div>
    </form>
  );
}
