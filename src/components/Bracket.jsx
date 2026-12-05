import MatchCard from "./MatchCard";
import { roundName } from "../lib/bracket";

// Each round is a column. justify-around lines matches up with the
// two matches that feed into them.
export default function Bracket({ bracket, highlight, onNameClick, onMatchClick }) {
  const roundCount = bracket.rounds.length;

  return (
    <div className="overflow-x-auto pb-4">
      <div className="flex min-w-max gap-8">
        {bracket.rounds.map((round, r) => (
          <div key={r} className="flex flex-col">
            <h3 className="mb-3 text-center text-xs font-semibold text-gray-500">
              {roundName(r, roundCount)}
            </h3>
            <div className="flex flex-1 flex-col justify-around gap-4">
              {round.map((m) => (
                <MatchCard
                  key={m.id}
                  match={m}
                  isFirstRound={r === 0}
                  highlight={highlight}
                  onNameClick={onNameClick}
                  onClick={onMatchClick}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
