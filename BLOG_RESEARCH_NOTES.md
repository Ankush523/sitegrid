# SiteGrid — Blog Research Notes

Internal engineering notes from repository reconnaissance (December 2025). Used to draft the publication article and fact-check claims.

---

## Project summary

**SiteGrid** is a React Native 0.82 / TypeScript construction-workforce demo with **no backend**. One logical **`site` document** is replicated across devices via the Offline Mesh Protocol SDK (`@offline-protocol/mesh-sdk` ^0.31.0). The foreman tablet **hosts** a Bluetooth mesh session and an **MLS group**; worker phones **discover**, **join**, and share the same CRDT-backed document.

**License split:** App source is described as MIT-0 in `README.md`. Embedding the SDK requires AGPL-3.0-only or a commercial license from Offline Protocol (per `README.md` and SDK `README.md`).

---

## Repository layout

| Path | Role |
|------|------|
| `App.tsx` | Boot: load AsyncStorage auth → role gate / login → `SiteApp` |
| `src/app/SiteApp.tsx` | Mesh hook + join gate + role-specific home screens |
| `src/sync/SiteSessionProvider.tsx` | `DataStore` lifecycle, throttled flush, `useSiteSession` API |
| `src/sync/siteRepository.ts` | SDK `DataStore` read/write for `site` collections |
| `src/mesh/sdk.ts` | **Only** direct import of `@offline-protocol/mesh-sdk` |
| `src/mesh/room.ts` | `NearbyRoom` — host/discover/join, MLS group, envelopes |
| `src/mesh/runtime.ts` | `bluetoothMeshProtocolConfig`, BLE wait helpers |
| `src/mesh/useNearbyRoom.ts` | React binding (`useSyncExternalStore`) |
| `src/mesh/relaySession.ts` | Standalone relay (not wired into main `App.tsx` UI) |
| `src/domain/*` | Pure types, codecs, selectors, demo seeds, panic types |
| `src/auth/storage.ts` | AsyncStorage profiles; demo foreman PIN `482910` |
| `src/screens/*` | Worker / foreman / join / auth UI |
| `src/components/*` | Task board, floor plan, panic banner, etc. |
| `docs/superpowers/specs/2025-12-10-sitegrid-design.md` | Authoritative design spec |
| `docs/superpowers/plans/2025-12-10-sitegrid-implementation.md` | Milestones; M1 smoke test on 3 devices still open |

---

## Technology stack (verified)

- React Native 0.82.1, React 19.1.1, TypeScript 5.8
- `@offline-protocol/mesh-sdk` 0.31.0
- `@react-native-async-storage/async-storage`
- `react-native-svg`, `react-native-safe-area-context`
- `react-native-get-random-values` (polyfill in `src/polyfills.ts`, loaded from `index.js`)
- CI: `.github/workflows/typecheck.yml` (`tsc --noEmit`)

**Not present:** Redux, GraphQL, REST client, cloud sync, automated mesh integration tests.

---

## SDK integration map

### Import boundary

All SDK types/classes flow through `src/mesh/sdk.ts`:

- `OfflineProtocol`, `DataStore`, `MeshServices`, `MessagePriority`, `ProtocolConfig`, `ProtocolEvent`, `DataValue`

Constants: `SITEGRID_APP_ID = 'com.sitegrid.app'`, `SITE_DOCUMENT_ID = 'site'`, collection names.

### `OfflineProtocol` lifecycle (NearbyRoom)

1. `requestNearbyPermissions()` (Android runtime Bluetooth / legacy location)
2. `new OfflineProtocol(protocolConfig)` — from `bluetoothMeshProtocolConfig(appId, hops)`
3. `p.on('all', onEvent)` before `start()`
4. `await p.start()`
5. `initializeMlsWithSecureStorage()` if `!isMlsInitialized()`
6. Poll `localAddress()` up to 15s
7. `waitForBluetooth(p)`
8. Host path: `meshCreateGroup(name)` → `MeshServices.registerService` for discovery
9. Member path: neighbor events + `discoverServices` → connection request/accept → optional `meshInviteToGroup` / `group_member_added`

**Stopped with:** goodbye envelopes, `unregisterService` (host), `stop()`, pause, `destroy()` (Android extra delay documented in code).

### Protocol configuration (`src/mesh/runtime.ts`)

| Setting | Group mode (SiteGrid) | Notes |
|---------|---------------------|-------|
| `transports.ble` | enabled | Primary path |
| `transports.wifiDirect` | Android only | iOS: not enabled in config |
| `transports.internet` | **false** | Deliberately offline |
| `network.initialTtl` / `meshRelay` | 3 hops | README demo: multi-hop / store-forward |
| `data.enabled` | **true** | Enables DataStore replication |
| `encryption` | enabled, autoKeyExchange, storePending | MLS per SDK defaults + explicit init |
| `relay.allowRelay` | true when hops > 1 | Group mode |

Profile string in config: `profile: 'default'` (not per-user).

### MeshServices (discovery)

- Service id: `` `${appId}-room` `` → `com.sitegrid.app-room`
- Host registers `{ name: displayName }` in capabilities
- Workers call `discoverServices`; only list hosts with **direct BLE neighbor** link (anti-gossip listing)

### MLS groups → DataStore space

- Foreman `host()` creates group via `meshCreateGroup`; `groupId` becomes sync **`spaceId`**
- Host invites members when `hasPendingKeyPackage(peer)`; sends `{ t: 'group', id }` envelope backup path
- Member adopts on `group_member_added` or group envelope; polls `meshGetGroupInfo`

### DataStore (`SiteRepository`)

On connect (when `spaceId` + hosting/connected):

