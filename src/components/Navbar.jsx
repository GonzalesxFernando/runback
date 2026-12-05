import { Link, NavLink } from "react-router-dom";
import { useEvents } from "../context/EventsContext";

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-1.5 text-sm font-medium transition ${
    isActive ? "bg-gray-100 text-gray-900" : "text-gray-600 hover:text-gray-900"
  }`;

export default function Navbar() {
  const { state, dispatch } = useEvents();
  const isOrganizer = state.role === "organizer";

  return (
    <header className="sticky top-0 z-20 border-b border-gray-200 bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="mr-2 text-xl font-bold">
          RunBack
        </Link>

        <NavLink to="/" end className={linkClass}>
          Events
        </NavLink>
        {isOrganizer && (
          <NavLink to="/events/new" className={linkClass}>
            Create Event
          </NavLink>
        )}

        {/* no real login, so this switch fakes organizer vs player view */}
        <div className="ml-auto flex items-center rounded-lg border border-gray-200 bg-white p-0.5 text-xs font-semibold">
          {["organizer", "player"].map((role) => (
            <button
              key={role}
              onClick={() => dispatch({ type: "SET_ROLE", role })}
              className={`rounded-md px-3 py-1.5 capitalize transition ${
                state.role === role ? "bg-blue-600 text-white" : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </nav>
    </header>
  );
}
