# Magics deck and binder viewer

A static, read-only Astro + Svelte viewer for the decklists and Spider-Man binder in this repository.
The viewer uses a static build with local filtering and opening-hand draws.

## Spider-Man binder

The home page includes a separate collection link below the eight deck tiles, and the
header has Decks / Binder navigation. `/collections/spider-man/` opens the proposed
four-pocket display of the completed character collection, using the original
slot order: **79/79 SPM and 14/14 SPE**, all 93 identities. The user confirmed
completion on 2026-12-10. The 2026-11-17 video remains the source of the slot order.
The earlier scene arrangement is selectable under Optional panoramas. Artwork variants,
scene-only pieces and gallery printings are outside the completed character checklist.

`../collections/spider-man/inventory.json` records current ownership and the original
video-verified slot order, with the new confirmation recorded separately. Character
progress and missing-card downloads are derived only from it.
Update an acquired card's status to `owned` and placeholder to `null` in that file;
never remove its identity or mark an order as delivered. Its original Vulture page has three empty pockets.

The optional `../collections/spider-man/scene-layout.json` projects the same collection into 26 full page
sides: MAR gallery on page 1, the ordered six-card scene across facing pages 2-3,
with Kraven's Last Hunt and Peter Parker's Camera filling its two remaining pockets.
The nine-card scene runs in artwork order through consecutive pockets on pages 4-6;
regular Multiversal Passage fills page 6's top right pocket, then the 82 remaining
characters start with Peter at bottom left on the same page. Eleven characters and Multiversal Passage 0206 move into
the scenes, so they are not repeated in the following sections. The three new scene-only
cards plus the existing Passage are outside character counts. There are 104 displayed
entries, with a card or optional display placeholder assigned to every pocket. The
original November plan is documented in `../collections/spider-man/scene-layout.md`.

Scene artwork numbers are retained for reference. Miles, Gwen and Spider-Punk use
their owned character copies; `useOwnedPrinting` selects the inventory printing metadata.
The four Scene Box character identities are also owned. Web-Warriors and the two
nonlegendary Scene Box pieces retain their historical availability records outside the
character target. Scene Miles/Gwen use face 1, including on first opening the artwork
reader. The user is no longer pursuing panorama variants. The optional layout has no
new physical verification claim. Page 1 is a right-hand page, so facing pairs start at 2-3.

Filters cover names, display ownership, SPM/SPE characters, scenes and the gallery. Nonmatching cards
are dimmed in their original pockets, and page numbers stay physical. Card inspection
reuses the existing artwork reader, including double faces. The character layout is
server-rendered, with the optional scene plan selectable after hydration.

`data/binder-cards.json` is a separate checked-in artwork/rules cache. Exact observed
printing numbers are used where legible; otherwise the page explicitly calls artwork a
reference and does not claim a verified foil finish. It was imported from the already
downloaded public bulk catalogue locally, without sending private inventory identifiers
to a card API or refreshing the deck cache. Rebuild this cache only when printings change:

```sh
pnpm import:binder-cards /absolute/path/to/public-catalogue.json
```

The input is a local JSON array of public Scryfall card records. Every selected printing
must resolve exactly; missing or mismatched identities stop the import. Normal builds
and website browsing never fetch card metadata. Only artwork images are external.
Missing character lists are `/exports/spider-man-spm.txt` and `/exports/spider-man-spe.txt`;
they retain double-faced names and use four-digit collector numbers for proxy selection.
Both character lists are empty for the completed collection. The optional
`/exports/spider-man-scenes.txt` retains just the unconfirmed Web-Warriors display piece
for the earlier artwork plan. It is outside the character checklist.

## Home shelf

