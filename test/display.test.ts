import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { blockCount, displayFocus, displayName, displayPrescription, mentionsRir } from '../src/lib/display';

describe('display clean-up', () => {
  it.each([
    ["SARAH'S DAY — DEADLIFT + CHEST + INCLINE ROWS", "Sarah's Day — Deadlift + Chest + Incline Rows"],
    ['PUSH THE FLOOR — 5X5 BACK SQUAT + SLED', 'Push the Floor — 5x5 Back Squat + Sled'],
    ['SLED OUT — 50M PUSH/PULL + KB POWER', 'Sled Out — 50m Push/Pull + KB Power'],
    ['CORE & CANNONS — GHD ABS + SHOULDERS', 'Core & Cannons — GHD Abs + Shoulders'],
    ['PULL & CURL — BACK + BICEPS + PULL-UP PRACTICE', 'Pull & Curl — Back + Biceps + Pull-Up Practice'],
    ['HAMSTRINGS ON HOLD', 'Hamstrings on Hold'],
    ['Press Your Luck — 2026-11-24', 'Press Your Luck'],
    ['Black Friday: Silverback vs. the Pack — 2026-11-27', 'Black Friday: Silverback vs. the Pack'],
    ['SilverBack — The Iron Press', 'SilverBack — The Iron Press'],
    ['2026-11-24', '2026-11-24'],
  ])('%s', (raw, shown) => expect(displayName(raw)).toBe(shown));

  it('fixes only a count of exactly one', () => {
    expect(displayPrescription('1 rounds')).toBe('1 round');
    expect(displayPrescription('1 rounds · Rest 10s')).toBe('1 round · Rest 10s');
    for (const same of ['21 rounds', '2 rounds', '0–1 rounds', '1 round', '10 sets · Rest 60–120s']) expect(displayPrescription(same)).toBe(same);
  });

  it('handles focus, block counts and RIR', () => {
    expect(displayFocus('conditioning and core.')).toBe('Conditioning and core.');
    expect(blockCount(1)).toBe('1 block');
    expect(mentionsRir([{ prescription: null, movements: [{ detail: '10/side · 3 RIR' }] }])).toBe(true);
    expect(mentionsRir([{ prescription: '2 rounds', movements: [{ detail: null }] }])).toBe(false);
  });
});

describe('built pages', () => {
  const pages = readdirSync('dist', { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.html'));
  it('use the current app name and carry a share preview', () => {
    expect(existsSync('dist/share.png')).toBe(true);
    for (const page of pages) {
      const html = readFileSync(`dist/${page}`, 'utf8');
      expect(html, page).not.toContain('3-2-1 Log');
      expect(html, page).toContain('href="https://threetwone.com/"');
      expect(html, page).toContain('property="og:image" content="https://silverbackbarbell.com/share.png"');
    }
  });
});
