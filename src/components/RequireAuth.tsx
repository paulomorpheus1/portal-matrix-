import { Navigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import type { ReactNode } from "react";

export function RequireAuth({ role, children }: { role?: "admin" | "client"; children: ReactNode }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={user.role === "admin" ? "/admin" : `/cliente/${user.clientSlug}`} replace />;
  return <>{children}</>;
}
