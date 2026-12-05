import { useState } from "react";
import { Outlet } from "react-router-dom";
import toast from "react-hot-toast";
import Navbar from "./Navbar";
import Modal from "./Modal";
import { useEvents } from "../context/EventsContext";

export default function Layout() {
  const { dispatch } = useEvents();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>
      <footer className="border-t border-gray-200 py-6 text-center text-xs text-gray-500">
        <button className="underline hover:text-gray-700" onClick={() => setConfirmReset(true)}>
          Reset demo data
        </button>
      </footer>

      {confirmReset && (
        <Modal title="Reset demo data?" onClose={() => setConfirmReset(false)}>
          <p className="text-sm text-gray-600">
            This deletes every event you made and brings back the sample events.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <button className="btn-secondary" onClick={() => setConfirmReset(false)}>
              Cancel
            </button>
            <button
              className="btn-danger"
              onClick={() => {
                dispatch({ type: "RESET_DEMO" });
                setConfirmReset(false);
                toast.success("Demo data reset");
              }}
            >
              Reset
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
