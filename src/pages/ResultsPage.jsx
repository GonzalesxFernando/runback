import { Link, useParams } from "react-router-dom";
import { format } from "date-fns";
import { useEvent } from "../context/EventsContext";
import { getPlacements, ordinal } from "../lib/bracket";
import { getPlayerStats } from "../lib/stats";
import NotFound from "./NotFound";

const podiumStyle = {
  1: "border-blue-300 bg-blue-50 sm:order-2 sm:pb-10",
  2: "border-gray-300 bg-gray-50 sm:order-1",
  3: "border-orange-300 bg-orange-50 sm:order-3",
};

export default function ResultsPage() {
  const { eventId } = useParams();
  const event = useEvent(eventId);
  if (!event) return <NotFound />;

  const placements = getPlacements(event.bracket);
  const done = placements.some((p) => p.place === 1);

  if (!done) {
    return (
      <div className="card mx-auto max-w-lg py-12 text-center">
        <h1 className="text-xl font-bold">Results aren't in yet</h1>
        <p className="mt-1 text-gray-600">Results show up once the grand final is played.</p>
        <Link to={event.bracket ? `/events/${event.id}/bracket` : `/events/${event.id}`} className="btn-secondary mt-5">
          {event.bracket ? "Go to bracket" : "Back to event"}
        </Link>
      </div>
    );
  }

  // record for this event only
  const recordFor = (tag) => {
    const s = getPlayerStats([event], tag);
    return `${s.wins}-${s.losses}`;
  };
  // top 3 = 1st, 2nd, and one of the 3rd places (both 3rds show in the table)
  const podium = [1, 2, 3].map((place) => placements.find((p) => p.place === place)).filter(Boolean);

  return (
    <div className="space-y-6">
      <Link to={`/events/${event.id}`} className="text-sm text-gray-600 hover:text-gray-900">
        ← {event.name}
      </Link>
      <div>
        <h1 className="page-title">Results</h1>
        <p className="mt-1 text-gray-600">
          {event.name} · {format(new Date(event.date), "MMM d, yyyy")} · {placements.length} players
        </p>
      </div>

      <div className="grid items-end gap-4 sm:grid-cols-3">
        {podium.map((p) => (
          <Link
            key={p.tag}
            to={`/players/${encodeURIComponent(p.tag)}`}
            className={`card text-center transition ${podiumStyle[p.place]}`}
          >
            <p className="text-sm font-semibold text-gray-500">{ordinal(p.place)} place</p>
            <p className="mt-1 text-xl font-bold">{p.tag}</p>
            <p className="text-sm text-gray-600">Record: {recordFor(p.tag)}</p>
          </Link>
        ))}
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-200 text-left text-xs text-gray-500">
            <tr>
              <th className="px-5 py-3">Place</th>
              <th className="px-5 py-3">Player</th>
              <th className="px-5 py-3 text-right">Record</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {placements.map((p) => (
              <tr key={p.tag} className="hover:bg-gray-50">
                <td className="px-5 py-2.5 font-mono text-gray-600">{ordinal(p.place)}</td>
                <td className="px-5 py-2.5">
                  <Link to={`/players/${encodeURIComponent(p.tag)}`} className="font-medium hover:text-blue-700">
                    {p.tag}
                  </Link>
                </td>
                <td className="px-5 py-2.5 text-right font-mono text-gray-600">{recordFor(p.tag)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
