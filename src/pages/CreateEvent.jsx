import { Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import EventForm, { toEventFields } from "../components/EventForm";
import { useEvents, useIsOrganizer } from "../context/EventsContext";
import { newId } from "../lib/events";

export default function CreateEvent() {
  const { dispatch } = useEvents();
  const isOrganizer = useIsOrganizer();
  const navigate = useNavigate();

  if (!isOrganizer) return <Navigate to="/" replace />;

  const onSubmit = (values) => {
    const event = { id: newId(), ...toEventFields(values), players: [], seeds: [], bracket: null, history: [] };
    dispatch({ type: "CREATE_EVENT", event });
    toast.success("Event created");
    navigate(`/events/${event.id}`);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="page-title">Create an event</h1>
      <EventForm
        defaultValues={{ name: "", game: "", description: "", date: "", time: "19:00", location: "", format: "single", maxPlayers: 16 }}
        onSubmit={onSubmit}
        submitLabel="Create Event"
      />
    </div>
  );
}