Eight separate commander-art tiles form a two-column shelf on desktop: Paper Lathril,
Paper Sacrifice, Cosmic Spider-Man, Norman Osborn Villains, Angels, Arena Simulator, Elves and Arena Sacrifice. Each is a direct link
to its default version, with its own format, status and chosen cover printing.
Narrow screens use a single column. The home page defaults to the five **Paper**
decks, with Angels last. The **All / Paper / Arena** buttons filter the shelf
without a page reload. They save the choice in the URL as `?filter=all`,
`?filter=paper`, or `?filter=arena`. Reloading or opening a shared URL keeps its
explicit selection. Back and Forward restore the previous filter. Keyboard
users can Tab to each button and activate it with Enter or Space. Without
JavaScript, all eight deck links remain available.
There is no combined Lathril tile, hover comparison or format chooser; both Lathril
destinations remain equally visible. Arena is still a test target, not a verified
client export. Older versions remain inside the individual deck pages.

Angels is the exact supplied Calling All Angels list, with Giada, Font of Hope
as commander, saved as snapshot `0.1.0` at `/decks/angels/0.1.0/`. Its 100 cards,
original names and quantities are preserved in the text export. It uses reference
artwork and the status Saved list, without a physical-printing ownership claim.

## Card layouts

- **Mana stacks** (default): overlapping columns by mana value, with lands last. X contributes zero
  to mana value, not zero to the entire spell cost. Hover or keyboard focus raises a full
  card; tap/click opens the reader. Nonland cards with no mana cost get a separate trailing
  column, before lands; spells costing `{0}` or only `{X}` stay in the zero-mana column.
  Every unique utility land and the grouped basics are included. Overflowing columns
  show “Scroll sideways to see more cards” on desktop or “Swipe to see more cards” on
  mobile, with previous/next buttons advancing one column. A partial next column cues
  scrolling; arrows disable at the edges and the navigation hides when all columns fit.
  Native scrolling/swiping remains available. Keyboard users can Tab to the arrows and
  activate them with Enter/Space; reduced motion uses immediate rather than smooth movement.
- **Card browser**: a full-screen, artwork-only reader, starting with the commander.
  Scroll the wheel, swipe vertically, use the next/previous buttons, or press arrow keys.
  Home/End go to the first/last card; Escape closes and restores focus. Double-faced
  cards have a Flip button; the bottom source link opens the displayed printing.
- **Grid**: the original full-card gallery, third in the layout selector.
- **List**: compact text rows with quantity, card name and mana cost. Uses the same
  search/filter/sort and grouped basics; click or keyboard-activate a row to inspect
  it in the card reader. No thumbnails or duplicated rules text.

The chosen layout is saved on the visitor's device, not in the repo or a server.
The preference key is now `magics-card-view-v2`: old choices start on stacks once,
then any new explicit choice persists. Missing/unsupported values use stacks.
The reader follows the current search/filter/order and shows grouped basics once.
Rules remain available to screen readers, without duplicating printed text visually.

### Draw Hand

**Draw Hand** opens a seven-card sample from the selected version's main deck. Each
draw respects the listed quantities and samples without replacement. For a short
deck it shows all available cards. The hand is independent of the displayed card
filters. **Draw again** takes a fresh sample, and Escape closes the dialog and
returns focus to Draw Hand.

### Image warm-up

After the initial page load, idle time warms the commander and the first few large images.
Hover/focus prioritizes the intended card. Browsing warms both active faces, one previous
card and three ahead. Requests are deduplicated with at most two speculative loads at a
time; explicit intent goes ahead of background work. Only eight decoded bitmaps are retained;
the browser manages its usual HTTP image cache. There is no full-deck upfront download,
service worker, API call, or permanent storage.

Optional warming is disabled when the browser reports data-saver or a slow connection
(3G or lower), and no new warm-up starts in a hidden tab. Normal visible artwork still loads.
Network hints/cache retention vary by browser, so a cold connection or rapid jump to an
unvisited card can still wait for artwork. Image failures remain readable placeholders.

## Local development

Run commands from this directory (`web/`). Use Node **24.21.0**, pinned in `.nvmrc`, and pnpm **10.17.1**.
Do not change the global Homebrew Node installation to work around its current missing-library failure.
If using nvm, `nvm install` followed by `nvm use` selects the pinned runtime for the shell.
Enable/use Corepack for the package-manager version recorded in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Development opens at `http://127.0.0.1:4321`. For the production output:

