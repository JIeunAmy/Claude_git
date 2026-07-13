# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start the Vite dev server with HMR
- `npm run build` — production build
- `npm run preview` — preview the production build locally
- `npm run lint` — lint with oxlint

There is no test suite configured in this project yet.

## Architecture

This is a minimal Vite + React 19 (JavaScript, not TypeScript) app scaffolded from the official `create-vite` react template.

- `src/main.jsx` — entry point, mounts `<App />` into `#root` (see `index.html`) inside `StrictMode`
- `src/App.jsx` — root component; currently just renders a Hello World heading
- `vite.config.js` — uses `@vitejs/plugin-react`
- Linting is handled by `oxlint` (not ESLint), configured in `.oxlintrc.json` with the `react` and `oxc` plugin rule sets

The project has no routing, state management, or backend integration set up — it is a bare starting point.
