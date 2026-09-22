import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import fixture from './fixtures/workout.example.json';
import fixtures from './fixtures/workout.fixtures.json';
import { formatDuration, parseWorkout, workoutMeta } from '../src/lib/workouts';

const payloadKeys = ['blocks', 'date', 'duration_max', 'duration_min', 'focus', 'name', 'slug'];

const entities: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };

// Astro escapes text nodes, so fixture values are compared against decoded HTML rather
// than hand-escaped. Anything read straight from the fixture then survives regeneration.
function decodeEntities(html: string): string {
  return html.replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => entities[entity] ?? entity);
}

describe(`workout contract ${fixture._contract_version}`, () => {
  it('has only the public payload keys after fixture metadata is removed', () => {
    const { _comment, _contract_version, ...payload } = fixture;
    expect(_comment).toContain('Track A');
    expect(_contract_version).toMatch(/^\d{4}-\d{2}-\d{2}\.\d+$/);
    expect(Object.keys(payload).sort()).toEqual(payloadKeys);
    for (const block of payload.blocks) {
      expect(Object.keys(block).sort()).toEqual(['movements', 'name', 'prescription']);
    }
  });

  it('renders the complete contract workout into static HTML', () => {
    const html = decodeEntities(readFileSync(`dist/workouts/${fixture.slug}/index.html`, 'utf8'));
    const workout = parseWorkout(fixture);

    expect(html).toContain(fixture.name);
    expect(html).toContain(fixture.focus);

    // Every block and every movement reaches the page — not just the first
    // one. A renderer that silently dropped the tail of a session would still
    // have passed the original spot-check.
    for (const block of workout.blocks) {
      if (block.name) expect(html).toContain(block.name.toUpperCase());
      if (block.prescription) expect(html).toContain(block.prescription);
      for (const movement of block.movements) {
        expect(html).toContain(movement.name);
        if (movement.detail) expect(html).toContain(movement.detail);
      }
    }

    // The mono meta row carries the block count and the duration, uppercased.
    expect(formatDuration(workout)).not.toBeNull();
    for (const item of workoutMeta(workout)) expect(html).toContain(item);
  });

  it('includes every generated workout URL in the sitemap', () => {
    const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
    expect(sitemap).toContain(`https://silverbackbarbell.com/workouts/${fixture.slug}/`);
  });

  it('accepts the nullable fields the API actually emits', () => {
    const noFocus = parseWorkout(fixtures.cases[0].workout);
    expect(noFocus.focus).toBeNull();
    expect(formatDuration(noFocus)).toBeNull();
    expect(noFocus.blocks.filter((block) => block.prescription === null).length).toBeGreaterThan(0);

    const noDetail = parseWorkout(fixtures.cases[1].workout);
    const movements = noDetail.blocks.flatMap((block) => block.movements);
    expect(movements.filter((movement) => movement.detail === null).length).toBeGreaterThan(0);
  });

  it('accepts a published workout with no blocks', () => {
    expect(parseWorkout({ ...fixture, blocks: [] }).blocks).toEqual([]);
  });

  it('rejects empty strings and malformed nullable values', () => {
    expect(() => parseWorkout({ ...fixture, focus: '' })).toThrow(/focus/);
    expect(() => parseWorkout({ ...fixture, duration_min: '60' })).toThrow(/duration_min/);
  });
});
