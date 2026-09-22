import fixture from '../data/workouts.fixture.json';
import contractFixture from '../../test/fixtures/workout.example.json';

export interface Movement {
  name: string;
  detail: string | null;
}

export interface WorkoutBlock {
  name: string | null;
  prescription: string | null;
  movements: Movement[];
}

export interface Workout {
  slug: string;
  date: string;
  name: string;
  focus: string | null;
  duration_min: number | null;
  duration_max: number | null;
  blocks: WorkoutBlock[];
}

interface WorkoutPage {
  workouts: Workout[];
  next_cursor: string | null;
}

const API_BASE_URL = (process.env.PUBLIC_API_BASE_URL ?? 'https://pro.threetwone.com').replace(/\/$/, '');
const USE_FIXTURE = process.env.USE_WORKOUT_FIXTURE === 'true';
const USE_EMPTY_FIXTURE = process.env.USE_EMPTY_WORKOUT_FIXTURE === 'true';

let workoutsPromise: Promise<Workout[]> | undefined;
let todayPromise: Promise<Workout | null> | undefined;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requireString(value: unknown, path: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`Invalid workout API response: ${path} must be a non-empty string.`);
  }
  return value;
}

function nullableString(value: unknown, path: string): string | null {
  if (value === null) return null;
  return requireString(value, path);
}

function nullableInteger(value: unknown, path: string): number | null {
  if (value === null) return null;
  if (!Number.isInteger(value)) throw new Error(`Invalid workout API response: ${path} must be an integer or null.`);
  return value as number;
}

export function parseWorkout(value: unknown, index = 0): Workout {
  if (!isRecord(value)) throw new Error(`Invalid workout API response: workouts[${index}] must be an object.`);
  if (!Array.isArray(value.blocks)) throw new Error(`Invalid workout API response: workouts[${index}].blocks must be an array.`);

  return {
    slug: requireString(value.slug, `workouts[${index}].slug`),
    date: requireString(value.date, `workouts[${index}].date`),
    name: requireString(value.name, `workouts[${index}].name`),
    focus: nullableString(value.focus, `workouts[${index}].focus`),
    duration_min: nullableInteger(value.duration_min, `workouts[${index}].duration_min`),
    duration_max: nullableInteger(value.duration_max, `workouts[${index}].duration_max`),
    blocks: value.blocks.map((block, blockIndex) => {
      if (!isRecord(block) || !Array.isArray(block.movements)) {
        throw new Error(`Invalid workout API response: workouts[${index}].blocks[${blockIndex}] is malformed.`);
      }
      return {
        name: nullableString(block.name, `workouts[${index}].blocks[${blockIndex}].name`),
        prescription: nullableString(block.prescription, `workouts[${index}].blocks[${blockIndex}].prescription`),
        movements: block.movements.map((movement, movementIndex) => {
          if (!isRecord(movement)) {
            throw new Error(`Invalid workout API response: movement ${movementIndex} is malformed.`);
          }
          return {
            name: requireString(movement.name, `movement ${movementIndex}.name`),
            detail: nullableString(movement.detail, `movement ${movementIndex}.detail`),
          };
        }),
      };
    }),
  };
}

function parsePage(value: unknown): WorkoutPage {
  if (!isRecord(value) || !Array.isArray(value.workouts)) {
    throw new Error('Invalid workout API response: expected { workouts, next_cursor }.');
  }
  return {
    workouts: value.workouts.map(parseWorkout),
    next_cursor: typeof value.next_cursor === 'string' ? value.next_cursor : null,
  };
}

async function fetchWorkoutPage(cursor?: string): Promise<WorkoutPage> {
  const url = new URL(`${API_BASE_URL}/api/public/workouts`);
  url.searchParams.set('limit', '100');
  if (cursor) url.searchParams.set('cursor', cursor);

  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) {
    throw new Error(`Workout API request failed (${response.status} ${response.statusText}) at ${url}. Build aborted.`);
  }
  return parsePage(await response.json());
}

