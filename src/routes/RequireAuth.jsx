import { Navigate } from "react-router-dom";
import { useRole } from "../contexts/RoleContext";
import { getStoredToken, isTokenExpired } from "@/lib/authSession";

export default function RequireAuth({ children, allowRoles }) {
  const { role } = useRole();
  const token = getStoredToken();
  const hasValidToken = Boolean(token) && !isTokenExpired(token);

  // Anggap login jika role tersedia
  const isAuthed =
    (role === "admin" || role === "asisten") && hasValidToken;

  // Belum login -> ke login
  if (!isAuthed) return <Navigate to="/login" replace />;

  // Kalau dibatasi role -> cek role
  if (allowRoles && !allowRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
