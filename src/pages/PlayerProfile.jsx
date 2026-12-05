import { Link, useParams } from "react-router-dom";
import { format } from "date-fns";
import { useEvents } from "../context/EventsContext";
import { getPlayerStats, findPlayerName } from "../lib/stats";
import { ordinal } from "../lib/bracket";
import { getStatus, STATUS_LABELS } from "../lib/events";

function Stat({ label, value }) {
  return (
    <div className="card p-4 text-center">
      <p className="font-bold text-2xl">{value}</p>
      <p className="text-xs text-gray-500">{label}</p>
    </div>
  );
}

export default function PlayerProfile() {
  const { tag } = useParams();
  const { state } = useEvents();
  const name = findPlayerName(state.events, tag);

  if (!name) {
    return (
      <div className="card mx-auto max-w-lg py-12 text-center">
        <h1 className="text-xl font-bold">No player called "{tag}"</h1>
        <p className="mt-1 text-gray-600">They haven't signed up for any events yet.</p>
        <Link to="/" className="btn-secondary mt-5">
          Browse events
        </Link>
      </div>
    );
  }

  const stats = getPlayerStats(state.events, name);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-2xl font-bold text-white">
          {name[0].toUpperCase()}
        </div>
        <div>
          <p className="text-xs font-semibold text-gray-500">Player</p>
          <h1 className="page-title">{name}</h1>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Record" value={`${stats.wins}-${stats.losses}`} />
        <Stat label="Win rate" value={stats.winRate === null ? "—" : `${stats.winRate}%`} />
        <Stat label="Events" value={stats.eventsEntered} />
        <Stat label="Titles" value={stats.titles} />
      </div>

      <div className="card overflow-x-auto p-0">
        <h2 className="px-5 pt-4 pb-2 font-bold">Event history</h2>
        <table className="w-full text-sm">
          <thead className="border-y border-gray-200 text-left text-xs text-gray-500">
            <tr>
              <th className="px-5 py-3">Event</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Placing</th>
              <th className="px-5 py-3 text-right">Record</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {stats.history.map(({ event, place, wins, losses }) => (
              <tr key={event.id} className="hover:bg-gray-50">
                <td className="px-5 py-2.5">
                  <Link to={`/events/${event.id}`} className="font-medium hover:text-blue-700">
                    {event.name}
                  </Link>
                  <p className="text-xs text-gray-500">{event.game}</p>
                </td>
                <td className="px-5 py-2.5 whitespace-nowrap text-gray-600">{format(new Date(event.date), "MMM d, yyyy")}</td>
                <td className="px-5 py-2.5">
                  {place ? (
                    <span className={place === 1 ? "font-bold text-blue-600" : ""}>{ordinal(place)}</span>
                  ) : (
                    <span className="text-gray-500">{STATUS_LABELS[getStatus(event)]}</span>
                  )}
                </td>
                <td className="px-5 py-2.5 text-right font-mono text-gray-600">
                  {wins + losses ? `${wins}-${losses}` : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
