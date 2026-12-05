# RunBack

A tournament and event organizer for small local events like fighting game weeklies, club game nights, and campus esports. Built with React for CPSC 349 (Web Front-End Engineering).

"Run back" is fighting game slang for asking for a rematch.

## Features

1. **Event creation and management.** A 3-step form (React Hook Form) with validation, so you can't set a date that already passed. Events can be edited or deleted.
2. **Event dashboard.** Event cards with search plus filters for game, upcoming/past, and hiding full events.
3. **Player registration and check-in.** Sign up with a gamer tag. Duplicate tags are blocked and registration closes when the event is full. Organizers get a check-in table.
4. **Bracket generator and live bracket.** Drag to reorder seeding (dnd-kit), and players get byes when the count isn't a power of 2. Winners move forward when a score is entered, fixing an earlier score clears any later matches that depended on it, and there's an undo button. Click any name to highlight that player's run.
5. **Results and player profiles.** A top 3 podium and a full placement table. Each profile shows W/L record, win rate, titles, and event history. Stats are calculated from match results instead of saved separately, so they always match the brackets.

There's no back-end, so data is saved in `localStorage`. The Organizer/Player switch in the navbar fakes logging in as each type of user. "Reset demo data" in the footer brings back the sample events.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # Vitest tests for the bracket logic
npm run build    # production build in dist/
```

To deploy on GitHub Pages or any static host, run `npm run build:pages`. That build uses HashRouter and relative paths, so it works without server config.

## Tech

React 19, Vite, React Router, Tailwind CSS v4, React Hook Form, dnd-kit, date-fns, react-hot-toast, Vitest.

## Project structure

```
src/
  lib/bracket.js        bracket logic (seeding, byes, scores, placements), pure functions
  lib/bracket.test.js   Vitest tests
  lib/stats.js          player stats calculated from match results
  lib/events.js         event helpers (status, spots left, seeding order)
  context/              EventsContext (useReducer + localStorage)
  data/sampleEvents.js  starter events
  components/           Navbar, EventCard, FilterBar, EventForm, CheckInTable,
                        SeedingList, Bracket, MatchCard, ScoreModal, Modal...
  pages/                Dashboard, CreateEvent, EditEvent, EventPage,
                        BracketPage, ResultsPage, PlayerProfile, NotFound
```

## Routes

| Route | Page |
|---|---|
| `/` | Dashboard |
| `/events/new` | Create event (organizer only) |
| `/events/:eventId` | Event details, registration, check-in, seeding |
| `/events/:eventId/edit` | Edit event (organizer only) |
| `/events/:eventId/bracket` | Live bracket |
| `/events/:eventId/results` | Final placements |
| `/players/:tag` | Player profile |

## Stretch goals (not done yet)

Double elimination, round robin, dark/light toggle, sharing a bracket by link, exporting results to CSV.