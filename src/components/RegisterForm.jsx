import { useState } from "react";
import toast from "react-hot-toast";
import { useEvents } from "../context/EventsContext";
import { isFull } from "../lib/events";

export default function RegisterForm({ event }) {
  const { dispatch } = useEvents();
  const [tag, setTag] = useState("");
  const [error, setError] = useState("");

  const full = isFull(event);
  const started = Boolean(event.bracket);
  const closed = full || started;

  const onSubmit = (e) => {
    e.preventDefault();
    const clean = tag.trim();
    if (!clean) return setError("Enter a gamer tag");
    if (clean.length > 20) return setError("Tags can be 20 characters max");
    if (event.players.some((p) => p.tag.toLowerCase() === clean.toLowerCase())) {
      return setError("Someone already signed up with that tag");
    }
    dispatch({ type: "REGISTER", id: event.id, tag: clean });
    toast.success(`${clean} is registered!`);
    setTag("");
    setError("");
  };

  return (
    <form onSubmit={onSubmit} className="card space-y-3">
      <h2 className="font-bold">Register</h2>
      <div className="flex gap-2">
        <input
          className="input"
          placeholder="Your gamer tag"
          value={tag}
          disabled={closed}
          onChange={(e) => {
            setTag(e.target.value);
            setError("");
          }}
        />
        <button className="btn-primary shrink-0" disabled={closed}>
          Register
        </button>
      </div>
      {error && <p className="error-text">{error}</p>}
      {closed && (
        <p className="text-xs text-gray-600">
          {started ? "Registration closed, the bracket already started." : "This event is full."}
        </p>
      )}
    </form>
  );
}
