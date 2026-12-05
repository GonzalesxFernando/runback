import { Navigate, useNavigate, useParams } from "react-router-dom";
import { format } from "date-fns";
import toast from "react-hot-toast";
import EventForm, { toEventFields } from "../components/EventForm";
import { useEvent, useEvents, useIsOrganizer } from "../context/EventsContext";
import NotFound from "./NotFound";

export default function EditEvent() {
  const { eventId } = useParams();
  const event = useEvent(eventId);
  const { dispatch } = useEvents();
  const isOrganizer = useIsOrganizer();
  const navigate = useNavigate();

  if (!event) return <NotFound />;
  if (!isOrganizer) return <Navigate to={`/events/${eventId}`} replace />;

  const d = new Date(event.date);
  const defaults = {
    name: event.name,
    game: event.game,
    description: event.description,
    date: format(d, "yyyy-MM-dd"),
    time: format(d, "HH:mm"),
    location: event.location,
    format: event.format,
    maxPlayers: event.maxPlayers,
  };

  const onSubmit = (values) => {
    dispatch({ type: "UPDATE_EVENT", id: eventId, changes: toEventFields(values) });
    toast.success("Event updated");
    navigate(`/events/${eventId}`);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="page-title">Edit event</h1>
      <EventForm
        defaultValues={defaults}
        minPlayers={Math.max(2, event.players.length)}
        onSubmit={onSubmit}
        submitLabel="Save Changes"
      />
    </div>
  );
}
