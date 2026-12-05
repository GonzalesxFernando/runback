import { useState } from "react";
import Modal from "./Modal";

export default function ScoreModal({ match, onSave, onClose }) {
  const [s1, setS1] = useState(match.score1 ?? 0);
  const [s2, setS2] = useState(match.score2 ?? 0);
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const err = onSave(Number(s1), Number(s2));
    if (err) setError(err);
  };

  const scoreInput = (label, value, setValue) => (
    <div className="flex items-center justify-between gap-4">
      <span className="truncate font-semibold">{label}</span>
      <div className="flex items-center gap-1">
        <button type="button" className="btn-secondary btn-sm w-8" onClick={() => setValue(Math.max(0, Number(value) - 1))}>
          −
        </button>
        <input
          type="number"
          min={0}
          aria-label={`${label} score`}
          className="input w-16 text-center"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError("");
          }}
        />
        <button type="button" className="btn-secondary btn-sm w-8" onClick={() => setValue(Number(value) + 1)}>
          +
        </button>
      </div>
    </div>
  );

  return (
    <Modal title="Report score" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        {scoreInput(match.p1, s1, setS1)}
        {scoreInput(match.p2, s2, setS2)}
        {error && <p className="error-text">{error}</p>}
        {match.winner && (
          <p className="text-xs text-gray-600">
            Changing this score clears any later matches that depended on it.
          </p>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary">Save</button>
        </div>
      </form>
    </Modal>
  );
}
