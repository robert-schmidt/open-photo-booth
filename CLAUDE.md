# Open Photo Booth: rules for Claude sessions

The README's Development section says how the app is built and tested. This file holds only the rules that are easy to break. It is written in the public repo and reaches Boothini's private repo by merge, so it has to be true in both; Boothini's own rules are in its `.claude/rules/boothini.md`.

- **Open Photo Booth's repo is public.** Nothing from Boothini's paid parts belongs in it (accounts, credits, cloud AI, online sharing, its website and backend). The shared core is developed in the public repo and merged into Boothini, never the other way round.
- **The camera makers' SDK files stay out of git**: `drivers/`, `camera-helper/build/` and `vendor/` are ignored on purpose. Their licences don't allow publishing them.
- **Every user-visible change gets a line under `[Unreleased]` in `CHANGELOG.md`**, in the same piece of work. `npm test` fails when the version in `package.json` has no dated changelog entry.
- **Commit locally as the work goes; push and release only when asked.** Releases are built on the maintainer's Mac, so that camera control is in the installers. The built Mac app is signed and notarized before it is published.
- **Tests:** `npm test`, and `npm run e2e` to drive the real app. Run one end-to-end test at a time and leave no test app running: they share a debugging port.
- Plain JavaScript, no bundler, no build step for the app's own code.
