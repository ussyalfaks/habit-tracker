export type ValidationResult = {
  valid: boolean;
  value: string;
  error: string | null;
};

/**
 * Validate a habit name.
 *
 * Rules (per TRD §9):
 *   - trim incoming value
 *   - reject empty values         -> "Habit name is required"
 *   - reject values longer than 60 characters
 *                                 -> "Habit name must be 60 characters or fewer"
 *   - when valid, return the normalized trimmed value
 */
export function validateHabitName(name: string): ValidationResult {
  const value = typeof name === "string" ? name.trim() : "";

  if (value.length === 0) {
    return { valid: false, value, error: "Habit name is required" };
  }

  if (value.length > 60) {
    return {
      valid: false,
      value,
      error: "Habit name must be 60 characters or fewer",
    };
  }

  return { valid: true, value, error: null };
}

/**
 * Validate an email — used by auth flows. Kept simple and deterministic.
 */
export function validateEmail(email: string): ValidationResult {
  const value = typeof email === "string" ? email.trim() : "";

  if (value.length === 0) {
    return { valid: false, value, error: "Email is required" };
  }

  // Minimal but practical email shape check.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return { valid: false, value, error: "Email is invalid" };
  }

  return { valid: true, value, error: null };
}

/**
 * Validate a password — used by auth flows.
 */
export function validatePassword(password: string): ValidationResult {
  const value = typeof password === "string" ? password : "";

  if (value.length === 0) {
    return { valid: false, value, error: "Password is required" };
  }

  if (value.length < 6) {
    return {
      valid: false,
      value,
      error: "Password must be at least 6 characters",
    };
  }

  return { valid: true, value, error: null };
}
