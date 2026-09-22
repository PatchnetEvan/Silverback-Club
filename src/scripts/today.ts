/**
 * The homepage is statically built, so the session it shows is the one that
 * was current when the build ran. This re-checks /api/public/today on load and
 * patches the hero in place if a newer session has been published since.
 *
 * It patches; it does not render. The card and the block grid are built by
 * Astro components and this only rewrites their text, their links and the rows
 * inside the grid. When the page was built with nothing published at all there
 * is no card to patch — reconstructing the entire hero in TypeScript would
 * duplicate the layout in a second place and guarantee the two drift — so that
 * case degrades to a plain link to the new session instead.
 *
 * Any failure leaves the built-at-deploy state on screen, which is complete
 * and correct, just possibly a session behind.
 */

interface LiveWorkout {
  slug: string;
  date: string;
  name: string;
  focus: string | null;
  duration_min: number | null;
  duration_max: number | null;
  blocks: Array<{
    name: string | null;
    prescription: string | null;
    movements: Array<{ name: string; detail: string | null }>;
  }>;
}

const root = document.querySelector<HTMLElement>('[data-live-today]');

function isNullableString(value: unknown): value is string | null {
  return value === null || (typeof value === 'string' && value.length > 0);
}

function isNullableNumber(value: unknown): value is number | null {
  return value === null || (typeof value === 'number' && Number.isInteger(value));
}

function isWorkout(value: unknown): value is LiveWorkout {
  if (!value || typeof value !== 'object') return false;
  const workout = value as Record<string, unknown>;
  if (typeof workout.slug !== 'string' || typeof workout.date !== 'string' || typeof workout.name !== 'string'
    || !isNullableString(workout.focus) || !isNullableNumber(workout.duration_min)
    || !isNullableNumber(workout.duration_max) || !Array.isArray(workout.blocks)) return false;

  return workout.blocks.every((value) => {
    if (!value || typeof value !== 'object') return false;
    const block = value as Record<string, unknown>;
    return isNullableString(block.name) && isNullableString(block.prescription) && Array.isArray(block.movements)
      && block.movements.every((value) => {
        if (!value || typeof value !== 'object') return false;
        const movement = value as Record<string, unknown>;
        return typeof movement.name === 'string' && movement.name.length > 0 && isNullableString(movement.detail);
      });
  });
}

/* These mirror the derivations in src/lib/workouts.ts. They are duplicated
   rather than imported because that module reads the build-time fixture and
   pulls the whole archive in with it; this bundle ships to every visitor. */

function duration(workout: LiveWorkout): string | null {
  const { duration_min: min, duration_max: max } = workout;
  if (min === null && max === null) return null;
  if (min !== null && max !== null && min !== max) return `${min}–${max} min`;
  return `${min ?? max} min`;
}

