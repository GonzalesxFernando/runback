function PlayerRow({ name, score, won, decided, highlighted, onNameClick }) {
  if (!name) {
    return <div className="px-3 py-1.5 text-xs text-gray-400 italic">{decided ? "BYE" : "TBD"}</div>;
  }
  return (
    <div className={`flex items-center justify-between gap-2 px-3 py-1.5 text-sm ${won ? "font-bold text-gray-900" : "text-gray-600"}`}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onNameClick?.(name);
        }}
        className={`truncate text-left hover:underline ${highlighted ? "text-blue-700" : ""}`}
      >
        {name}
      </button>
      <span className={`font-mono text-xs ${won ? "text-blue-600" : ""}`}>{score ?? "-"}</span>
    </div>
  );
}

export default function MatchCard({ match, isFirstRound, highlight, onNameClick, onClick }) {
  const inPath = highlight && (match.p1 === highlight || match.p2 === highlight);
  const ready = match.p1 && match.p2;
  const clickable = Boolean(onClick && ready);
  // in round 1, an empty side means bye; later rounds it means "waiting"
  const decided = isFirstRound;

  return (
    <div
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
      onClick={clickable ? () => onClick(match) : undefined}
      onKeyDown={clickable ? (e) => e.key === "Enter" && onClick(match) : undefined}
      className={`w-48 divide-y divide-gray-200 overflow-hidden rounded-lg border bg-white transition ${
        inPath ? "border-blue-600 ring-1 ring-blue-200" : "border-gray-200"
      } ${clickable ? "cursor-pointer hover:border-gray-400" : ""} ${!match.p1 && !match.p2 ? "opacity-50" : ""}`}
    >
      <PlayerRow
        name={match.p1}
        score={match.score1}
        won={match.winner && match.winner === match.p1}
        decided={decided}
        highlighted={highlight === match.p1}
        onNameClick={onNameClick}
      />
      <PlayerRow
        name={match.p2}
        score={match.score2}
        won={match.winner && match.winner === match.p2}
        decided={decided}
        highlighted={highlight === match.p2}
        onNameClick={onNameClick}
      />
    </div>
  );
}
