import { STATUS_LABELS } from "../lib/events";

const styles = {
  open: "bg-green-100 text-green-800 border-green-200",
  live: "bg-red-100 text-red-700 border-red-200",
  complete: "bg-gray-100 text-gray-700 border-gray-300",
  past: "bg-gray-100 text-gray-600 border-gray-300",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}>
      {status === "live" && <span className="h-1.5 w-1.5 rounded-full bg-red-400" />}
      {STATUS_LABELS[status]}
    </span>
  );
}
