# SiteGrid — system design

## Summary

SiteGrid is a single React Native app (phones + foreman tablet) with **no backend**. All durable site state lives in one replicated CRDT document (`site`) inside an MLS mesh **group** (space id = `groupId`). Worker and foreman UIs are role-gated entry flows over the **same** replica and document.

## Architecture (layers)

| Layer | Responsibility | Depends on |
|-------|----------------|------------|
| **UI** (`src/screens`, `src/ui`) | Role-specific views, navigation, forms | sync hooks, domain selectors |
| **Sync** (`src/sync`) | Document lifecycle, flush throttle, `data_changed` refresh, panic messages | `src/mesh/sdk.ts` only |
| **Domain** (`src/domain`) | Types, JSON codecs, pure selectors (nearest workers, filters) | nothing native |
| **Mesh** (`src/mesh`) | BLE session, group host/join, `NearbyRoom` | `sdk.ts` → mesh-sdk |
| **Auth** (`src/auth`) | Separate worker vs foreman local profiles (AsyncStorage) | nothing mesh |

**Hard rule:** Only `src/mesh/sdk.ts` imports `@offline-protocol/mesh-sdk`.

## Data model (`site` document)

| Collection | CRDT | Encoding |
|------------|------|----------|
| `workers` | map | key = worker id; value = JSON text `{ floor, zone, lastPing }` |
| `tasks` | map | key = task id; JSON `{ status, assignee }` |
| `handover` | list | each entry JSON text `{ at, author, text }` |
| `tools` | map | key = tag; JSON `{ holder, checkedOutAt }` |
| `hazards` | map | key = zone id; JSON `{ lastEntryEvent }` |

Messages (`sendMessage`, high/critical) are **only** for panic/incident nudges — never for map/list state.

## Mesh & sync rules

1. **Foreman tablet** starts the site session (`NearbyRoom.host`, `group: true`) → creates MLS group → `groupId` is DataStore `spaceId`.
2. **Workers** discover and join; group adoption completes before site writes.
3. Protocol: BLE-first, internet off, **3-hop relay** in group mode; `data.enabled: true`; `setInterest(spaceId, ['site'])` before/at start.
4. Writes: in-memory edits + **throttled flush** (~500ms) per SDK guidance.
5. Reads: `docJson` on connect and on `data_changed` for `site`.
6. Late joiners converge when mesh connects; no refresh button semantics — UI subscribes to store refresh.

## Auth (no server)

- **Worker login:** display name + worker id (generated `off…` style seat id or user-edited). Persisted locally; used as `workers` map key and task assignee.
- **Foreman login:** display name + **site PIN** (local gate, default demo PIN `482910`). Foreman profile is separate storage namespace from worker.
- Sign-out clears session only; mesh leave on logout.

## UI direction

Industrial utilitarian: high-contrast safety amber on charcoal, monospace metrics, dense foreman board vs focused worker cards. Phone = worker; tablet-friendly foreman layout.

## Milestones

| # | Name | Deliverable |
|---|------|-------------|
| **M1** | Foundation | RN scaffold, domain, sync skeleton, dual login, mesh join, worker ping + live worker map (worker + foreman) |
| **M2** | Tasks | CRUD on `tasks`, worker “my tasks”, foreman kanban |
| **M3** | Handover & tools | Append handover, tool check-in/out |
| **M4** | Hazards & nearest | Zone hazards, five nearest coworkers |
| **M5** | Panic & polish | High-priority alerts, floor plan visuals, haptics, empty states |
| **M6** | Demo hardening | Multi-device checklist, custody/relay tuning, README + scripts |

**M1 exit criteria:** Three devices can join; worker location pings replicate; foreman sees all workers on map list; no server.

## Approaches considered

1. **Recommended — group + DataStore (chosen):** Matches brief; foreman hosts MLS group; all peers replicate `site`. Tradeoff: foreman should stay reachable early in session for group bootstrap.
2. **Foreman-as-relay-only:** Worker-hosted group; foreman joins as member. Tradeoff: awkward if foreman is the “session authority” in UX.
3. **Message-synced JSON blob:** Single text doc. Rejected: loses per-key LWW and list merge semantics.

## Open decisions (resolved for v1)

- Struct fields → JSON text in map values (SDK v1 honest model).
- Foreman always **hosts** mesh session on tablet; workers never host.
- Demo site PIN stored locally; production would rotate per job site offline QR.