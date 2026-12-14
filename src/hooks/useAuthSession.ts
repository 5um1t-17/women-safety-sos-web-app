"use client";

import { useEffect, useState } from "react";
import {
  AUTH_SESSION_CHANGE_EVENT,
  getAuthSessionUser,
  type AuthSessionUser,
} from "@/lib/auth-session";

export function useAuthSession() {
  const [user, setUser] = useState<AuthSessionUser | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const syncSession = () => {
      setUser(getAuthSessionUser());
      setIsReady(true);
    };

    syncSession();
    window.addEventListener("storage", syncSession);
    window.addEventListener(AUTH_SESSION_CHANGE_EVENT, syncSession);
    return () => {
      window.removeEventListener("storage", syncSession);
      window.removeEventListener(AUTH_SESSION_CHANGE_EVENT, syncSession);
    };
  }, []);

  return { user, isReady };
}
