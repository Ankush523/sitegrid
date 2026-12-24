# SiteGrid Blog — Claim-to-Evidence Audit

Verification status for technical claims in `BLOG_ARTICLE.md`.  
**Legend:** ✅ Supported · ⚠️ Qualified / partial · ❌ Unsupported (not used in article) · 🔍 Human confirm

---

## Revision log (principal editor pass)

| Area | Original issue | Revision |
|------|----------------|----------|
| Opening | Assumed reader knew Offline Protocol; abstract “trust boundary” lead | Concrete site scenario; plain-language SDK primer (MLS, DataStore, BLE) |
| Architecture diagram | Invalid `UI --> TYPES` edge; omitted `SiteApp` / join gate | Fixed Mermaid; added `App.tsx`, `SiteApp`, native bridge split, DataStore vs replication |
| DataStore accuracy | Implied DataStore only through diagram edge | Stated `DataStore` JS wrapper + `data.enabled` protocol requirement (`lib/index.js` native calls) |
| Session lifecycle | Underplayed join gate | Documented `SiteSessionProvider` mounts only after `hosting`/`connected` |
| Sequence diagram | Generic `OfflineProtocol` actors | Renamed to NearbyRoom / Provider; mount after joined |
| Tone | Em-dashes, bullet stacks, “credibl exemplar” marketing | Plain sentences; prose lessons; conclusion aimed at evaluators not internal praise |
| Lists | Seven-item “what developers can learn” | Replaced with short “take into your own project” prose |
| SDK hop config | Correct but unexplained star vs group | Clarified `group ? 3 : 1` hops in `room.ts` |
| Panic UX | Partial | Worker `sendCritical` to host; foreman `PanicBanner` only on foreman screen |
| Title block | Long meta section up front | Short “editorial note” for headline alternates |

---

## Application purpose and scope

| Claim | Status | Evidence |
|-------|--------|----------|
| SiteGrid is a construction workforce app with no backend | ✅ | `README.md`, design spec summary |
| Single replicated `site` document | ✅ | `SITE_DOCUMENT_ID` in `src/mesh/sdk.ts`, `SiteRepository` |
| Foreman tablet hosts; workers join | ✅ | `SiteJoinScreen.tsx`, design spec |
| Demo foreman PIN `482910` | ✅ | `src/auth/storage.ts` `DEMO_FOREMAN_PIN` |
| Physical devices required for BLE mesh demo | ✅ | `README.md` setup section |
| Three-device demo script documented | ✅ | `README.md` |

---

## Technology stack

| Claim | Status | Evidence |
|-------|--------|----------|
| React Native 0.82.1, React 19, TypeScript 5.8 | ✅ | `package.json` |
| SDK version 0.31.x | ✅ | `package-lock.json` → `mesh-sdk-0.31.0` |
| AsyncStorage for auth profiles | ✅ | `src/auth/storage.ts` |
| Only `src/mesh/sdk.ts` imports mesh package | ✅ | Grep across repo; design spec rule |

---

## SDK: transports and config

| Claim | Status | Evidence |
|-------|--------|----------|
| BLE enabled as primary transport | ✅ | `src/mesh/runtime.ts` `transports.ble.enabled: true` |
| Internet transport disabled | ✅ | `internet: { enabled: false }` in `runtime.ts` |
| Wi‑Fi Direct enabled on Android only in config | ✅ | `Platform.OS === 'android'` in `runtime.ts` |
| `data.enabled: true` | ✅ | `runtime.ts` |
| Group mode uses 3 relay hops | ✅ | `room.ts` `protocolConfig` → `bluetoothMeshProtocolConfig(appId, group ? 3 : 1)` |
| Encryption enabled with auto key exchange | ✅ | `runtime.ts` `encryption` block |
| MLS initialized with secure storage on start | ✅ | `room.ts` `initializeMlsWithSecureStorage()` |
| Profile string is `'default'` | ✅ | `runtime.ts` |

---

## SDK: APIs used

| Claim | Status | Evidence |
|-------|--------|----------|
| `meshCreateGroup`, `meshInviteToGroup`, `meshGetGroupInfo` | ✅ | `src/mesh/room.ts` |
| `group_member_added` event handled | ✅ | `room.ts` `onEvent` |
| Connection request / accept / reject | ✅ | `room.ts` |
| `sendMessage` with `MessagePriority.Critical` for panic | ✅ | `room.ts` `sendCritical`; `SiteSessionProvider` `sendPanic` |
| `MeshServices` register/discover for host discovery | ✅ | `room.ts`, `hosts.ts` |
| `DataStore`: setInterest, createDoc, mapSet, listPush, docJson, flush | ✅ | `siteRepository.ts` |
| `data_changed` event with `doc_id` | ✅ | `SiteApp.tsx`; SDK `lib/types.d.ts` `DataChangedEvent` |
| `getTopology` for neighbor reconciliation | ✅ | `room.ts` `refreshDiscovery` |
| `establishSecureSession` / `getEstablishmentState` | ✅ | `room.ts` `primeSession` |

---

## Data model and sync behavior

