// Bracket logic for single elimination.
// Everything here is a pure function so it can be tested with Vitest.

// smallest power of 2 that is >= n
export function nextPowerOfTwo(n) {
  let size = 1;
  while (size < n) size *= 2;
  return size;
}

// Standard seed order so 1 and 2 can only meet in the final.
// size 4 -> [1, 4, 2, 3], size 8 -> [1, 8, 4, 5, 2, 7, 3, 6]
export function seedOrder(size) {
  let order = [1];
  while (order.length < size) {
    const len = order.length * 2;
    order = order.flatMap((seed) => [seed, len + 1 - seed]);
  }
  return order;
}

function emptyMatch(round, index) {
  return { id: `r${round}m${index}`, round, index, p1: null, p2: null, score1: null, score2: null, winner: null };
}

// tags = players in seed order (index 0 = seed 1)
export function generateBracket(tags) {
  if (tags.length < 2) throw new Error("Need at least 2 players to make a bracket");

  const size = nextPowerOfTwo(tags.length);
  const order = seedOrder(size);
  const roundCount = Math.log2(size);
  const rounds = [];

  // first round: pair up seeds, null = bye
  const first = [];
  for (let i = 0; i < size; i += 2) {
    const m = emptyMatch(0, i / 2);
    m.p1 = tags[order[i] - 1] ?? null;
    m.p2 = tags[order[i + 1] - 1] ?? null;
    first.push(m);
  }
  rounds.push(first);

  for (let r = 1; r < roundCount; r++) {
    const count = size / 2 ** (r + 1);
    rounds.push(Array.from({ length: count }, (_, i) => emptyMatch(r, i)));
  }

  return resolveBracket({ size, rounds });
}

const isBye = (m) => (m.p1 === null) !== (m.p2 === null);

// Moves winners forward. If a later match's players changed (because an
// earlier score was fixed), its old result gets cleared.
export function resolveBracket(bracket) {
  const rounds = bracket.rounds.map((round) => round.map((m) => ({ ...m })));

  rounds.forEach((round, r) => {
    round.forEach((m, i) => {
      if (r > 0) {
        const p1 = rounds[r - 1][i * 2].winner;
        const p2 = rounds[r - 1][i * 2 + 1].winner;
        if (p1 !== m.p1 || p2 !== m.p2) {
          m.p1 = p1;
          m.p2 = p2;
          m.score1 = m.score2 = m.winner = null;
        }
      }
      // byes only happen in round 1, the player just moves on
      if (r === 0 && isBye(m)) {
        m.winner = m.p1 ?? m.p2;
      }
    });
  });

  return { ...bracket, rounds };
}

export function findMatch(bracket, matchId) {
  return bracket.rounds.flat().find((m) => m.id === matchId);
}

export function canReport(match) {
  return Boolean(match && match.p1 && match.p2);
}

export function reportScore(bracket, matchId, score1, score2) {
  const match = findMatch(bracket, matchId);
  if (!canReport(match)) throw new Error("This match isn't ready yet");
  if (!Number.isInteger(score1) || !Number.isInteger(score2) || score1 < 0 || score2 < 0) {
    throw new Error("Scores have to be whole numbers 0 or higher");
  }
  if (score1 === score2) throw new Error("Can't have a tie in elimination");

  const rounds = bracket.rounds.map((round) =>
    round.map((m) =>
      m.id === matchId ? { ...m, score1, score2, winner: score1 > score2 ? m.p1 : m.p2 } : m
    )
  );
  return resolveBracket({ ...bracket, rounds });
}

export function getChampion(bracket) {
  if (!bracket) return null;
  const final = bracket.rounds[bracket.rounds.length - 1][0];
  return final.winner;
}

export function isComplete(bracket) {
  return Boolean(getChampion(bracket));
}

// loser of round r (0 = first round) out of R rounds places 2^(R-r-1)+1
// final loser -> 2nd, semis -> 3rd, quarters -> 5th, etc.
export function getPlacements(bracket) {
  if (!bracket) return [];
  const R = bracket.rounds.length;
  const results = [];

  bracket.rounds.forEach((round, r) => {
    round.forEach((m) => {
      if (!m.winner || isBye(m)) return;
      const loser = m.winner === m.p1 ? m.p2 : m.p1;
      results.push({ tag: loser, place: 2 ** (R - r - 1) + 1 });
    });
  });

  const champ = getChampion(bracket);
  if (champ) results.push({ tag: champ, place: 1 });

  return results.sort((a, b) => a.place - b.place || a.tag.localeCompare(b.tag));
}

// path of match ids a player went through (used to highlight their run)
export function getPlayerPath(bracket, tag) {
  if (!bracket || !tag) return [];
  return bracket.rounds
    .flat()
    .filter((m) => m.p1 === tag || m.p2 === tag)
    .map((m) => m.id);
}

// "1st", "2nd", "3rd", "5th"...
export function ordinal(n) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export function roundName(r, roundCount) {
  const fromEnd = roundCount - r;
  if (fromEnd === 1) return "Grand Final";
  if (fromEnd === 2) return "Semifinals";
  if (fromEnd === 3) return "Quarterfinals";
  return `Round ${r + 1}`;
}
