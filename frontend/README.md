# My Growth Tracker — Enterprise-style starter

A modular React + TypeScript app organised by features, reusable components, hooks, services and shared types.

## Architecture

- `src/app` — application composition and page routing state
- `src/components` — reusable layout, task form and task list components
- `src/features` — overview, tasks, certifications, AI learning, career, schedule, weekly review and later ideas pages
- `src/hooks` — reusable stateful logic (`useTasks`, `useCertifications`, `useLocalStorage`)
- `src/services` — browser persistence and task/certification data operations
- `src/types` — shared domain models
- `src/styles` — global responsive styles

## Run locally

1. Extract this ZIP and open the `my-growth-tracker-enterprise` folder in VS Code.
2. Open a terminal in this folder.
3. Run `npm.cmd install` in PowerShell (or `npm install` in Command Prompt).
4. Run `npm.cmd run dev`.
5. Open the local URL printed by Vite, usually `http://localhost:5173`.

## Persistence

Tasks, certification topic progress, exam dates, reflections and parked ideas are stored in browser `localStorage`. This version has no server, login or cloud synchronisation. Clearing browser site data can remove locally saved data. Use browser/device backups if the information is important.

## Notes

- The five certification names and month order are prefilled using the wording supplied by the user.
- Schedule is currently an informational starter template, not an editable calendar.
- Career and AI learning sections are structured starting points; richer tracking can be added incrementally.
- This is an organised personal project starter, not a production-secured multi-user enterprise system.