```sh
pnpm check
pnpm test
pnpm build
pnpm preview --port 4321
```

Astro 7 manages preview as a background process. Use `pnpm exec astro preview status`,
`pnpm exec astro preview logs`, and `pnpm exec astro preview stop` to inspect or stop it.
All servers bind to loopback; starting a preview does not publish the site.

## Sources of truth

`data/decks.json` explicitly selects the public deck families, versions, statuses, and source files:

| Family | Default | Meaning |
| --- | --- | --- |
| Paper Lathril | 0.3.3 | Canonical paper release |
| Paper Sacrifice | 3.0.0 | Confirmed built paper deck; same card choices as Arena Sacrifice 3.0 |
| Angels | 0.1.0 | Supplied Calling All Angels list |
| Cosmic Spider-Man | 0.1.0 | Bracket 2 paper playtest list |
| Norman Osborn Villains | 0.1.0 | Bracket 2 paper Villains playtest list |
| Arena simulator | 0.3.3 | Approved test target, not a verified client export |
| Elves | 4.1 | Saved user-exported Arena snapshot |
| Arena Sacrifice | 3.0 | Saved user-exported Arena snapshot |

Older named snapshots remain selectable. The Arena families have their own version names;
the website does not renumber them or treat the repository's root `VERSION` as their version.
Paper Sacrifice is independently versioned in `decks/sacrifice/VERSION`; root
`VERSION` continues to track Lathril. Paper Sacrifice 3.0.0 records the same deck
generation as Arena 3.0 in the three-part paper version format, with no card swaps.
Paper 0.3.3 was recorded on 6 October 2026 after the user's explicit adoption confirmation;
see [EXP-006](../experiments/EXP-006-paper-elf-tuning/README.md). The viewer mirrors that release
and preserves older versions; website development alone does not authorize deck adoption.

The paper family's `coverPrinting` selects [Lathril FDN 349](https://scryfall.com/card/fdn/349/lathril-blade-of-the-elves)
for its **home-page cover only**. Its cached artwork is independent of the tracked commander
printing and export. Other tiles use their saved commander artwork. Exact cover printing,
commander identity and artwork must validate; cover refreshes cannot silently substitute another printing.

`pnpm validate` checks every selected list for one commander, 99 main-deck cards,
singleton nonbasics, commander color identity, complete and matching card identities,
valid manifest routes, and agreement between both default paper snapshots and their canonical lists/version files.
Land counts and default grouping use the **front-face** type. Modal spell/land cards stay in their spell group;
both faces are available in inspection and type/rules search.

Exports retain source quantities, exact names (including `A-`), set/collector information,
and foil markers. Repeated basics are grouped visually, not rewritten in the export.
When multiple basic printings are grouped, the first saved printing represents their artwork.
Paper exports are labelled for ManaBox, not as Arena-compatible lists.

## Card metadata

`data/cards.json` is the checked-in, timestamped card cache. Builds read it locally.
Only this explicit command needs access to Scryfall:

```sh
pnpm refresh:cards
pnpm validate
pnpm test
pnpm build
```

Paper Sacrifice reuses the existing Arena Sacrifice metadata for the same card
identities, with name-only keys for its printing-independent paper export. That
addition preserves all previously cached records and their verification timestamp;
it does not refresh artwork or rules for unrelated lists. The normal refresh
command above can resolve every declared source key when an update is requested.

The refresh batches collection lookups, sets identification/Accept headers, and paces requests.
It verifies exact card names and prefers saved printings. Placeholder collector number `0`, missing
printings, or a verified name-only source can use an exact-name printing fallback.
The export preserves the saved printing; the reader's source link points to the displayed
artwork printing, which may differ when an exact-name fallback was necessary.
Unresolved/ambiguous identities stop the refresh; the previous complete cache is preserved.
Commit the refreshed cache with any related manifest change. Do not run refresh on page requests or in CI.

