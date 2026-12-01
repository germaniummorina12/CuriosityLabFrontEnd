# CuriosityLab Registry

A React (JavaScript, no TypeScript) front end for the CuriosityLab Web API — a data
registry for users, roles, contacts and addresses.

## Running it

The API expects requests from `http://localhost:5173` (see its CORS policy), so run
the backend first, then:

```bash
npm install
npm run dev
```

By default the app calls the API at `http://localhost:5258/api/v1`. Override this with
a `VITE_API_BASE_URL` environment variable if your API runs elsewhere.

## Structure

- `src/api/` — one module per controller, mirroring every endpoint it exposes.
- `src/pages/` — one folder per resource (users, roles, contacts, addresses, contact
  types, test email). Each resource page pairs a focused CRUD view with a "query bench":
  a grid of small tools, one per read-only or bulk endpoint that doesn't need bespoke UI.
- `src/components/ui/` — the shared design system (buttons, fields, tables, panels,
  toasts).
- `src/components/explorer/` — the generic query-bench/query-card/result-view machinery
  that powers the lookup tools on every resource page.
- `src/config/` — declarative lists of lookup-tool endpoints per resource, consumed by
  the query bench.

## Notes on the API's shape

A few endpoints don't return the ids their own write endpoints need (the roles list and
the "addresses for a user" list are both id-less). Where that's the case, the relevant
page leans on a search endpoint that *does* return an id (role name search, address city
/street search) to let you get to edit and delete actions.
