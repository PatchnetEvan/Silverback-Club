# SilverBack Barbell Club

Astro static site deployed through Cloudflare Workers static assets, with a Worker route for D1-backed email signup.

Read [`DOC/02-HANDOFF-silverback-site.md`](DOC/02-HANDOFF-silverback-site.md) before changing Track B scope or behavior. The canonical cross-repository documentation lives in the sibling checkout at `../threetwone-pro/docs/silverback/`.

The canonical cross-repository API fixture is `test/fixtures/workout.example.json`. Track A owns that file; this repository consumes it unchanged and tests against its contract version. Amendment 05 asked for a generated fixture set; Track A published it at `2026-09-09.5`, and both files are in place — `workout.example.json` for the happy path and `workout.fixtures.json` for the edge cases it asked to be covered: a null `focus`, null block `prescription`s, null movement `detail`, and two workouts sharing one date.

## Redesign (September 2026)

The site implements the four-screen redesign in
[`DOC/Silverback Barbell redesign/`](DOC/Silverback%20Barbell%20redesign/). Colors,
type and spacing are literal from that handoff; the prototype's `<image-slot>`
component and its `data-r` responsive attributes are prototype mechanisms and
were not ported.

Deviations from the handoff, all deliberate:

- **Routes.** The handoff names the detail route `/workout/[slug]`. This site
  keeps `/workouts/[slug]/` — it is what the WordPress redirect inventory in
  `DOC/08-WORDPRESS-URL-INVENTORY.md` already points at.
- **Three fields are missing, not faked.** The redesign's data shape wants
  `tag`, `rirTarget` and `phase`. The public API sends none of them and its
  acceptance test asserts the key list exactly
  (`DOC/01-HANDOFF-321-public-api.md` §5). So the archive's filter chip row is
  not built, and the RIR stat and phase label are absent. See below.
- **Signup form.** The redesign has no form on any of its four screens. The
  form still exists at `/updates/`, linked from the footer, because deleting it
  would strand the Worker, D1 table, Turnstile config and mail provider behind
  it.
- **Single theme.** The light/dark toggle is gone. The handoff's palette is
  dark-only and states that contrast carries the meaning colour usually would;
  there is no light counterpart specified.
- **Forward navigation.** The workout page's designed footer has one secondary
  button, "Previous session". A "Next session" button is kept beside it so a
  reader walking backwards through the archive can come back.
- **Photography.** None was supplied. The three slots are declared in
  `src/lib/media.ts` with `src: null` and render as the designed dark grounds;
  set `src` and real `alt` text when photos arrive. Art direction agreed with
  the client is equipment and gym shots, no people.
- **Fonts** are self-hosted in `public/fonts/` — see the header comment in
  `src/styles/fonts.css` before regenerating them.

### Blocked on Track A

These three fields would need to be added to the public workout payload before
the corresponding design elements can be built. None can be derived honestly
from what the API sends today:

| Field | Type | Drives |
|---|---|---|
| `tag` | `'LOWER' \| 'PUSH' \| 'PULL' \| 'CONDITIONING' \| 'MOBILITY'` | The archive filter chips, and a tag column in each archive row |
| `rir_target` | integer, nullable | The third stat on the homepage session card, and the meta row on the workout page |
| `phase` | string, nullable | The phase label beside the date on the workout page ("DELOAD WEEK") |

Inferring `tag` from workout or movement names was considered and rejected: it
would put the training taxonomy in the website rather than in 3-2-1 Log, and
mislabel sessions silently. This is the same reasoning Track A applied when it
dropped the block-level `notes` field.

## Local development

Track A's public API must be available for a normal build. While that dependency is unfinished, the checked-in fixture can be enabled explicitly:

```sh
npm install
USE_WORKOUT_FIXTURE=true npm run dev
npm run build:fixture
```

Copy `.dev.vars.example` to `.dev.vars` and provide local values before testing the Worker with `npm run preview`. The fixture flag is deliberately opt-in; `npm run build` fails if the public workout API is unreachable, unauthorized, or malformed. A valid empty archive builds an honest empty state and logs a warning.

## Cloudflare setup

Create the D1 database and replace the generated database identifier in `wrangler.jsonc` if automatic provisioning is not used. Apply migrations through Wrangler's migration command. Store `TURNSTILE_SECRET` and `RESEND_API_KEY` with `wrangler secret put`; never add them to the configuration or repository.

`PUBLIC_TURNSTILE_SITE_KEY` is a non-secret build variable. Production Turnstile hostnames are `silverbackbarbell.com` and `www.silverbackbarbell.com`; add the exact preview hostname when it exists. The Worker checks the returned Turnstile action (`subscribe`) and exact hostname before writing to D1.

The notification sender domain must be verified with the selected email provider before end-to-end signup acceptance testing.

## Remaining cutover work

- Export and import the WordPress form entries before WordPress is switched off.
- Re-run the WordPress URL inventory immediately before cutover and replace broad workout redirects with exact matches when equivalent public workouts exist.
- Create Cloudflare resources, set secrets, deploy a preview, and collect the evidence listed in the Track B handoff.
- Keep DreamHost untouched for one week after DNS cutover.
- Supply the three photographs the redesign specifies and wire them up in
  `src/lib/media.ts`. Until then those slots render as plain dark panels, which is
  a deliberate holding state rather than a finished one. Art direction agreed with
  the client is equipment and gym shots, no people; the About and "who this is
  for" images need real `alt` text, the hero stays `alt=""`.
