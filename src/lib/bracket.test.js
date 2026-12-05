import { describe, it, expect } from "vitest";
import {
  nextPowerOfTwo,
  seedOrder,
  generateBracket,
  reportScore,
  getChampion,
  getPlacements,
  getPlayerPath,
  ordinal,
} from "./bracket";
import { getPlayerStats } from "./stats";

const players = (n) => Array.from({ length: n }, (_, i) => `P${i + 1}`);

describe("helpers", () => {
  it("finds the next power of 2", () => {
    expect(nextPowerOfTwo(2)).toBe(2);
    expect(nextPowerOfTwo(5)).toBe(8);
    expect(nextPowerOfTwo(16)).toBe(16);
  });

  it("makes the standard seed order", () => {
    expect(seedOrder(4)).toEqual([1, 4, 2, 3]);
    expect(seedOrder(8)).toEqual([1, 8, 4, 5, 2, 7, 3, 6]);
  });

  it("formats ordinals", () => {
    expect([1, 2, 3, 5, 9, 11, 13].map(ordinal)).toEqual(["1st", "2nd", "3rd", "5th", "9th", "11th", "13th"]);
  });
});

describe("generateBracket", () => {
  it("needs at least 2 players", () => {
    expect(() => generateBracket(["solo"])).toThrow();
  });

  it("builds the right number of rounds and matches", () => {
    const b = generateBracket(players(8));
    expect(b.rounds.map((r) => r.length)).toEqual([4, 2, 1]);
    expect(b.rounds[0][0]).toMatchObject({ p1: "P1", p2: "P8" });
  });

  it("gives byes to the top seeds and moves them forward", () => {
    const b = generateBracket(players(6)); // 8 slots, 2 byes
    expect(b.rounds[0][0]).toMatchObject({ p1: "P1", p2: null, winner: "P1" });
    expect(b.rounds[0][2]).toMatchObject({ p1: "P2", p2: null, winner: "P2" });
    expect(b.rounds[1][0].p1).toBe("P1");
    expect(b.rounds[1][1].p1).toBe("P2");
  });

  it("never puts two byes against each other", () => {
    for (let n = 2; n <= 32; n++) {
      const b = generateBracket(players(n));
      expect(b.rounds[0].every((m) => m.p1 || m.p2)).toBe(true);
    }
  });
});

describe("reportScore", () => {
  it("advances the winner", () => {
    let b = generateBracket(players(4));
    b = reportScore(b, "r0m0", 2, 1);
    expect(b.rounds[1][0].p1).toBe("P1");
    b = reportScore(b, "r0m1", 0, 2);
    expect(b.rounds[1][0].p2).toBe("P3");
  });

  it("rejects ties, negatives, and matches that aren't ready", () => {
    const b = generateBracket(players(4));
    expect(() => reportScore(b, "r0m0", 1, 1)).toThrow();
    expect(() => reportScore(b, "r0m0", -1, 2)).toThrow();
    expect(() => reportScore(b, "r1m0", 2, 0)).toThrow();
  });

  it("clears later results when an earlier score gets fixed", () => {
    let b = generateBracket(players(4));
    b = reportScore(b, "r0m0", 2, 0);
    b = reportScore(b, "r0m1", 2, 0);
    b = reportScore(b, "r1m0", 3, 1);
    expect(getChampion(b)).toBe("P1");

    b = reportScore(b, "r0m0", 0, 2); // oops, P4 actually won
    expect(b.rounds[1][0].p1).toBe("P4");
    expect(b.rounds[1][0].winner).toBeNull();
    expect(getChampion(b)).toBeNull();
  });

  it("doesn't change the original bracket", () => {
    const b = generateBracket(players(4));
    reportScore(b, "r0m0", 2, 0);
    expect(b.rounds[0][0].winner).toBeNull();
  });
});

describe("placements, paths, and stats", () => {
  function playOut(n) {
    let b = generateBracket(players(n));
    // higher seed (lower number) always wins
    for (let r = 0; r < b.rounds.length; r++) {
      for (const m of b.rounds[r]) {
        const cur = b.rounds[r].find((x) => x.id === m.id);
        if (!cur.p1 || !cur.p2) continue;
        const p1Wins = Number(cur.p1.slice(1)) < Number(cur.p2.slice(1));
        b = reportScore(b, m.id, p1Wins ? 2 : 0, p1Wins ? 0 : 2);
      }
    }
    return b;
  }

  it("places everyone in an 8 player bracket", () => {
    const places = getPlacements(playOut(8));
    expect(places.map((p) => [p.tag, p.place])).toEqual([
      ["P1", 1], ["P2", 2], ["P3", 3], ["P4", 3],
      ["P5", 5], ["P6", 5], ["P7", 5], ["P8", 5],
    ]);
  });

  it("tracks a player's path", () => {
    const b = playOut(8);
    expect(getPlayerPath(b, "P1")).toEqual(["r0m0", "r1m0", "r2m0"]);
    expect(getPlayerPath(b, "P8")).toEqual(["r0m0"]);
  });

  it("calculates player stats without counting byes", () => {
    const b = playOut(6);
    const event = { id: "e1", date: "2026-01-01", players: players(6).map((tag) => ({ tag })), bracket: b };
    const p1 = getPlayerStats([event], "p1"); // case shouldn't matter
    expect(p1).toMatchObject({ wins: 2, losses: 0, titles: 1, eventsEntered: 1 });
    expect(getPlayerStats([event], "P6")).toMatchObject({ wins: 0, losses: 1 });
  });
});
