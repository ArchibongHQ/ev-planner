# Contributing

Thanks for helping improve EV Planner.

## Before you start

- Open an issue for behaviour changes, data corrections, or new cars so the
  approach and sources can be agreed first.
- Every price, duty figure, range, clearance, or charging claim needs a source
  and a last-checked date. Ranges are preferred where sources disagree.
- Never present a duty scenario as a binding quote or customs advice.

## Development

```sh
npm install
npm test
npm run lint
npm run build
npm run check:photos
```

## Pull requests

- Keep each pull request to one logical change.
- Use Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`).
- Add or update tests for calculation changes, and state which commands you ran.
- Do not commit secrets, personal data, or unlicensed images.

Maintained by Peter Archibong (ArchibongHQ).