| Claim | Status | Evidence |
|-------|--------|----------|
| Collections: workers, tasks, tools, hazards, handover | ✅ | `COLLECTIONS` in `sdk.ts`, design spec table |
| Map values stored as JSON text `DataValue` | ✅ | `codecs.ts` `jsonText`, `siteRepository.ts` |
| 500 ms flush throttle | ✅ | `SiteSessionProvider` `FLUSH_MS` |
| Worker background ping every 12 s | ✅ | `SiteSessionProvider` `setInterval(..., 12_000)` |
| UI reloads on `dataTick` from `data_changed` | ✅ | `SiteApp.tsx`, `SiteSessionProvider` effect |
| `groupId` used as DataStore spaceId | ✅ | `SiteSessionProvider` `spaceId = mesh.groupId` |
| DataStore JS class uses same native module as protocol | ✅ | `node_modules/.../lib/index.js` `DataStore` methods call `OfflineProtocolNativeModule` |
| SiteSessionProvider not mounted until joined | ✅ | `SiteApp.tsx` early return `SiteJoinScreen` before provider |
| ENVELOPE 16 KiB limit | ✅ | `room.ts` `MAX_MESSAGE_BYTES = 16 * 1024` |
| Session generation counter on leave | ✅ | `room.ts` `generation` incremented in `start`/`stop` |
| Panic not in CRDT document | ✅ | `sendPanic` uses mesh messages; design spec §Messages |
| Panic stored in React state on receiver | ✅ | `SiteApp.tsx` `panics` state |

---

## CRDT / merge semantics

| Claim | Status | Evidence |
|-------|--------|----------|
| SDK provides CRDT merge for map/list | ⚠️ | Design spec states CRDT; app uses SDK DataStore ops—merge logic is inside SDK native code, not reimplemented in SiteGrid |
| Per-key LWW on maps | ⚠️ | Design spec table says “map” CRDT; exact merge rules 🔍 confirm in SDK docs / source |
| Late joiners converge without refresh button | ✅ | Design spec rule 6; app subscribes to `data_changed` |

---

## Security and auth

| Claim | Status | Evidence |
|-------|--------|----------|
| MLS E2E encryption via SDK | ✅ | Config + SDK README; app does not implement custom crypto |
| Foreman PIN is local UI gate only | ✅ | `ForemanLoginScreen` compares PIN before navigation—no server |
| No mesh-level foreman RBAC | ✅ | No `meshSetMemberRole` usage; any group member can call repository mutations |
| `sign`/`verify` on room available but unused in main flows | ✅ | `room.ts` methods; no call sites in sync/UI grep |
| `app_id` on messages documented by SDK | ✅ | SDK README `message_received.app_id` — SiteGrid does not authorize on it |

---

## Reliability and edge cases

| Claim | Status | Evidence |
|-------|--------|----------|
| Join retries and timeouts | ✅ | `room.ts` constants `JOIN_RETRY_MS`, `JOIN_TIMEOUT_MS` |
| Peer loss grace period 20 s | ✅ | `PEER_LOST_GRACE_MS` in `room.ts` |
| SDK ACK/retry configured | ✅ | `runtime.ts` `reliability` |
| Panic delivery failures not shown in UI | ✅ | No `message_failed` handler in `SiteApp.tsx` |

---

## Optional / ancillary components

| Claim | Status | Evidence |
|-------|--------|----------|
| `MeshRelaySession` exists for relay-only demos | ✅ | `src/mesh/relaySession.ts` |
| Relay hook not in main App | ✅ | Grep: only `useMeshRelay.ts` + `index.ts` export |
| README mentions optional relay phone | ✅ | `README.md` |

---

## Platform / deployment

| Claim | Status | Evidence |
|-------|--------|----------|
| Android runtime Bluetooth permission request | ✅ | `src/mesh/permissions.ts` |
| iOS Bluetooth usage strings in project | ❌→⚠️ | **Not in** `ios/SiteGrid/Info.plist` — article qualifies as gap |
| M1 three-device smoke test complete | ⚠️ | Implementation plan: checkbox **open** for pod/mesh smoke test |
| Production-ready | ❌ | Not claimed in article; demo PIN and open smoke test |

---

## Licensing

| Claim | Status | Evidence |
|-------|--------|----------|
| App MIT-0 | ✅ | `README.md` |
| SDK AGPL-3.0-only or commercial | ✅ | `README.md`, SDK `README.md` |
| Commercial license doc on GitHub | ✅ | SDK `LICENSE-COMMERCIAL.md` linked via GitHub path in article |

---

## URLs and external references

| Claim | Status | Evidence |
|-------|--------|----------|
| npm package URL | ✅ | `package-lock.json` resolved URL |
| GitHub Offline-Protocol/offline-protocol-sdk | ✅ | SDK `README.md` links |
| offlineprotocol.com in CTA | 🔍 | **Not** in SiteGrid repo; omitted from primary CTA |

---

## Intentionally excluded claims (no evidence)

- Specific latency, throughput, or battery benchmarks  
- Maximum peer count tested in production  
- GPS or real positioning system integration  
- Internet fallback when BLE unavailable (internet disabled)  
- Guaranteed panic delivery to foreman  
- App Store / Play Store deployment status  

---

## Reviewer sign-off (template)

| Reviewer role | Date | Notes |
|---------------|------|-------|
| Principal engineer | | |
| SDK maintainer | | Confirm DataStore CRDT wording |
| Legal / licensing | | AGPL CTA wording |
| Technical writer | | |