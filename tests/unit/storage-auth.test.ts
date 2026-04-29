import { describe, it, expect, beforeEach } from "vitest";
import {
  getUsers, setUsers, getSession, setSession, clearSession,
  getHabits, setHabits, getHabitsForUser, STORAGE_KEYS,
} from "@/lib/storage";
import { signup, login, logout, currentSession } from "@/lib/auth";

beforeEach(() => {
  window.localStorage.clear();
});

describe("storage", () => {
  it("reads and writes users", () => {
    expect(getUsers()).toEqual([]);
    const user = { id: "u1", email: "a@example.com", password: "pw", createdAt: "2026-01-01T00:00:00.000Z" };
    setUsers([user]);
    expect(getUsers()).toEqual([user]);
  });

  it("reads and writes sessions", () => {
    expect(getSession()).toBeNull();
    const sess = { userId: "u1", email: "a@example.com" };
    setSession(sess);
    expect(getSession()).toEqual(sess);
    clearSession();
    expect(getSession()).toBeNull();
  });

  it("reads and writes habits and filters by userId", () => {
    expect(getHabits()).toEqual([]);
    const h1 = { id: "h1", userId: "u1", name: "Run", description: "", frequency: "daily" as const, createdAt: "2026-01-01T00:00:00.000Z", completions: [] };
    const h2 = { id: "h2", userId: "u2", name: "Read", description: "", frequency: "daily" as const, createdAt: "2026-01-01T00:00:00.000Z", completions: [] };
    setHabits([h1, h2]);
    expect(getHabits()).toHaveLength(2);
    expect(getHabitsForUser("u1")).toEqual([h1]);
    expect(getHabitsForUser("u2")).toEqual([h2]);
  });
});

describe("auth helpers", () => {
  it("signup creates user and session, login retrieves session", () => {
    const r = signup("bob@example.com", "pass123");
    expect(r.ok).toBe(true);
    expect(currentSession()?.email).toBe("bob@example.com");

    logout();
    expect(currentSession()).toBeNull();

    const r2 = login("bob@example.com", "pass123");
    expect(r2.ok).toBe(true);
    expect(currentSession()?.email).toBe("bob@example.com");
  });

  it("signup rejects missing credentials", () => {
    const r = signup("", "");
    expect(r.ok).toBe(false);
  });

  it("login rejects wrong password", () => {
    signup("carol@example.com", "correct");
    const r = login("carol@example.com", "wrong");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("Invalid email or password");
  });
});
