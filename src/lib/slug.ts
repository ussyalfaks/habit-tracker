/**
 * Convert a habit name into a stable, URL-safe slug.
 *
 * Rules (per TRD §9):
 *   - convert to lowercase
 *   - trim leading and trailing spaces
 *   - replace one or more spaces with a single hyphen
 *   - remove non-alphanumeric characters except hyphens
 *
 * Examples:
 *   "Drink Water" -> "drink-water"
 *   "Read Books"  -> "read-books"
 */
export function getHabitSlug(name: string): string {
  if (typeof name !== "string") {
    return "";
  }

  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}