```text
setInterest(spaceId, ['site'])
createDoc(spaceId, 'site')
flush(...)
```

Mutations: `mapSet` / `listPush` with `jsonText()` wrappers (`{ kind: 'text', value: JSON.stringify(...) }`).

UI refresh: `data_changed` event where `doc_id === 'site'` → increment `dataTick` → `docJson` reload.

Flush: debounced **500ms** after writes (`FLUSH_MS` in `SiteSessionProvider`).

### Messaging (non-CRDT)

- App payloads wrapped in room **envelopes** (`src/mesh/envelope.ts`): `app`, `bye`, `group`
- Panic: `sendCritical` / `broadcastCritical` with `MessagePriority.Critical`; payload `{ t: 'panic', at, from, note }` — **not** written to DataStore
- `NearbyRoom` exposes `sign` / `verify` via SDK Ed25519 identity — **not used** by SiteGrid UI paths reviewed

### Relay session (optional demo)

- `MeshRelaySession` + `useMeshRelay`: starts protocol with 3-hop relay, no service registration
- README mentions third **relay phone** for demos; **not integrated** into `App.tsx`

---

## Data model

Single document `site` with collections (CRDT types per design spec):

| Collection | SDK ops | App encoding |
|------------|---------|----------------|
| `workers` | map | `{ floor, zone, lastPing }` JSON text |
| `tasks` | map | `{ status, assignee }` |
| `tools` | map | `{ holder, checkedOutAt }` |
| `hazards` | map | `{ lastEntryEvent }` |
| `handover` | list | append-only entries |

`parseSiteDocument` in `codecs.ts` is defensive across SDK JSON layout variants.

---

## User journeys

1. **Role gate** → worker or foreman login (local only)
2. **Foreman:** Start site session → hosting → main UI (tasks, crew map, hazards, handover, tools)
3. **Worker:** Find foreman → join → wait for group → `ready` → tasks/location/tools/handover
4. **Location:** manual ping or 12s background interval updates `workers/{workerId}`
5. **Offline partition:** devices edit locally; convergence when mesh reunites (CRDT + flush); no explicit "sync button"
6. **Panic:** worker → critical message to `hostId`; foreman banner (local React state, not replicated)

---

## Architecture patterns

1. **SDK facade file** — single import site eases licensing boundary and testing
2. **Imperative mesh session object** + `useSyncExternalStore` for React
3. **Space id = MLS group id** — ties encryption group to DataStore namespace
4. **Event-driven UI refresh** for replicated state; optimistic local read after write + flush schedule
5. **Pure domain layer** — UI uses selectors (`nearestWorkers`, `tasksForWorker`, etc.)

---

## Verified SDK capabilities used by SiteGrid

- BLE transport, topology, neighbor events
- Connection request / accept flow
- MLS init, secure storage, local address (`off1…`)
- `meshCreateGroup`, `meshInviteToGroup`, `meshGetGroupInfo`, `group_member_added`
- `sendMessage` with priorities, session establishment helpers
- `DataStore`: interest, createDoc, mapSet, listPush, docJson, flush
- `MeshServices`: register/discover
- `data_changed` events
- Config: data layer, encryption, relay TTL, reliability retries

---

## Limitations / gaps (evidence-based)

| Item | Evidence |
|------|----------|
| **Not production-hardened** | Demo PIN; no server auth; plan item: 3-device smoke test incomplete |
| **iOS Bluetooth plist strings** | `ios/SiteGrid/Info.plist` has no `NSBluetooth*` keys; SDK docs require them — likely needed before App Store |
| **Android BT permissions** | App manifest only `INTERNET`; SDK merge may add BT — runtime request in `permissions.ts` |
| **No GPS** | Floor/zone are manual fields, not device location |
| **MeshRelay UI** | Code exists; not in main app flow |
| **Signing APIs unused** | `sign`/`verify` on room not called from sync/UI |
| **Internet transport off** | Cannot sync via cloud without config change |
| **Foreman as single host** | By UX/design; workers do not host |
| **Panic not durable** | In-memory alerts only on receivers |

---

## Important source files (quick index)

- SDK config: `src/mesh/runtime.ts`
- Session state machine: `src/mesh/room.ts`
- App mesh wiring: `src/app/SiteApp.tsx`
- Sync: `src/sync/SiteSessionProvider.tsx`, `src/sync/siteRepository.ts`
- Design rules: `docs/superpowers/specs/2025-12-10-sitegrid-design.md`
- Demo script: `README.md`

---

## External links (verified from repo / lockfile)

- npm: https://www.npmjs.com/package/@offline-protocol/mesh-sdk
- SDK source/docs: https://github.com/Offline-Protocol/offline-protocol-sdk
- Upgrade guide (SDK README): https://github.com/Offline-Protocol/offline-protocol-sdk/blob/main/docs/UPGRADING.md

**Not found in repository:** official marketing site URL (`offlineprotocol.com` not referenced in tree).

---

## Blog revision notes (editor pass)

- Article v2 stresses **join gate** (`SiteApp` without `SiteSessionProvider` until connected/hosting).
- **DataStore** documented as JS facade to native replication requiring running `OfflineProtocol` with `data.enabled: true`.
- Architecture diagram updated for `App.tsx` / `SiteApp` and native bridge.

---

## Questions for human confirmation

1. Is SiteGrid intended as an official Offline Protocol sample app with a public repo URL?
2. Are iOS Bluetooth usage strings planned in a branch not present here?
3. Exact CRDT merge semantics (LWW vs other) for map keys — inferred from design doc + DataStore API, not reimplemented in app code.
4. Whether `offlineprotocol.com` / developer portal URLs should appear in CTA.