function shortDate(date: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${date}T00:00:00Z`))
    .toUpperCase();
}

function shortTitle(name: string): string {
  return name.split('—')[0]?.trim() || name;
}

function blockSummary(block: LiveWorkout['blocks'][number]): string | null {
  const names = block.movements.map((movement) => movement.name);
  if (names.length === 0) return null;
  const rest = names.length - 2;
  return rest > 0 ? `${names.slice(0, 2).join(', ')} +${rest}` : names.slice(0, 2).join(', ');
}

function isTodayInNewYork(date: string): boolean {
  const today = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'America/New_York',
  }).format(new Date());
  return date === today;
}

function el<K extends keyof HTMLElementTagNameMap>(name: K, className?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(name);
  if (className) node.className = className;
  return node;
}

function setText(selector: string, text: string, scope: ParentNode = document): void {
  const node = scope.querySelector<HTMLElement>(selector);
  if (node) node.textContent = text;
}

function updateCard(card: HTMLAnchorElement, workout: LiveWorkout, isToday: boolean): void {
  const href = `/workouts/${workout.slug}/`;
  card.href = href;
  card.dataset.sessionSlug = workout.slug;

  setText('[data-session-kicker]', isToday ? "TODAY'S SESSION" : 'LATEST SESSION', card);
  setText('[data-session-date]', shortDate(workout.date), card);
  setText('[data-session-title]', shortTitle(workout.name), card);

  const stats = card.querySelector<HTMLElement>('[data-session-stats]');

  // The summary element only exists when the built session had a focus. Add or
  // remove it as the new session requires.
  let summary = card.querySelector<HTMLElement>('[data-session-summary]');
  if (workout.focus) {
    if (!summary) {
      summary = el('p', 'card__summary');
      summary.dataset.sessionSummary = '';
      stats?.before(summary);
    }
    summary.textContent = workout.focus;
  } else {
    summary?.remove();
  }

  if (stats) {
    const durationText = duration(workout);
    const entries = [
      { value: String(workout.blocks.length), label: workout.blocks.length === 1 ? 'BLOCK' : 'BLOCKS' },
      ...(durationText ? [{ value: durationText.replace(' min', ''), label: 'MINUTES' }] : []),
    ];
    stats.style.gridTemplateColumns = `repeat(${entries.length}, minmax(0, 1fr))`;
    stats.replaceChildren(...entries.map((entry) => {
      const cell = el('div', 'card__stat');
      const value = el('div', 'card__stat-value');
      value.textContent = entry.value;
      const label = el('div', 'card__stat-label');
      label.textContent = entry.label;
      cell.append(value, label);
      return cell;
    }));
  }
}

function updateBlockGrid(workout: LiveWorkout): void {
  const grid = document.querySelector<HTMLElement>('[data-block-grid]');
  if (!grid) return;
  const href = `/workouts/${workout.slug}/`;
  grid.dataset.blockHref = href;

  grid.replaceChildren(...workout.blocks.map((block, index) => {
    const cell = el('a', 'blocks__cell');
    cell.href = href;

    const num = el('div', 'blocks__num');
    num.textContent = String(index + 1).padStart(2, '0');
    cell.append(num);

    if (block.name) {
      const name = el('div', 'blocks__name');
      name.textContent = block.name.toUpperCase();
      cell.append(name);
    }
    if (block.prescription) {
      const scheme = el('div', 'blocks__scheme');
      scheme.textContent = block.prescription;
      cell.append(scheme);
    }
    const summary = blockSummary(block);
    if (summary) {
      const node = el('div', 'blocks__summary');
      node.textContent = summary;
      cell.append(node);
    }
    return cell;
  }));
}

function render(workout: LiveWorkout): void {
  if (!root) return;
  const card = root.querySelector<HTMLAnchorElement>('[data-session-card]');
  const href = `/workouts/${workout.slug}/`;

  // Nothing was published when this page was built, so there is no card to
  // patch. Offer the session as a link rather than rebuilding the hero.
  if (!card) {
    const empty = root.querySelector<HTMLElement>('.hero__empty');
    if (!empty) return;
    const link = el('a');
    link.href = href;
    link.textContent = 'Open the session →';
    empty.replaceChildren('A new session has just been published. ', link);
    return;
  }

  if (card.dataset.sessionSlug === workout.slug) return;

  const isToday = isTodayInNewYork(workout.date);
  updateCard(card, workout, isToday);
  updateBlockGrid(workout);

  // Every other control that points at the session: the hero's primary button
  // and the "Full session →" link.
  document.querySelectorAll<HTMLAnchorElement>('[data-session-href]').forEach((node) => {
    node.href = href;
    const label = isToday ? node.dataset.labelToday : node.dataset.labelFallback;
    const slot = node.querySelector<HTMLElement>('[data-session-label]');
    if (label && slot) slot.textContent = label;
  });

  const heading = document.querySelector<HTMLElement>('[data-session-heading]');
  if (heading) {
    const label = isToday ? heading.dataset.labelToday : heading.dataset.labelFallback;
    if (label) heading.textContent = label;
  }
}

if (root?.dataset.apiUrl) {
  fetch(root.dataset.apiUrl, { headers: { Accept: 'application/json' } })
    .then((response) => (response.status === 204 ? null : response.ok ? response.json() : null))
    .then((workout: unknown) => {
      if (isWorkout(workout)) render(workout);
    })
    .catch(() => {
      /* The complete build-time state stays visible. */
    });
}