async function fetchAllWorkouts(): Promise<Workout[]> {
  if (USE_FIXTURE) {
    if (USE_EMPTY_FIXTURE) {
      console.warn('WARNING: Local fixture contains a valid empty archive; building the empty state.');
      return [];
    }
    return [
      parseWorkout(contractFixture, 0),
      ...parsePage(fixture).workouts.filter((workout) => workout.slug !== contractFixture.slug),
    ].sort((a, b) => b.date.localeCompare(a.date));
  }

  const workouts: Workout[] = [];
  const seenCursors = new Set<string>();
  let cursor: string | undefined;

  do {
    const page = await fetchWorkoutPage(cursor);
    workouts.push(...page.workouts);
    cursor = page.next_cursor ?? undefined;
    if (cursor && seenCursors.has(cursor)) throw new Error('Workout API returned a repeated cursor. Build aborted.');
    if (cursor) seenCursors.add(cursor);
  } while (cursor);

  if (workouts.length === 0) console.warn('WARNING: Workout API returned a valid empty archive; building the empty state.');
  return workouts.sort((a, b) => b.date.localeCompare(a.date));
}

export function getAllWorkouts(): Promise<Workout[]> {
  workoutsPromise ??= fetchAllWorkouts();
  return workoutsPromise;
}

export function getTodayWorkout(): Promise<Workout | null> {
  todayPromise ??= fetchTodayWorkout();
  return todayPromise;
}

/**
 * Every page's header links "Today" at the current session, so this is read
 * once per page render during a static build. Memoised like getAllWorkouts so
 * the build makes one request, not one per route.
 */
async function fetchTodayWorkout(): Promise<Workout | null> {
  if (USE_FIXTURE) return (await getAllWorkouts())[0] ?? null;
  const url = `${API_BASE_URL}/api/public/today`;
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (response.status === 204) return null;
  if (!response.ok) {
    throw new Error(`Today's workout API request failed (${response.status} ${response.statusText}) at ${url}. Build aborted.`);
  }
  return parseWorkout(await response.json(), 0);
}

export function getNewYorkDate(): string {
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'America/New_York',
  }).format(new Date());
}

export function getPublicApiBaseUrl(): string {
  return API_BASE_URL;
}

export function formatDuration(workout: Workout): string | null {
  const { duration_min: min, duration_max: max } = workout;
  if (min === null && max === null) return null;
  if (min !== null && max !== null && min !== max) return `${min}–${max} min`;
  return `${min ?? max} min`;
}

export function formatWorkoutDate(date: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}

export function formatWorkoutMonth(date: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}

export function formatSessionLabelDate(date: string): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}

/* ---- Display derivations for the September 2026 redesign ---------------
   The redesign's data shape asks for several fields the public API does not
   send — see DOC/Silverback Barbell redesign/. Three of them (tag, rirTarget,
   phase) have no source at all and are left out of the build rather than
   faked. The rest derive cleanly from the contract, and derive here so the
   pages and the client-side "today" refresh cannot drift apart. */

/** "SEP 20, 2026" — the hero card and row format. */
export function formatShortDate(date: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`)).toUpperCase();
}

/**
 * The hero card shows a short title: "RESET THE RACK", not the full
 * "RESET THE RACK — DELOAD SQUAT + HIP STRENGTH". House notation puts an em
 * dash between the name and its subtitle, so the split is reliable — but a
 * workout named without one keeps its whole name rather than being truncated
 * at some arbitrary width.
 */
export function shortTitle(name: string): string {
  return name.split('—')[0]?.trim() || name;
}

/** Block indices are rendered "01", "02" … and are positional, not stored. */
export function blockNumber(index: number): string {
  return String(index + 1).padStart(2, '0');
}

/**
 * The homepage block grid lists the first two movements and counts the rest:
 * "Back Squat, Hip Thrust +3". Returns null for an empty block so the caller
 * can omit the line entirely instead of printing a stray "+0".
 */
export function blockSummary(block: WorkoutBlock): string | null {
  const names = block.movements.map((movement) => movement.name);
  if (names.length === 0) return null;
  const shown = names.slice(0, 2).join(', ');
  const rest = names.length - 2;
  return rest > 0 ? `${shown} +${rest}` : shown;
}

/**
 * "8 BLOCKS", "60–75 MIN" — the uppercase mono meta row on the workout page.
 * Duration is omitted when the contract sends null for both bounds.
 */
export function workoutMeta(workout: Workout): string[] {
  const meta = [`${workout.blocks.length} ${workout.blocks.length === 1 ? 'BLOCK' : 'BLOCKS'}`];
  const duration = formatDuration(workout);
  if (duration) meta.push(duration.replace(' min', ' MIN'));
  return meta;
}

/**
 * Where the header's "Today" link and "START TODAY" button point. Falls back
 * to the archive on a site with nothing published, so the nav never links a
 * page that was not generated.
 */
export async function getTodayHref(): Promise<string> {
  const today = await getTodayWorkout();
  return today ? `/workouts/${today.slug}/` : '/workouts/';
}
