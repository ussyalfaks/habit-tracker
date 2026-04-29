import { test, expect } from "@playwright/test";

const STORAGE = {
  users: "habit-tracker-users",
  session: "habit-tracker-session",
  habits: "habit-tracker-habits",
};

async function clearStorage(page: import("@playwright/test").Page) {
  // Always run on a known origin first.
  await page.goto("/login");
  await page.evaluate(() => window.localStorage.clear());
}

async function seedUser(
  page: import("@playwright/test").Page,
  user = {
    id: "u1",
    email: "alice@example.com",
    password: "secret123",
    createdAt: "2026-04-01T00:00:00.000Z",
  },
) {
  await page.goto("/login");
  await page.evaluate(
    ({ users, user }) => {
      window.localStorage.setItem(users, JSON.stringify([user]));
    },
    { users: STORAGE.users, user },
  );
}

async function seedSession(
  page: import("@playwright/test").Page,
  session = { userId: "u1", email: "alice@example.com" },
) {
  await page.goto("/login");
  await page.evaluate(
    ({ key, session }) => {
      window.localStorage.setItem(key, JSON.stringify(session));
    },
    { key: STORAGE.session, session },
  );
}

test.describe("Habit Tracker app", () => {
  test.beforeEach(async ({ page }) => {
    await clearStorage(page);
  });

  test("shows the splash screen and redirects unauthenticated users to /login", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByTestId("splash-screen")).toBeVisible();
    await page.waitForURL("**/login", { timeout: 5000 });
    expect(new URL(page.url()).pathname).toBe("/login");
  });

  test("redirects authenticated users from / to /dashboard", async ({ page }) => {
    await seedUser(page);
    await seedSession(page);

    await page.goto("/");
    await page.waitForURL("**/dashboard", { timeout: 5000 });
    await expect(page.getByTestId("dashboard-page")).toBeVisible();
  });

  test("prevents unauthenticated access to /dashboard", async ({ page }) => {
    await page.goto("/dashboard");
    await page.waitForURL("**/login", { timeout: 5000 });
    expect(new URL(page.url()).pathname).toBe("/login");
  });

  test("signs up a new user and lands on the dashboard", async ({ page }) => {
    await page.goto("/signup");

    await page.getByTestId("auth-signup-email").fill("new@example.com");
    await page.getByTestId("auth-signup-password").fill("secret123");
    await page.getByTestId("auth-signup-submit").click();

    await page.waitForURL("**/dashboard", { timeout: 5000 });
    await expect(page.getByTestId("dashboard-page")).toBeVisible();

    const session = await page.evaluate(
      (key) => window.localStorage.getItem(key),
      STORAGE.session,
    );
    expect(session).not.toBeNull();
  });

  test("logs in an existing user and loads only that user's habits", async ({
    page,
  }) => {
    // Seed two users with their own habits.
    await page.goto("/login");
    await page.evaluate(
      ({ usersKey, habitsKey }) => {
        window.localStorage.setItem(
          usersKey,
          JSON.stringify([
            {
              id: "u1",
              email: "alice@example.com",
              password: "secret123",
              createdAt: "2026-04-01T00:00:00.000Z",
            },
            {
              id: "u2",
              email: "bob@example.com",
              password: "secret123",
              createdAt: "2026-04-02T00:00:00.000Z",
            },
          ]),
        );
        window.localStorage.setItem(
          habitsKey,
          JSON.stringify([
            {
              id: "h1",
              userId: "u1",
              name: "Drink Water",
              description: "",
              frequency: "daily",
              createdAt: "2026-04-10T00:00:00.000Z",
              completions: [],
            },
            {
              id: "h2",
              userId: "u2",
              name: "Read Books",
              description: "",
              frequency: "daily",
              createdAt: "2026-04-10T00:00:00.000Z",
              completions: [],
            },
          ]),
        );
      },
      { usersKey: STORAGE.users, habitsKey: STORAGE.habits },
    );

    await page.goto("/login");
    await page.getByTestId("auth-login-email").fill("alice@example.com");
    await page.getByTestId("auth-login-password").fill("secret123");
    await page.getByTestId("auth-login-submit").click();

    await page.waitForURL("**/dashboard", { timeout: 5000 });
    await expect(page.getByTestId("habit-card-drink-water")).toBeVisible();
    await expect(page.getByTestId("habit-card-read-books")).toHaveCount(0);
  });

  test("creates a habit from the dashboard", async ({ page }) => {
    await seedUser(page);
    await seedSession(page);

    await page.goto("/dashboard");
    await expect(page.getByTestId("dashboard-page")).toBeVisible();
    await expect(page.getByTestId("empty-state")).toBeVisible();

    await page.getByTestId("create-habit-button").click();
    await page.getByTestId("habit-name-input").fill("Read Books");
    await page.getByTestId("habit-description-input").fill("30 minutes");
    await page.getByTestId("habit-save-button").click();

    await expect(page.getByTestId("habit-card-read-books")).toBeVisible();

    const habits = await page.evaluate(
      (key) => JSON.parse(window.localStorage.getItem(key) || "[]"),
      STORAGE.habits,
    );
    expect(habits).toHaveLength(1);
    expect(habits[0].userId).toBe("u1");
    expect(habits[0].name).toBe("Read Books");
  });

  test("completes a habit for today and updates the streak", async ({ page }) => {
    await seedUser(page);
    await seedSession(page);
    await page.goto("/login");
    await page.evaluate(
      ({ key }) => {
        window.localStorage.setItem(
          key,
          JSON.stringify([
            {
              id: "h1",
              userId: "u1",
              name: "Drink Water",
              description: "",
              frequency: "daily",
              createdAt: "2026-04-01T00:00:00.000Z",
              completions: [],
            },
          ]),
        );
      },
      { key: STORAGE.habits },
    );

    await page.goto("/dashboard");
    await expect(page.getByTestId("habit-streak-drink-water")).toHaveText("0");

    await page.getByTestId("habit-complete-drink-water").click();

    await expect(page.getByTestId("habit-streak-drink-water")).toHaveText("1");
  });

  test("persists session and habits after page reload", async ({ page }) => {
    await seedUser(page);
    await seedSession(page);
    await page.goto("/login");
    await page.evaluate(
      ({ key }) => {
        window.localStorage.setItem(
          key,
          JSON.stringify([
            {
              id: "h1",
              userId: "u1",
              name: "Drink Water",
              description: "",
              frequency: "daily",
              createdAt: "2026-04-01T00:00:00.000Z",
              completions: [],
            },
          ]),
        );
      },
      { key: STORAGE.habits },
    );

    await page.goto("/dashboard");
    await expect(page.getByTestId("habit-card-drink-water")).toBeVisible();

    await page.reload();
    await expect(page.getByTestId("dashboard-page")).toBeVisible();
    await expect(page.getByTestId("habit-card-drink-water")).toBeVisible();

    const session = await page.evaluate(
      (key) => window.localStorage.getItem(key),
      STORAGE.session,
    );
    expect(session).not.toBeNull();
  });

  test("logs out and redirects to /login", async ({ page }) => {
    await seedUser(page);
    await seedSession(page);

    await page.goto("/dashboard");
    await expect(page.getByTestId("dashboard-page")).toBeVisible();

    await page.getByTestId("auth-logout-button").click();

    await page.waitForURL("**/login", { timeout: 5000 });
    const session = await page.evaluate(
      (key) => window.localStorage.getItem(key),
      STORAGE.session,
    );
    expect(session).toBeNull();
  });

  test("loads the cached app shell when offline after the app has been loaded once", async ({
    page,
    context,
  }) => {
    await seedUser(page);
    await seedSession(page);

    // Warm caches by loading routes online once.
    await page.goto("/dashboard");
    await expect(page.getByTestId("dashboard-page")).toBeVisible();

    // Wait for the service worker to take control.
    await page.waitForFunction(
      async () => {
        const reg = await navigator.serviceWorker.getRegistration();
        return !!(reg && (reg.active || reg.waiting));
      },
      undefined,
      { timeout: 10000 },
    );

    // Pre-cache the splash route too.
    await page.goto("/");
    await page.waitForLoadState("networkidle").catch(() => {});

    // Go offline and reload — app shell should still render.
    await context.setOffline(true);
    try {
      await page.reload();
      // We should NOT see Chrome's "no internet" page; the app shell should render.
      const html = await page.content();
      expect(html.toLowerCase()).toContain("habit");
    } finally {
      await context.setOffline(false);
    }
  });
});
