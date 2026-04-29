import { describe, it, expect } from "vitest";
import { validateEmail, validatePassword } from "@/lib/validators";

describe("validateEmail", () => {
  it("returns error when email is empty", () => {
    const r = validateEmail("");
    expect(r.valid).toBe(false);
    expect(r.error).toBe("Email is required");
  });

  it("returns error for malformed email", () => {
    const r = validateEmail("not-an-email");
    expect(r.valid).toBe(false);
    expect(r.error).toBe("Email is invalid");
  });

  it("returns valid for a well-formed email", () => {
    const r = validateEmail("alice@example.com");
    expect(r.valid).toBe(true);
    expect(r.value).toBe("alice@example.com");
    expect(r.error).toBeNull();
  });
});

describe("validatePassword", () => {
  it("returns error when password is empty", () => {
    const r = validatePassword("");
    expect(r.valid).toBe(false);
    expect(r.error).toBe("Password is required");
  });

  it("returns error when password is too short", () => {
    const r = validatePassword("abc");
    expect(r.valid).toBe(false);
    expect(r.error).toBe("Password must be at least 6 characters");
  });

  it("returns valid for an acceptable password", () => {
    const r = validatePassword("secret123");
    expect(r.valid).toBe(true);
    expect(r.error).toBeNull();
  });
});
