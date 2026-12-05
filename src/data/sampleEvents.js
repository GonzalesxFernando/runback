import { generateBracket, reportScore } from "../lib/bracket";

// Fake events so the app isn't empty the first time you open it.
// Dates are relative to today so the "upcoming" ones stay upcoming.

function daysFromNow(days, hour, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

const roster = (tags, checkedIn = false) => tags.map((tag) => ({ tag, checkedIn }));

// plays out matches in order. results = { matchId: [score1, score2] }
function play(bracket, results) {
  return Object.entries(results).reduce((b, [id, [s1, s2]]) => reportScore(b, id, s1, s2), bracket);
}

export function makeSampleEvents() {
  const weeklyPlayers = ["Kairo", "MenaRD_fan", "Tofu", "Lupe", "DJ Wavedash", "Sully", "Nina", "Pocket"];
  const weeklyBracket = play(generateBracket(weeklyPlayers), {
    r0m0: [2, 0], // Kairo vs Pocket
    r0m1: [1, 2], // Sully vs DJ Wavedash
    r0m2: [2, 1], // MenaRD_fan vs Nina
    r0m3: [0, 2], // Tofu vs Lupe (upset)
    r1m0: [2, 1],
    r1m1: [2, 0],
    r2m0: [3, 2],
  });

  const smashPlayers = ["Pocket", "Nina", "Tofu", "Grimace", "Lupe", "Kairo"];
  const smashBracket = play(generateBracket(smashPlayers), {
    r0m1: [2, 1], // Grimace vs Lupe (Pocket and Nina have byes)
    r1m0: [2, 0], // Pocket vs Grimace
  });

  return [
    {
      id: "friday-night-fights-41",
      name: "Friday Night Fights #41",
      game: "Street Fighter 6",
      date: daysFromNow(-10, 19),
      location: "Downtown Game Lounge",
      format: "single",
      maxPlayers: 16,
      description: "Weekly SF6 bracket. Bring your own stick if you have one, setups provided.",
      players: roster(weeklyPlayers, true),
      seeds: weeklyPlayers,
      bracket: weeklyBracket,
      history: [],
    },
    {
      id: "smash-saturday",
      name: "Smash Saturday",
      game: "Super Smash Bros. Ultimate",
      date: daysFromNow(0, 13),
      location: "Pixel Cafe",
      format: "single",
      maxPlayers: 12,
      description: "Casual Ultimate bracket, 3 stocks 7 minutes. Top 3 get store credit.",
      players: roster(smashPlayers, true),
      seeds: smashPlayers,
      bracket: smashBracket,
      history: [],
    },
    {
      id: "tekken-tuesdays",
      name: "Tekken Tuesdays",
      game: "Tekken 8",
      date: daysFromNow(6, 18, 30),
      location: "Downtown Game Lounge",
      format: "single",
      maxPlayers: 16,
      description: "New and returning players welcome. Registration closes when the bracket starts.",
      players: roster(["Sully", "Kairo", "Nina", "Hwoarang Main", "Tofu"]),
      seeds: [],
      bracket: null,
      history: [],
    },
    {
      id: "strive-sundays",
      name: "Strive Sundays",
      game: "Guilty Gear -Strive-",
      date: daysFromNow(13, 15),
      location: "Discord / Online",
      format: "single",
      maxPlayers: 8,
      description: "Online bracket on PC. Lobby password gets posted in Discord 15 min before.",
      players: roster(["Lupe", "DJ Wavedash", "Pocket", "Grimace", "Nina", "Kairo", "Sully", "Tofu"]),
      seeds: [],
      bracket: null,
      history: [],
    },
  ];
}
