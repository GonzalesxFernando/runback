import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import CreateEvent from "./pages/CreateEvent";
import EditEvent from "./pages/EditEvent";
import EventPage from "./pages/EventPage";
import BracketPage from "./pages/BracketPage";
import ResultsPage from "./pages/ResultsPage";
import PlayerProfile from "./pages/PlayerProfile";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/events/new" element={<CreateEvent />} />
          <Route path="/events/:eventId" element={<EventPage />} />
          <Route path="/events/:eventId/edit" element={<EditEvent />} />
          <Route path="/events/:eventId/bracket" element={<BracketPage />} />
          <Route path="/events/:eventId/results" element={<ResultsPage />} />
          <Route path="/players/:tag" element={<PlayerProfile />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      <Toaster position="bottom-center" />
    </>
  );
}
