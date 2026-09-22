/**
 * The three photographic slots in the redesign.
 *
 * No photography shipped with the handoff — it specifies each slot's size,
 * crop and treatment and leaves the images to be supplied. Rather than ship
 * <img> tags pointing at files that do not exist (a broken-image icon on the
 * homepage hero is worse than no photograph at all), each slot is declared
 * here with `src: null` and the components render the designed dark ground
 * instead.
 *
 * To add a photograph: drop the file in `public/images/`, set `src` below, and
 * write real `alt` text. The hero is decorative and keeps `alt: ''` — it sits
 * at 0.32 opacity under a gradient and carries no information — but the other
 * two are content and need describing.
 *
 * Art direction agreed with the client: equipment and gym shots, no people.
 */
export interface MediaSlot {
  /** Path under `public/`, or null until a photograph is supplied. */
  src: string | null;
  /** Empty string marks the image decorative. */
  alt: string;
  /** Rendered width/height, so the box reserves its space and nothing shifts. */
  width: number;
  height: number;
}

export const media = {
  /** Homepage hero. Full-bleed, cover, 0.32 opacity under a left-to-right gradient. */
  hero: {
    src: null,
    alt: '',
    width: 2400,
    height: 1200,
  },
  /** Homepage "who this is for". 4:3, cover. Equipment detail. */
  homeSecondary: {
    src: null,
    alt: '',
    width: 1200,
    height: 900,
  },
  /** About page band. Full-bleed, 420px tall, cover. Gym interior. */
  about: {
    src: null,
    alt: '',
    width: 2400,
    height: 840,
  },
} satisfies Record<string, MediaSlot>;
