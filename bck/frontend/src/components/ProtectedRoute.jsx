import { Navigate } from "react-router-dom";
import { useAuth, dashboardPath } from "../context/AuthContext";

// the frontend "guard": not logged in -> /login, wrong role -> your own dashboard
export default function ProtectedRoute({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={dashboardPath(user)} replace />;
  return children;
}