Two saved Arena variants are currently absent from Scryfall's card API:
`A-Skemfar Avenger` and `A-Harald, King of Skemfar`.
Their explicit records in `data/digital-overrides.json` use the paper base for unchanged attributes,
and [Wizards' published Arena rebalance](https://magic.wizards.com/en/news/mtg-arena/alchemy-rebalancing-april-7-2022)
for their distinct rules and official card images. The inspection overlay identifies and links this source.
Unknown `A-` cards still fail resolution; never globally strip the prefix or substitute paper rules.
These are sourced snapshot rules, not a live Arena-client or legality check.

Images load directly from the recorded Scryfall/Wizards URLs and are not downloaded on a card-data refresh.
Images are therefore the remaining external dependency. Reserved aspect ratios prevent image layout shifts;
missing artwork leaves the name visible. Search and rules inspection still work without those services.

## Adding a version

1. Follow the repository release/experiment rules; never alter an old saved list to become a new version.
2. Add the new saved source to the appropriate family's `versions` in `data/decks.json`.
3. Choose its status, note, and default explicitly. Do not call an Arena target a verified export.
4. Refresh metadata only if new source identities were added, then check/test/build.
5. Review desktop/mobile preview, inspect the diff, and commit the coherent change.

URLs are `/decks/<family-id>/<version>/`; copied/downloaded lists are generated static files
at `/exports/<family-id>-<version>.txt`. There is no public data-write API.

## Cloudflare: static assets only

`wrangler.jsonc` deploys `dist/` as **Workers Static Assets** under `magics-viewer`.
There is no Worker script, SSR adapter, paid binding, database, or `run_worker_first` setting.
It includes a true 404 page, cache rules for hashed bundles, and basic security headers.
Its production Custom Domain is declared as **`magics.zapalsky.com`**; DNS/HTTPS are not
changed by local builds or dry runs. Confirm zone ownership/conflicts before first activation.

Validate packaging without publishing:

```sh
pnpm deploy:check
```

This runs check/test/build and a non-uploading Wrangler dry run. To exercise Cloudflare's
actual local static-assets routing and `_headers` handling, run `pnpm preview:cloudflare`,
then `pnpm test:cloudflare` in a second terminal. The preview binds only to `127.0.0.1:8787`.

The chosen publishing workflow is **Cloudflare's native GitHub connection (Workers Builds)**:
`main` builds/deploys production; other branches create previews when enabled. Use build root
`web/`, `pnpm install --frozen-lockfile && pnpm ci:build`, deploy command
`pnpm exec wrangler deploy`, and preview command `pnpm exec wrangler preview`.
Pin the runtime/build variables and follow the activation checklist in [DEPLOY.md](DEPLOY.md).
The full repository must be checked out because builds read deck sources outside `web/`.

The included GitHub workflow validates/builds and checks Cloudflare packaging without publishing.
It has read-only permissions and needs no Cloudflare secret. Cloudflare repeats validation before
its own deployment; the remote Git connection must be explicitly activated in its dashboard.
**It is prepared, not yet connected or published.** Pushing, merging and first activation need approval.
Native CI/CD does not use or require changing the existing local Wrangler login.

Once activated, `magics.zapalsky.com` follows the latest successful `main` deployment.
Native branch previews use separate URLs; the empty `previews` configuration does not
claim the production hostname. Cloudflare manages the custom-domain DNS/certificate.

The initial URL is `https://magics-viewer.<account-subdomain>.workers.dev`; verify the actual
address returned by an authorized build. No paid domain is required. Static asset requests/storage
currently have [no additional charge](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/).
`pnpm deploy` remains an approval-gated manual fallback, not the primary publishing method.

## Verification

- `pnpm check`: Astro/TypeScript and Svelte diagnostics.
- `pnpm test`: parser, source/export preservation, digital rules, sorting/search, and local-filter budget.
- `pnpm build`: all selected snapshots, static HTML/text routes, and a combined JavaScript gzip ceiling of 100 KiB.
- Browser checklist/evidence: [QA.md](QA.md). Review it after changing interactions, images, or layout.
- Root `scripts/validate-deck.sh` remains the existing paper validator; it is not changed for the website.

Website changes do not authorize deck releases, tags, remote pushes, or deployment.
