import { describe, it, expect } from "vitest";
import { getHabitSlug } from "@/lib/slug";

describe("getHabitSlug", () => {
  it("returns lowercase hyphenated slug for a basic habit name", () => {
    expect(getHabitSlug("Drink Water")).toBe("drink-water");
    expect(getHabitSlug("Read Books")).toBe("read-books");
    expect(getHabitSlug("Morning Walk")).toBe("morning-walk");
  });

  it("trims outer spaces and collapses repeated internal spaces", () => {
    expect(getHabitSlug("  Drink   Water  ")).toBe("drink-water");
    expect(getHabitSlug("\tRead\t\tBooks\n")).toBe("read-books");
  });

  it("removes non alphanumeric characters except hyphens", () => {
    expect(getHabitSlug("Drink Water!")).toBe("drink-water");
    expect(getHabitSlug("Read $Books$")).toBe("read-books");
    expect(getHabitSlug("Run @ 7am.")).toBe("run--7am");
    // Pre-existing hyphens are preserved.
    expect(getHabitSlug("Push-Ups")).toBe("push-ups");
  });
});
