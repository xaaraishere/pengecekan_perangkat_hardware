// contexts/RoleContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import {
  expireSession,
  getStoredToken,
  getTokenExpiry,
  isTokenExpired,
} from "@/lib/authSession";

const RoleContext = createContext();

export const RoleProvider = ({ children }) => {
  const [role, setRole] = useState(() => localStorage.getItem("role") || null);

  useEffect(() => {
    if (role) localStorage.setItem("role", role);
    else localStorage.removeItem("role");
  }, [role]);

  useEffect(() => {
    const onExpired = () => setRole(null);
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  useEffect(() => {
    if (!role) return undefined;
    const token = getStoredToken();
    if (!token || isTokenExpired(token)) {
      expireSession();
      return undefined;
    }

    const expMs = getTokenExpiry(token);
    if (expMs === null) return undefined;

    let timerId;
    const checkExpiry = () => {
      const current = getStoredToken();
      if (!current || isTokenExpired(current)) expireSession();
    };

    const schedule = () => {
      const remaining = expMs - Date.now();
      if (remaining <= 0) {
        checkExpiry();
        return;
      }
      timerId = setTimeout(() => {
        if (expMs - Date.now() <= 0) checkExpiry();
        else schedule();
      }, Math.min(remaining, 2147483647));
    };
    schedule();

    const onVisibility = () => {
      if (document.visibilityState === "visible") checkExpiry();
    };
    window.addEventListener("focus", checkExpiry);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      clearTimeout(timerId);
      window.removeEventListener("focus", checkExpiry);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [role]);

  return (
    <RoleContext.Provider value={{ role, setRole }}>
      {children}
    </RoleContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useRole = () => useContext(RoleContext);
