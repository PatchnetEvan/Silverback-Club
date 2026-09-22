/**
 * The two authoring toggles the redesign specifies for the homepage.
 *
 * In the prototype these were editable props. There is no CMS in front of this
 * site — the workouts come from 3-2-1 Log's public API and everything else is
 * in the repository — so they live here as named constants rather than being
 * scattered as magic numbers through index.astro.
 */
export const homepage = {
  /** Show the "TODAY, BLOCK BY BLOCK" section. */
  showSessionPreview: true,
  /** Rows in "RECENT SESSIONS". The design is drawn for 3–7. */
  recentCount: 5,
} as const;
