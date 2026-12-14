export const AUTH_SESSION_KEY = "user";
export const AUTH_SESSION_CHANGE_EVENT = "safeher:auth-session-change";

export interface AuthSessionUser {
  id: number | string;
  fullName?: string;
  email?: string;
  phone?: string;
  createdAt?: string;
  [key: string]: unknown;
}

export function getAuthSessionUser(): AuthSessionUser | null {
  if (typeof window === "undefined") return null;

  const savedUser = window.localStorage.getItem(AUTH_SESSION_KEY);
  if (!savedUser) return null;

  try {
    const user: unknown = JSON.parse(savedUser);
    if (typeof user !== "object" || user === null || !("id" in user) || !user.id) {
      window.localStorage.removeItem(AUTH_SESSION_KEY);
      return null;
    }
    return user as AuthSessionUser;
  } catch {
    window.localStorage.removeItem(AUTH_SESSION_KEY);
    return null;
  }
}

export function saveAuthSessionUser(user: AuthSessionUser): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event(AUTH_SESSION_CHANGE_EVENT));
}

export function clearAuthSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(AUTH_SESSION_KEY);
  window.dispatchEvent(new Event(AUTH_SESSION_CHANGE_EVENT));
}
