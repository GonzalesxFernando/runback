import { useState } from "react";
import { useForm } from "react-hook-form";
import { FORMATS, GAMES } from "../lib/events";

const STEPS = [
  { title: "Basics", fields: ["name", "game", "description"] },
  { title: "When & where", fields: ["date", "time", "location"] },
  { title: "Format", fields: ["format", "maxPlayers"] },
];

// Shared by Create and Edit. Split into steps so it's not one giant form.
export default function EventForm({ defaultValues, minPlayers = 2, onSubmit, submitLabel }) {
  const [step, setStep] = useState(0);
  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm({ defaultValues, mode: "onChange" });

  const next = async () => {
    const ok = await trigger(STEPS[step].fields);
    if (ok) setStep((s) => s + 1);
  };

  const notInPast = (_, values) => {
    if (!values.date || !values.time) return true;
    // if editing and the date didn't change, let it through
    if (values.date === defaultValues.date && values.time === defaultValues.time) return true;
    return new Date(`${values.date}T${values.time}`) > new Date() || "That date already passed";
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card space-y-6">
      {/* step indicator */}
      <ol className="flex gap-2">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex-1">
            <div className={`h-1 rounded-full ${i <= step ? "bg-blue-600" : "bg-gray-200"}`} />
            <p className={`mt-2 text-xs font-semibold ${i === step ? "text-gray-900" : "text-gray-500"}`}>
              {i + 1}. {s.title}
            </p>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <div className="space-y-4">
          <div>
            <label className="label" htmlFor="name">Event name</label>
            <input
              id="name"
              className="input"
              placeholder="Friday Night Fights #12"
              {...register("name", {
                required: "Give the event a name",
                maxLength: { value: 60, message: "Keep it under 60 characters" },
              })}
            />
            {errors.name && <p className="error-text">{errors.name.message}</p>}
          </div>
          <div>
            <label className="label" htmlFor="game">Game</label>
            <input
              id="game"
              className="input"
              list="game-list"
              placeholder="Street Fighter 6"
              {...register("game", { required: "Which game is it?" })}
            />
            <datalist id="game-list">
              {GAMES.map((g) => (
                <option key={g} value={g} />
              ))}
            </datalist>
            {errors.game && <p className="error-text">{errors.game.message}</p>}
          </div>
          <div>
            <label className="label" htmlFor="description">Description</label>
            <textarea
              id="description"
              rows={3}
              className="input"
              placeholder="Rules, what to bring, prizes..."
              {...register("description", { maxLength: { value: 300, message: "Max 300 characters" } })}
            />
            {errors.description && <p className="error-text">{errors.description.message}</p>}
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="date">Date</label>
              <input
                id="date"
                type="date"
                className="input"
                {...register("date", { required: "Pick a date", validate: notInPast })}
              />
              {errors.date && <p className="error-text">{errors.date.message}</p>}
            </div>
            <div>
              <label className="label" htmlFor="time">Start time</label>
              <input id="time" type="time" className="input" {...register("time", { required: "Pick a time" })} />
              {errors.time && <p className="error-text">{errors.time.message}</p>}
            </div>
          </div>
          <div>
            <label className="label" htmlFor="location">Location</label>
            <input
              id="location"
              className="input"
              placeholder="Community Center, Room B"
              {...register("location", { required: "Where is it? (can be Online)" })}
            />
            {errors.location && <p className="error-text">{errors.location.message}</p>}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="format">Format</label>
            <select id="format" className="input" {...register("format")}>
              <option value="single">{FORMATS.single}</option>
              <option value="double" disabled>{FORMATS.double} (coming soon)</option>
              <option value="roundrobin" disabled>{FORMATS.roundrobin} (coming soon)</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="maxPlayers">Max players</label>
            <input
              id="maxPlayers"
              type="number"
              className="input"
              {...register("maxPlayers", {
                valueAsNumber: true,
                required: "How many players max?",
                min: { value: minPlayers, message: `Has to be at least ${minPlayers}` },
                max: { value: 128, message: "128 max" },
              })}
            />
            {errors.maxPlayers && <p className="error-text">{errors.maxPlayers.message}</p>}
          </div>
        </div>
      )}

      <div className="flex justify-between border-t border-gray-200 pt-4">
        <button type="button" className="btn-secondary" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
          Back
        </button>
        {step < STEPS.length - 1 ? (
          // separate keys so React doesn't reuse the Next button as the submit button
          // (otherwise clicking Next on step 2 submits the form)
          <button key="next" type="button" className="btn-primary" onClick={next}>
            Next
          </button>
        ) : (
          <button key="submit" type="submit" className="btn-primary">
            {submitLabel}
          </button>
        )}
      </div>
    </form>
  );
}

// turn form values into the shape we save
export function toEventFields(values) {
  return {
    name: values.name.trim(),
    game: values.game.trim(),
    description: values.description?.trim() ?? "",
    date: new Date(`${values.date}T${values.time}`).toISOString(),
    location: values.location.trim(),
    format: values.format,
    maxPlayers: values.maxPlayers,
  };
}
