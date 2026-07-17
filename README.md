# S-index frontend

Vue 3 frontend for the S-index prototype. It searches OpenAlex-backed author and dataset records,
calculates or displays S-index results, and includes static demonstration leaderboards and dataset
snapshots.

## Requirements

- Node.js 22.18+ or 24.12+
- npm
- The S-index backend for live API requests

## Development

```sh
npm install
npm run dev
```

Vite proxies `/api` to `http://localhost:8000` by default. Set `VITE_BACKEND_URL` to change the
development proxy target. Set `VITE_API_BASE_URL` when the browser should use a different OpenAlex
API path directly.

## Quality checks

```sh
npm run type-check
npm run lint
npm run build
```

`npm run lint` is read-only. Use `npm run lint:fix` to apply lint and formatting fixes.

## Generated data

The researcher leaderboard and selected dataset pages use committed static snapshots:

```sh
npm run check:leaderboards
npm run generate:leaderboards
```

The generation scripts live in `scripts/`. The leaderboard generator reads `../cleaned_data.csv` by
default; the static dataset generator accepts one or more OpenAlex work IDs and can read OpenAlex
credentials from the backend `.env` file.

## Production build

```sh
npm run build
npm run preview
```
