import type { ReactNode } from "react";
import { useAuth } from "./useAuth";
import { Navigate } from "react-router";
import { ROLE_PATHS } from "./roles";

export function ProtectedRoute({
  role,
  children,
}: {
  role: string;
  children: ReactNode;
}) {
  const profile = useAuth().profile;
  const loading = useAuth().loading;

  if (loading) {
    return <p>Loading...</p>;
  }
  if (profile === null) {
    return <Navigate to="/login" replace />;
  }
  const myPath = ROLE_PATHS[profile.role];
  if (role !== profile.role) {
    return <Navigate to={myPath} replace />;
  }

  return children;
}
