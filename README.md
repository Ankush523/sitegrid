# SiteGrid

Offline-first construction site workforce app: one replicated `site` document per mesh session, shared by worker phones and the foreman tablet via `@offline-protocol/mesh-sdk` (no backend).

## Docs

- Design: `docs/superpowers/specs/2025-12-10-sitegrid-design.md`
- Plan: `docs/superpowers/plans/2025-12-10-sitegrid-implementation.md`

## Setup

```bash
npm install
npm run ios:pods   # iOS native deps
npm run ios        # or npm run android — physical devices required for BLE mesh
```

- **Foreman PIN (demo):** `482910`

## Three-device demo script (no server)

Use **two worker phones + one foreman tablet** (or tablet + two phones with a third relay phone).

1. **Foreman tablet** — Foreman sign-in (PIN `482910`) → **Start site session**. Leave the app on the Crew tab; note the floor plan and mesh “Hosting”.
2. **Worker A** — Worker sign-in → set floor `B1`, zone `Z-01` → **Find foreman tablet** → Join → **My tasks** (foreman assigns from Tasks tab) → **Location** → **Update ping** (writes `workers/{id}`; if zone is marked, updates `hazards`).
3. **Worker B** — Same join flow with floor `B1`, zone `Z-02`.
4. **Foreman** — Tasks: **Load demo tasks**, assign pour task to Worker A’s id (suffix on worker screen). Move task columns; workers mark progress on their phones.
5. **Split mesh** — Move Worker A out of BLE range (or airplane mode briefly). Foreman changes an assignment. Bring Worker A back; board converges without refresh.
6. **Basement moment** — Worker A updates task status and zone from **B1 / Z-01**; foreman updates assignments on slab; when relays connect, both sides show the same `tasks` and `workers`.
7. **Panic** — Worker taps **Panic** (critical mesh message only, not document state); foreman sees red banner and acknowledges.

## Architecture

- `src/domain` — pure types, codecs, selectors
- `src/sync` — DataStore repository + session provider
- `src/mesh/sdk.ts` — **only** file that imports the mesh SDK

## License

App source is MIT-0. Embedding `@offline-protocol/mesh-sdk` requires AGPL-3.0-only or a commercial license from Offline Protocol.