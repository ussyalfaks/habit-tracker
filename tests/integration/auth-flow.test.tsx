import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// Mock next/navigation BEFORE importing components that use it.
const replaceMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: replaceMock,
    push: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

import { LoginForm } from "@/components/auth/LoginForm";
import { SignupForm } from "@/components/auth/SignupForm";
import { STORAGE_KEYS } from "@/lib/storage";

beforeEach(() => {
  replaceMock.mockClear();
  window.localStorage.clear();
});

describe("auth flow", () => {
  it("submits the signup form and creates a session", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByTestId("auth-signup-email"), "alice@example.com");
    await user.type(screen.getByTestId("auth-signup-password"), "secret123");
    await user.click(screen.getByTestId("auth-signup-submit"));

    await waitFor(() => {
      const session = JSON.parse(
        window.localStorage.getItem(STORAGE_KEYS.session) || "null",
      );
      expect(session).not.toBeNull();
      expect(session.email).toBe("alice@example.com");
    });

    const users = JSON.parse(
      window.localStorage.getItem(STORAGE_KEYS.users) || "[]",
    );
    expect(users).toHaveLength(1);
    expect(users[0].email).toBe("alice@example.com");
    expect(replaceMock).toHaveBeenCalledWith("/dashboard");
  });

  it("shows an error for duplicate signup email", async () => {
    // Pre-seed an existing user.
    window.localStorage.setItem(
      STORAGE_KEYS.users,
      JSON.stringify([
        {
          id: "u1",
          email: "alice@example.com",
          password: "secret123",
          createdAt: "2026-04-01T00:00:00.000Z",
        },
      ]),
    );

    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByTestId("auth-signup-email"), "alice@example.com");
    await user.type(screen.getByTestId("auth-signup-password"), "secret123");
    await user.click(screen.getByTestId("auth-signup-submit"));

    expect(await screen.findByText("User already exists")).toBeInTheDocument();
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it("submits the login form and stores the active session", async () => {
    window.localStorage.setItem(
      STORAGE_KEYS.users,
      JSON.stringify([
        {
          id: "u1",
          email: "bob@example.com",
          password: "secret123",
          createdAt: "2026-04-01T00:00:00.000Z",
        },
      ]),
    );

    const user = userEvent.setup();
    render(<LoginForm />);

    await user.type(screen.getByTestId("auth-login-email"), "bob@example.com");
    await user.type(screen.getByTestId("auth-login-password"), "secret123");
    await user.click(screen.getByTestId("auth-login-submit"));

    await waitFor(() => {
      const session = JSON.parse(
        window.localStorage.getItem(STORAGE_KEYS.session) || "null",
      );
      expect(session).not.toBeNull();
      expect(session.email).toBe("bob@example.com");
      expect(session.userId).toBe("u1");
    });

    expect(replaceMock).toHaveBeenCalledWith("/dashboard");
  });

  it("shows an error for invalid login credentials", async () => {
    window.localStorage.setItem(
      STORAGE_KEYS.users,
      JSON.stringify([
        {
          id: "u1",
          email: "bob@example.com",
          password: "secret123",
          createdAt: "2026-04-01T00:00:00.000Z",
        },
      ]),
    );

    const user = userEvent.setup();
    render(<LoginForm />);

    await user.type(screen.getByTestId("auth-login-email"), "bob@example.com");
    await user.type(screen.getByTestId("auth-login-password"), "wrong-password");
    await user.click(screen.getByTestId("auth-login-submit"));

    expect(
      await screen.findByText("Invalid email or password"),
    ).toBeInTheDocument();
    expect(
      window.localStorage.getItem(STORAGE_KEYS.session),
    ).toBeNull();
    expect(replaceMock).not.toHaveBeenCalled();
  });
});
