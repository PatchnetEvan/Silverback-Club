// Display-only clean-up of text that arrives from the workout API.
// The payload itself is never changed: the app owns it. Shared by the static
// build and by scripts/today.ts so both show the same words.

const KEEP_UPPER = new Set(['KB', 'DB', 'GHD', 'KOT', 'RIR', 'RPE', 'AMRAP', 'EMOM', 'RDL', 'PR', 'II', 'III', 'IV']);
const SMALL_WORDS = new Set(['a', 'an', 'and', 'as', 'at', 'for', 'from', 'in', 'of', 'on', 'or', 'the', 'to', 'vs', 'with']);

function titleCaseWord(word: string, first: boolean): string {
  if (KEEP_UPPER.has(word)) return word;
  const lower = word.toLowerCase();
  if (/^\d/.test(word)) return lower;
  if (!first && SMALL_WORDS.has(lower)) return lower;
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

/** Drops a trailing "— 2026-11-24" and sets an all-caps name in title case. Mixed-case names keep the author's capitals. */
export function displayName(name: string): string {
  const undated = name.replace(/\s*[—–-]\s*\d{4}-\d{2}-\d{2}\s*$/, '').trim() || name;
  if (/\p{Ll}/u.test(undated)) return undated;
  let first = true;
  return undated.replace(/[\p{L}\d'’]+|[—–:]/gu, (part) => {
    if (/^[—–:]$/.test(part)) { first = true; return part; }
    const cased = titleCaseWord(part, first);
    first = false;
    return cased;
  });
}

/** "1 rounds" reads as a typo. "21 rounds" is left alone. */
export function displayPrescription(prescription: string): string {
  return prescription.replace(/(^|[^\d.–-])1 (round|set)s\b/g, '$11 $2');
}

export function displayFocus(focus: string): string {
  return focus.charAt(0).toUpperCase() + focus.slice(1);
}

export function blockCount(count: number): string {
  return `${count} ${count === 1 ? 'block' : 'blocks'}`;
}

export const RIR_NOTE = 'RIR is reps in reserve: how many good reps you had left when you stopped.';

export function mentionsRir(blocks: Array<{ prescription: string | null; movements: Array<{ detail: string | null }> }>): boolean {
  return blocks.some((block) => /\bRIR\b/.test(block.prescription ?? '')
    || block.movements.some((movement) => /\bRIR\b/.test(movement.detail ?? '')));
}
