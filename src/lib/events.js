import { isComplete } from "./bracket";

export function newId() {
  return Math.random().toString(36).slice(2, 10);
}

export function getStatus(event) {
  if (isComplete(event.bracket)) return "complete";
  if (event.bracket) return "live";
  if (new Date(event.date) < new Date(new Date().toDateString())) return "past";
  return "open";
}

export const STATUS_LABELS = {
  open: "Registration open",
  live: "Live",
  complete: "Completed",
  past: "Past",
};

export function spotsLeft(event) {
  return Math.max(0, event.maxPlayers - event.players.length);
}

export function isFull(event) {
  return spotsLeft(event) === 0;
}

// checked-in players in seed order. Anyone checked in who isn't in the
// saved seed list yet goes at the bottom.
export function getSeeding(event) {
  const checkedIn = event.players.filter((p) => p.checkedIn).map((p) => p.tag);
  const seeded = event.seeds.filter((t) => checkedIn.includes(t));
  return [...seeded, ...checkedIn.filter((t) => !seeded.includes(t))];
}

export const FORMATS = {
  single: "Single Elimination",
  double: "Double Elimination",
  roundrobin: "Round Robin",
};

export const GAMES = [
  "Street Fighter 6",
  "Tekken 8",
  "Super Smash Bros. Ultimate",
  "Guilty Gear -Strive-",
  "Mortal Kombat 1",
  "2XKO",
  "Rocket League",
  "Chess",
];
