import { Link } from "react-router-dom";
import { format } from "date-fns";
import StatusBadge from "./StatusBadge";
import { FORMATS, getStatus, spotsLeft } from "../lib/events";

export default function EventCard({ event }) {
  const status = getStatus(event);
  const left = spotsLeft(event);
  const fill = Math.min(100, (event.players.length / event.maxPlayers) * 100);

  return (
    <Link
      to={`/events/${event.id}`}
      className="card group flex flex-col gap-3 transition hover:border-gray-400"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-xs font-semibold text-blue-600">{event.game}</span>
        <StatusBadge status={status} />
      </div>

      <h3 className="text-lg leading-tight font-bold group-hover:text-blue-700">{event.name}</h3>

      <div className="space-y-0.5 text-sm text-gray-600">
        <p>{format(new Date(event.date), "EEE, MMM d · h:mm a")}</p>
        <p className="truncate">{event.location}</p>
        <p>{FORMATS[event.format]}</p>
      </div>

      <div className="mt-auto pt-2">
        <div className="mb-1 flex justify-between text-xs text-gray-600">
          <span>
            {event.players.length}/{event.maxPlayers} players
          </span>
          <span className={left === 0 ? "font-semibold text-red-600" : ""}>
            {left === 0 ? "Full" : `${left} spots left`}
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
          <div className={`h-full ${left === 0 ? "bg-red-500" : "bg-blue-600"}`} style={{ width: `${fill}%` }} />
        </div>
      </div>
    </Link>
  );
}
