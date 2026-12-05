import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { format } from "date-fns";
import toast from "react-hot-toast";
import StatusBadge from "../components/StatusBadge";
import RegisterForm from "../components/RegisterForm";
import CheckInTable from "../components/CheckInTable";
import SeedingList from "../components/SeedingList";
import Modal from "../components/Modal";
import { useEvent, useEvents, useIsOrganizer } from "../context/EventsContext";
import { FORMATS, getSeeding, getStatus, spotsLeft } from "../lib/events";
import { generateBracket, getChampion } from "../lib/bracket";
import NotFound from "./NotFound";

export default function EventPage() {
  const { eventId } = useParams();
  const event = useEvent(eventId);
  const { dispatch } = useEvents();
  const isOrganizer = useIsOrganizer();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(null); // "delete" | "reset" | null

  if (!event) return <NotFound />;

  const status = getStatus(event);
  const seeding = getSeeding(event);
  const champion = getChampion(event.bracket);

  const setSeeds = (seeds) => dispatch({ type: "SET_SEEDS", id: event.id, seeds });

  const shuffle = () => {
    const copy = [...seeding];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setSeeds(copy);
  };

  const makeBracket = () => {
    dispatch({ type: "SET_SEEDS", id: event.id, seeds: seeding });
    dispatch({ type: "SET_BRACKET", id: event.id, bracket: generateBracket(seeding) });
    toast.success("Bracket generated. Let's go!");
    navigate(`/events/${event.id}/bracket`);
  };

  const runConfirm = () => {
    if (confirm === "delete") {
      dispatch({ type: "DELETE_EVENT", id: event.id });
      toast("Event deleted");
      navigate("/");
    } else {
      dispatch({ type: "RESET_BRACKET", id: event.id });
      toast("Bracket reset");
    }
    setConfirm(null);
  };

  return (
    <div className="space-y-6">
      <Link to="/" className="text-sm text-gray-600 hover:text-gray-900">
        ← All events
      </Link>

      {/* header */}
      <section className="card flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-blue-600">{event.game}</span>
            <StatusBadge status={status} />
          </div>
          <h1 className="page-title">{event.name}</h1>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-600">
            <span>{format(new Date(event.date), "EEEE, MMM d · h:mm a")}</span>
            <span>{event.location}</span>
            <span>{FORMATS[event.format]}</span>
            <span>
              {event.players.length}/{event.maxPlayers} ({spotsLeft(event)} left)
            </span>
          </div>
          {event.description && <p className="max-w-2xl pt-1 text-gray-700">{event.description}</p>}
          {champion && (
            <p className="pt-1 text-sm">
              Champion:{" "}
              <Link to={`/players/${encodeURIComponent(champion)}`} className="font-bold text-blue-600 hover:underline">
                {champion}
              </Link>
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2 md:flex-col md:items-stretch">
          {event.bracket && (
            <Link to={`/events/${event.id}/bracket`} className="btn-primary">
              View Bracket
            </Link>
          )}
          {champion && (
            <Link to={`/events/${event.id}/results`} className="btn-secondary">
              Results
            </Link>
          )}
          {isOrganizer && (
            <>
              <Link to={`/events/${event.id}/edit`} className="btn-secondary">
                Edit
              </Link>
              <button className="btn-danger" onClick={() => setConfirm("delete")}>
                Delete
              </button>
            </>
          )}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <RegisterForm event={event} />
          {isOrganizer ? (
            <CheckInTable event={event} />
          ) : (
            <div className="card">
              <h2 className="mb-3 font-bold">Who's coming ({event.players.length})</h2>
              {event.players.length ? (
                <ul className="flex flex-wrap gap-2">
                  {event.players.map((p) => (
                    <li key={p.tag}>
                      <Link
                        to={`/players/${encodeURIComponent(p.tag)}`}
                        className="inline-block rounded-full border border-gray-200 bg-white px-3 py-1 text-sm hover:border-blue-600"
                      >
                        {p.tag}
                        {p.checkedIn && <span className="ml-1.5 text-green-600">✓</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500">Nobody yet. Be the first!</p>
              )}
            </div>
          )}
        </div>

        {isOrganizer && (
          <div className="card h-fit">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-bold">Seeding</h2>
                <p className="text-xs text-gray-600">
                  {event.bracket ? "Locked while the bracket is running." : "Drag to reorder. Only checked-in players get seeded."}
                </p>
              </div>
              {!event.bracket && (
                <button className="btn-secondary btn-sm" disabled={seeding.length < 2} onClick={shuffle}>
                  Shuffle
                </button>
              )}
            </div>

            {event.bracket ? (
              <div className="space-y-3">
                <p className="text-sm text-gray-700">
                  Bracket is {champion ? "finished" : "in progress"} with {event.seeds.length} players.
                </p>
                <button className="btn-danger btn-sm" onClick={() => setConfirm("reset")}>
                  Reset bracket
                </button>
              </div>
            ) : seeding.length ? (
              <>
                <SeedingList seeds={seeding} onChange={setSeeds} />
                <button className="btn-primary mt-4 w-full" disabled={seeding.length < 2} onClick={makeBracket}>
                  Generate Bracket ({seeding.length} players)
                </button>
                {seeding.length < 2 && <p className="error-text text-center">Check in at least 2 players.</p>}
              </>
            ) : (
              <p className="py-6 text-center text-sm text-gray-500">Check players in to start seeding.</p>
            )}
          </div>
        )}
      </div>

      {confirm && (
        <Modal title={confirm === "delete" ? "Delete this event?" : "Reset the bracket?"} onClose={() => setConfirm(null)}>
          <p className="text-sm text-gray-600">
            {confirm === "delete"
              ? "This removes the event, its players, and its bracket. You can't undo this."
              : "All scores get cleared and registration opens back up. You can't undo this."}
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <button className="btn-secondary" onClick={() => setConfirm(null)}>
              Cancel
            </button>
            <button className="btn-danger" onClick={runConfirm}>
              {confirm === "delete" ? "Delete" : "Reset"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
