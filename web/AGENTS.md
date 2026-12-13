# Deck viewer guidance

The root AGENTS.md applies. This directory is a read-only presentation layer, not a second deck editor.

- Work from `/Users/mikolaj/Developer/magics`, not the abandoned Documents/ChatGPT copy.
- Keep frontend work under `web/`; the root README, ignore rules and CI may reference it.
- Do not modify deck releases, simulation scripts/results, `VERSION`, or experiment decisions for a UI task.
- Manifest statuses are explicit. Arena targets are not verified exports or ownership claims.
- The Spider-Man binder records current ownership in `collections/spider-man/inventory.json` and preserves the video-verified character order. On 10 December 2026 the user confirmed all 79 SPM and 14 SPE characters are owned. Keep the 93-name checklist separate from gallery pieces, nonlegendary scene extras and alternate artwork. The default view is the character collection. `collections/spider-man/scene-layout.json` retains the earlier optional 104-pocket arrangement with both panoramas, each character displayed once, and owned character copies in the scene positions. The user is no longer pursuing the panorama variants. Keep the observed printing numbers and reverse scene faces of Miles/Gwen. Ownership by name does not verify an acquired printing, finish or a rearranged physical page.
- Use pinned Node/pnpm and the lockfile. Run package commands with `web/` as the working directory.
- Keep builds network-independent. Refresh the checked-in card cache only explicitly.
- Preserve digital `A-` identities and all faces. New overrides require primary-source provenance.
- Keep controls restrained and artwork-led. Draw Hand samples opening hands from the selected deck version. Keep results dashboards, comparisons, and deck editing out of the viewer.
- Use factual copy. Keep the grid, mana stacks, simple text list and artwork-only reader; do not repeat printed rules visually.
- Keep each deck as a separate link in the two-column desktop shelf, one column on mobile. The home All / Paper / Arena buttons filter the existing links; Paper is the default. An explicit filter in the URL takes precedence. Do not combine covers or add a hover chooser unless requested again.
- Default to Mana stacks; selector order is Mana stacks, Card browser, Grid, List. Lands/no-cost cards trail the mana columns.
- Keep image warming bounded, idle after initial load, and sensitive to data-saver/slow connections and hidden tabs. No whole-deck upfront preload.
- Test stack hover/focus, saved layout choice, reader arrows/wheel/native scroll, both faces and focus confinement.
- Inspect real desktop and narrow-screen previews; verify focus, Escape, exports, missing images and reduced motion.
- Before committing run `pnpm check`, `pnpm test`, `pnpm build`, root deck validation and `git diff --check`.
- Commit validated coherent milestones. Do not push, tag, or run `pnpm deploy` without explicit user authorization.
