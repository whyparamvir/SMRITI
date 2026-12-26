/** Small settings that stay in this browser. In private mode or with full storage they last for the visit. */
type Key = "journal.v1" | "pages.v1" | "readings.v1" | "progress.v1" | "resolution.v1" | "lang.v1" | "teller.v1" | "from.v1" | "motion.v1" | "notes.v1";
export const store = {
  get(key: Key): string | null {
    try {
      return localStorage.getItem(`smriti.${key}`);
    } catch {
      return null;
    }
  },
  set(key: Key, value: string) {
    try {
      localStorage.setItem(`smriti.${key}`, value);
    } catch {
      // It still holds for this visit.
    }
  },
};
