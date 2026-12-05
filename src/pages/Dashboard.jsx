import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import EventCard from "../components/EventCard";
import FilterBar from "../components/FilterBar";
import { useEvents, useIsOrganizer } from "../context/EventsContext";
import { getStatus, isFull } from "../lib/events";

export default function Dashboard() {
  const { state } = useEvents();
  const isOrganizer = useIsOrganizer();
  const [filters, setFilters] = useState({ search: "", game: "", when: "upcoming", hideFull: false });

  const games = useMemo(() => [...new Set(state.events.map((e) => e.game))].sort(), [state.events]);

  const events = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return state.events
      .filter((e) => {
        const status = getStatus(e);
        const done = status === "complete" || status === "past";
        if (filters.when === "upcoming" && done) return false;
        if (filters.when === "past" && !done) return false;
        if (filters.game && e.game !== filters.game) return false;
        if (filters.hideFull && isFull(e)) return false;
        if (q && !`${e.name} ${e.location}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) =>
        filters.when === "past" ? new Date(b.date) - new Date(a.date) : new Date(a.date) - new Date(b.date)
      );
  }, [state.events, filters]);

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-title">Events</h1>
          <p className="mt-1 text-gray-600">Find a tournament or game night to sign up for.</p>
        </div>
        {isOrganizer && (
          <Link to="/events/new" className="btn-primary self-start sm:self-auto">
            + Create Event
          </Link>
        )}
      </section>

      <FilterBar filters={filters} setFilters={setFilters} games={games} />

      {events.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
        </div>
      ) : (
        <div className="card py-16 text-center text-gray-600">
          <p className="text-lg font-semibold text-gray-800">No events match that.</p>
          <p className="mt-1 text-sm">Try clearing the filters{isOrganizer ? " or create a new event" : ""}.</p>
        </div>
      )}
    </div>
  );
}
