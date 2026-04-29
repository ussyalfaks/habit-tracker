import type { Session, User } from "@/types/auth";
import {
  clearSession,
  getSession,
  getUsers,
  setSession,
  setUsers,
} from "./storage";

export type AuthResult =
  | { ok: true; session: Session }
  | { ok: false; error: string };

function generateUserId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof (crypto as Crypto).randomUUID === "function"
  ) {
    return (crypto as Crypto).randomUUID();
  }
  return `user-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeEmail(email: string): string {
  return (email ?? "").trim().toLowerCase();
}

/**
 * Sign up a new user. Per TRD §11:
 *   - email and password are required
 *   - duplicate email signup must be rejected with "User already exists"
 *   - on success, a session is created in localStorage
 */
export function signup(emailRaw: string, password: string): AuthResult {
  const email = normalizeEmail(emailRaw);

  if (!email || !password) {
    return { ok: false, error: "Email and password are required" };
  }

  const users = getUsers();
  const exists = users.some((u) => u.email === email);
  if (exists) {
    return { ok: false, error: "User already exists" };
  }

  const newUser: User = {
    id: generateUserId(),
    email,
    password,
    createdAt: new Date().toISOString(),
  };

  setUsers([...users, newUser]);

  const session: Session = { userId: newUser.id, email: newUser.email };
  setSession(session);

  return { ok: true, session };
}

/**
 * Log in. Per TRD §11:
 *   - only an existing user with a matching password may log in
 *   - on failure: "Invalid email or password"
 */
export function login(emailRaw: string, password: string): AuthResult {
  const email = normalizeEmail(emailRaw);

  if (!email || !password) {
    return { ok: false, error: "Invalid email or password" };
  }

  const users = getUsers();
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) {
    return { ok: false, error: "Invalid email or password" };
  }

  const session: Session = { userId: user.id, email: user.email };
  setSession(session);

  return { ok: true, session };
}

/**
 * Log out the current user.
 */
export function logout(): void {
  clearSession();
}

/**
 * Read the current session (or null if none).
 */
export function currentSession(): Session | null {
  return getSession();
}
