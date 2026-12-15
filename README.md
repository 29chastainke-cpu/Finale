# Field Notes

Field Notes is a fictional, responsive investigation simulator built with React, TypeScript, Three.js, and Vite.

## Features

- Multiple complete investigations
- Interactive Three.js scene models with orbit controls, location tabs, and evidence discovery
- Suspect profiles, motives, alibis, and branching interviews
- Evidence analysis and investigation timeline
- Investigation notebook and clue-relationship mapping
- An investigation inbox with progress-triggered detective and witness messages
- Evidence-backed final accusations with multiple outcomes
- Versioned browser local-storage saves
- Restart confirmation and automatic progress recovery
- Custom local case creator
- Seeded suspect ordering that remains consistent within a save
- Keyboard focus states and responsive layouts

## Run locally

```text
npm install
npm run dev
```

Open the local URL printed by Vite.

## Publish to GitHub Pages

Pushing to `main` runs `.github/workflows/deploy.yml`, builds the app, and deploys it to GitHub Pages. The production build uses the `/Finale/` project path. Once the GitHub Pages workflow finishes, the site will be available at:

https://29chastainke-cpu.github.io/Finale/

## Test and build

```text
npm test
npm run build
npm run preview
```

The investigation logic suite runs with Vitest. Browser local storage is mocked in persistence tests.

## Project structure

- `index.html` - application document and module entry
- `src/App.tsx` - application flow and saved game state
- `src/data/types.ts` - typed case and progress models
- `src/data/cases.ts` - fictional case content
- `src/data/case-authoring.ts` - custom-case validation and conversion
- `src/state/investigationStore.ts` - investigation transitions, scoring, and persistence
- `src/pages/` - case selection, case creation, and investigation screens
- `src/components/` - shared application components
- `src/components/SceneModel3D.tsx` - Three.js scene construction, orbit controls, and 3D evidence hotspots
- `src/styles.css` - responsive visual system
- `tests/logic.test.ts` - investigation, scoring, and storage tests

## Adding a case

Built-in cases are typed objects in `src/data/cases.ts`. A case should define:

- Metadata and scene description
- Scene points and evidence
- Suspects and interview choices
- Evidence relationships
- Evidence analysis results
- Required solution evidence
- Culprit ID and solution summary
- Score weights and hint text
- Scene areas for cases with multiple locations
- An optional `sceneLabel` when the location is not a traditional crime scene

## Persistence

Progress is stored under `field-notes-investigation-v1` in browser local storage. Saves contain a schema version, per-case progress, and custom cases. Unknown save versions are rejected, malformed case records are validated, and partial older records receive safe defaults.

## Limitations

- Custom cases are stored in the current browser only.
- Evidence analysis uses authored fictional findings rather than a real forensic engine.
- Suspect ordering is randomized per save; it does not alter case facts or solutions.
- Case solutions are shown in the player-facing interface only after a correct accusation.
