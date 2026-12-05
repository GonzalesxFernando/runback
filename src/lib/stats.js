import { getPlacements } from "./bracket";

const sameTag = (a, b) => a && b && a.toLowerCase() === b.toLowerCase();

// Stats get calculated from match results instead of being saved,
// so they can never get out of sync with the brackets.
export function getPlayerStats(events, tag) {
  let wins = 0;
  let losses = 0;
  const history = [];

  for (const event of events) {
    const entered = event.players.some((p) => sameTag(p.tag, tag));
    if (!entered) continue;

    let eventWins = 0;
    let eventLosses = 0;
    if (event.bracket) {
      for (const m of event.bracket.rounds.flat()) {
        if (!m.winner || !m.p1 || !m.p2) continue; // skip byes and unplayed
        if (!sameTag(m.p1, tag) && !sameTag(m.p2, tag)) continue;
        if (sameTag(m.winner, tag)) eventWins++;
        else eventLosses++;
      }
    }
    wins += eventWins;
    losses += eventLosses;

    const placing = getPlacements(event.bracket).find((p) => sameTag(p.tag, tag));
    history.push({
      event,
      place: placing?.place ?? null,
      wins: eventWins,
      losses: eventLosses,
    });
  }

  history.sort((a, b) => new Date(b.event.date) - new Date(a.event.date));
  const played = wins + losses;
  return {
    wins,
    losses,
    winRate: played ? Math.round((wins / played) * 100) : null,
    eventsEntered: history.length,
    titles: history.filter((h) => h.place === 1).length,
    history,
  };
}

export function findPlayerName(events, tag) {
  for (const e of events) {
    const p = e.players.find((pl) => sameTag(pl.tag, tag));
    if (p) return p.tag;
  }
  return null;
}
