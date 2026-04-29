import { describe, it, expect } from "vitest";
import { createHabit, editHabit } from "@/lib/habits";

describe("createHabit", () => {
  it("creates a habit with the correct shape and defaults", () => {
    const h = createHabit({ userId: "u1", name: "Run", description: "Morning run" });
    expect(h.userId).toBe("u1");
    expect(h.name).toBe("Run");
    expect(h.description).toBe("Morning run");
    expect(h.frequency).toBe("daily");
    expect(h.completions).toEqual([]);
    expect(h.id).toBeTruthy();
    expect(h.createdAt).toBeTruthy();
  });

  it("defaults description to empty string when omitted", () => {
    const h = createHabit({ userId: "u1", name: "Run" });
    expect(h.description).toBe("");
  });
});

describe("editHabit", () => {
  it("updates name and description while preserving all other fields", () => {
    const original = {
      id: "h1",
      userId: "u1",
      name: "Run",
      description: "Old description",
      frequency: "daily" as const,
      createdAt: "2026-04-01T00:00:00.000Z",
      completions: ["2026-04-20"],
    };
    const updated = editHabit(original, { name: "Sprint", description: "New desc" });
    expect(updated.name).toBe("Sprint");
    expect(updated.description).toBe("New desc");
    expect(updated.id).toBe(original.id);
    expect(updated.userId).toBe(original.userId);
    expect(updated.createdAt).toBe(original.createdAt);
    expect(updated.completions).toEqual(original.completions);
    expect(updated.frequency).toBe("daily");
  });
});
