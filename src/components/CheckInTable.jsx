import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { useEvents } from "../context/EventsContext";

export default function CheckInTable({ event }) {
  const { dispatch } = useEvents();
  const locked = Boolean(event.bracket);
  const checkedCount = event.players.filter((p) => p.checkedIn).length;
  const allIn = event.players.length > 0 && checkedCount === event.players.length;

  return (
    <div className="card">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="font-bold">Check-in</h2>
          <p className="text-xs text-gray-600">
            {checkedCount} of {event.players.length} checked in
          </p>
        </div>
        <button
          className="btn-secondary btn-sm"
          disabled={locked || !event.players.length}
          onClick={() => dispatch({ type: "CHECKIN_ALL", id: event.id, value: !allIn })}
        >
          {allIn ? "Uncheck all" : "Check in all"}
        </button>
      </div>

      {event.players.length === 0 ? (
        <p className="py-6 text-center text-sm text-gray-500">Nobody has registered yet.</p>
      ) : (
        <ul className="divide-y divide-gray-200">
          {event.players.map((p) => (
            <li key={p.tag} className="flex items-center gap-3 py-2">
              <input
                type="checkbox"
                aria-label={`Check in ${p.tag}`}
                className="h-4 w-4 accent-blue-600"
                checked={p.checkedIn}
                disabled={locked}
                onChange={() => dispatch({ type: "TOGGLE_CHECKIN", id: event.id, tag: p.tag })}
              />
              <Link to={`/players/${encodeURIComponent(p.tag)}`} className="flex-1 truncate text-sm hover:text-blue-700">
                {p.tag}
              </Link>
              <span className={`text-xs ${p.checkedIn ? "text-green-600" : "text-gray-500"}`}>
                {p.checkedIn ? "Here" : "Not here"}
              </span>
              {!locked && (
                <button
                  className="text-xs text-gray-500 hover:text-red-600"
                  onClick={() => {
                    dispatch({ type: "UNREGISTER", id: event.id, tag: p.tag });
                    toast(`Removed ${p.tag}`);
                  }}
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
