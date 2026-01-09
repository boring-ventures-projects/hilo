import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/search")({
  component: SearchPage,
});

function SearchPage() {
  // Redirect to home page which has the search functionality
  return <Navigate to="/" />;
}
