import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <h1 className="text-xl font-bold">This page doesn't exist</h1>
      <p className="mt-1 text-gray-600">The event might have been deleted.</p>
      <Link to="/" className="btn-primary mt-6">
        Back to events
      </Link>
    </div>
  );
}
