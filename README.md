# SiteGrid

Offline-first construction site workforce app: one replicated `site` document per mesh session, shared by worker phones and the foreman tablet via `@offline-protocol/mesh-sdk` (no backend).

## Docs

- Design: `docs/superpowers/specs/2025-12-10-sitegrid-design.md`
- Plan: `docs/superpowers/plans/2025-12-10-sitegrid-implementation.md`

## Run (device)

```bash
npm install
cd ios && pod install && cd ..
npm run ios    # or npm run android
```

Use **three physical devices** for the demo: foreman tablet hosts the session; two workers discover and join.

- **Foreman PIN (demo):** `482910`

## Architecture

- `src/domain` — pure types, codecs, selectors
- `src/sync` — DataStore repository + session provider
- `src/mesh/sdk.ts` — **only** file that imports the mesh SDK

## License

App source is MIT-0. Embedding `@offline-protocol/mesh-sdk` requires AGPL-3.0-only or a commercial license from Offline Protocol.