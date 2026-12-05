import { createContext, useContext, useEffect, useReducer } from "react";
import { makeSampleEvents } from "../data/sampleEvents";

const STORAGE_KEY = "runback:v1";
const MAX_UNDO = 20;

const EventsContext = createContext(null);

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    // localStorage can be blocked or have bad data, just start fresh
  }
  return { events: makeSampleEvents(), role: "organizer" };
}

function updateEvent(state, id, change) {
  return {
    ...state,
    events: state.events.map((e) => (e.id === id ? { ...e, ...change(e) } : e)),
  };
}

function reducer(state, action) {
  switch (action.type) {
    case "SET_ROLE":
      return { ...state, role: action.role };

    case "CREATE_EVENT":
      return { ...state, events: [...state.events, action.event] };

    case "UPDATE_EVENT":
      return updateEvent(state, action.id, () => action.changes);

    case "DELETE_EVENT":
      return { ...state, events: state.events.filter((e) => e.id !== action.id) };

    case "REGISTER":
      return updateEvent(state, action.id, (e) => ({
        players: [...e.players, { tag: action.tag, checkedIn: false }],
      }));

    case "UNREGISTER":
      return updateEvent(state, action.id, (e) => ({
        players: e.players.filter((p) => p.tag !== action.tag),
        seeds: e.seeds.filter((t) => t !== action.tag),
      }));

    case "TOGGLE_CHECKIN":
      return updateEvent(state, action.id, (e) => ({
        players: e.players.map((p) => (p.tag === action.tag ? { ...p, checkedIn: !p.checkedIn } : p)),
      }));

    case "CHECKIN_ALL":
      return updateEvent(state, action.id, (e) => ({
        players: e.players.map((p) => ({ ...p, checkedIn: action.value })),
      }));

    case "SET_SEEDS":
      return updateEvent(state, action.id, () => ({ seeds: action.seeds }));

    // used for generating the bracket and for every score update
    case "SET_BRACKET":
      return updateEvent(state, action.id, (e) => ({
        bracket: action.bracket,
        history: e.bracket ? [...e.history, e.bracket].slice(-MAX_UNDO) : [],
      }));

    case "UNDO":
      return updateEvent(state, action.id, (e) => {
        if (!e.history.length) return {};
        return { bracket: e.history[e.history.length - 1], history: e.history.slice(0, -1) };
      });

    case "RESET_BRACKET":
      return updateEvent(state, action.id, () => ({ bracket: null, history: [] }));

    case "RESET_DEMO":
      return { ...state, events: makeSampleEvents() };

    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

export function EventsProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage full or blocked, app still works for this session
    }
  }, [state]);

  return <EventsContext.Provider value={{ state, dispatch }}>{children}</EventsContext.Provider>;
}

export function useEvents() {
  const ctx = useContext(EventsContext);
  if (!ctx) throw new Error("useEvents has to be used inside EventsProvider");
  return ctx;
}

export function useEvent(id) {
  const { state } = useEvents();
  return state.events.find((e) => e.id === id);
}

export function useIsOrganizer() {
  return useEvents().state.role === "organizer";
}
