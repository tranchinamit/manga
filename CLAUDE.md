# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A single-page UI demo: a manga detail page for "Kasane", built with Next.js 16 (App Router), React 19, TypeScript 6, Ant Design 6 and SCSS. There is no backend and no API. All data comes from mock objects.

## Commands

Requires Node 26 (`.nvmrc`; run `nvm use`). ESLint 10 needs Node 20.19 or later, and `yarn install` fails on older versions.

```bash
yarn install      # or npm install (CI uses npm install)
yarn dev          # dev server at http://localhost:3000
yarn build        # static export to ./out (next.config.js sets output: 'export')
yarn lint         # eslint . (flat config); the husky pre-commit hook runs this
```

There is no test framework or test script.

## Architecture

- **Single route.** `src/app/page.tsx` is a client component (`"use client"`). It wraps everything in `DataProvider` and renders `CustomLayout` (`src/app/custom-layout.tsx`).
- **Data flow.** `src/context/DataProvider.tsx` imitates a fetch. After a 250 ms `setTimeout` it loads `USER_MOCK_DATA` and `MANGA_MOCK_DATA["kasane"]` from `src/mocks/data.ts` and exposes `{ manga, user, isFetch }` through `DataContext`. The context value stays `null` until both are loaded. Components in `src/components/*` read it with `useContext(DataContext)` and must handle `null`. Every data interface (`IManga`, `IUserData`, `IChapter`, …) is defined in `src/mocks/data.ts`, so to change the data shape you edit that file.
- **Layout.** A two-column antd `Row`/`Col` grid. The left column holds Intro, Pricing and Chapters. The right column holds About, Related, Comments and GetApp.
- **Styling.** Mostly global SCSS. `src/styles/index.scss` loads `globals` → `common` → `override` (antd overrides) with `@use`. Files that need `$` variables must `@use './variables' as *;` themselves, because `@import` is deprecated, and `src/app/layout.tsx` imports it. Tailwind 4 is wired up through `@tailwindcss/postcss` and `@config` in `src/app/globals.css`, but the README says it is redundant, so don't use it in new code.
- **Path alias.** `@/*` → `src/*`.

## Conventions

- Prettier (`.prettierrc`): `printWidth` 90, and `@trivago/prettier-plugin-sort-imports` enforces this import-group order with blank lines between groups: `react*` → third-party → `@/app` → `@/components` → `@/context` → `@/mocks` → `@/styles` → `@/utils` → relative.
- ESLint: flat config in `eslint.config.mjs`, which extends `eslint-config-next/core-web-vitals`. `next build` doesn't run it. The React hooks rules include `set-state-in-effect` and `purity`: derive state with `useMemo` instead of calling `setState` inside an effect, and keep impure calls such as `Date.now()` in `src/utils/helpers.ts` instead of the component body.

## Version constraints

- TypeScript stays on 6.0.x because `eslint-config-next` requires a version below 6.1.
- `sass` stays on 1.x because Next's peer range is `^1`.

## Deployment

The app must stay statically exportable: no server-only features, API routes or dynamic SSR. CI reads the Node version from `.nvmrc`. Pushes and PRs to `master` trigger two GitHub Actions workflows:
- `build-and-deploy.yml` builds and publishes `out/` to the `gh-pages` branch. When `GITHUB_ACTIONS` is set, `next.config.js` sets `basePath`/`assetPrefix` to the repo name, so asset paths must work under a sub-path.
- `firebase-hosting-*.yml` deploys to Firebase Hosting: the live channel on merge to `master`, a preview channel on PRs.
