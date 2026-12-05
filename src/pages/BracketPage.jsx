import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import Bracket from "../components/Bracket";
import ScoreModal from "../components/ScoreModal";
import StatusBadge from "../components/StatusBadge";
import { useEvent, useEvents, useIsOrganizer } from "../context/EventsContext";
import { getChampion, reportScore } from "../lib/bracket";
import { getStatus } from "../lib/events";
import NotFound from "./NotFound";

export default function BracketPage() {
  const { eventId } = useParams();
  const event = useEvent(eventId);
  const { dispatch } = useEvents();
  const isOrganizer = useIsOrganizer();
  const [editing, setEditing] = useState(null);
  const [highlight, setHighlight] = useState(null);

  if (!event) return <NotFound />;

  if (!event.bracket) {
    return (
      <div className="card mx-auto max-w-lg py-12 text-center">
        <h1 className="text-xl font-bold">No bracket yet</h1>
        <p className="mt-1 text-gray-600">The organizer still has to check players in and generate it.</p>
        <Link to={`/events/${event.id}`} className="btn-secondary mt-5">
          Back to event
        </Link>
      </div>
    );
  }

  const champion = getChampion(event.bracket);

  // returns an error message, or nothing if it worked
  const saveScore = (s1, s2) => {
    try {
      const updated = reportScore(event.bracket, editing.id, s1, s2);
      dispatch({ type: "SET_BRACKET", id: event.id, bracket: updated });
      const winner = s1 > s2 ? editing.p1 : editing.p2;
      setEditing(null);
      if (getChampion(updated) && !champion) toast.success(`${winner} wins the tournament!`);
      else toast.success(`${winner} advances`);
    } catch (err) {
      return err.message;
    }
  };

  const toggleHighlight = (tag) => setHighlight((h) => (h === tag ? null : tag));

  return (
    <div className="space-y-6">
      <Link to={`/events/${event.id}`} className="text-sm text-gray-600 hover:text-gray-900">
        ← {event.name}
      </Link>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-3">
            <span className="text-xs font-semibold text-blue-600">{event.game}</span>
            <StatusBadge status={getStatus(event)} />
          </div>
          <h1 className="page-title">Bracket</h1>
          <p className="mt-1 text-sm text-gray-600">
            {isOrganizer ? "Click a match to report the score. " : ""}
            Click a name to highlight their run.
          </p>
        </div>
        <div className="flex gap-2">
          {highlight && (
            <button className="btn-secondary btn-sm" onClick={() => setHighlight(null)}>
              Clear highlight
            </button>
          )}
          {isOrganizer && (
            <button
              className="btn-secondary btn-sm"
              disabled={!event.history.length}
              onClick={() => {
                dispatch({ type: "UNDO", id: event.id });
                toast("Undid last change");
              }}
            >
              ↶ Undo
            </button>
          )}
          {champion && (
            <Link to={`/events/${event.id}/results`} className="btn-primary btn-sm">
              See results
            </Link>
          )}
        </div>
      </div>

      {champion && (
        <div className="card border-blue-300 bg-blue-50">
          <div>
            <p className="text-xs font-semibold text-blue-600">Champion</p>
            <Link to={`/players/${encodeURIComponent(champion)}`} className="font-bold text-2xl hover:underline">
              {champion}
            </Link>
          </div>
        </div>
      )}

      <div className="card">
        <Bracket
          bracket={event.bracket}
          highlight={highlight}
          onNameClick={toggleHighlight}
          onMatchClick={isOrganizer ? setEditing : undefined}
        />
      </div>

      {editing && <ScoreModal match={editing} onSave={saveScore} onClose={() => setEditing(null)} />}
    </div>
  );
}
