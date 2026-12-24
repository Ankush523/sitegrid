# SiteGrid Blog — Recommended Visual Assets

Suggestions for the published article (`BLOG_ARTICLE.md`). Mermaid diagrams are already embedded in the article source; this document covers additional assets.

---

## 1. Layered architecture diagram (enhanced)

| Attribute | Detail |
|-----------|--------|
| **Placement** | Section “Architecture overview” (below or replace inline Mermaid for print/PDF) |
| **Communicates** | App.tsx → SiteApp → UI / Sync / Mesh; DataStore JS wrapper and OfflineProtocol both reach native replication; single `sdk.ts` import boundary |
| **Caption** | “SiteGrid layers: session code gates document sync until join completes; only `src/mesh/sdk.ts` imports the npm package.” |
| **Source** | Generate from Mermaid in `BLOG_ARTICLE.md` via Mermaid CLI or design tool; annotate with icons for Foreman tablet vs worker phones |

---

## 2. End-to-end sequence diagram (print quality)

| Attribute | Detail |
|-----------|--------|
| **Placement** | Section “End-to-end workflow” |
| **Communicates** | Host → discover → join → group invite → DataStore flush → `data_changed` |
| **Caption** | “Joining a site session binds mesh membership, MLS group adoption, and DataStore replication to the same `groupId`.” |
| **Source** | Export from embedded Mermaid sequence diagram |

---

## 3. Site join screen (worker)

| Attribute | Detail |
|-----------|--------|
| **Placement** | Section “Introducing SiteGrid” or “End-to-end workflow” (step: worker discovers foreman) |
| **Communicates** | Real UX for discovery list and Join action (`SiteJoinScreen.tsx`) |
| **Caption** | “Workers discover foreman tablets advertising the `com.sitegrid.app-room` BLE service.” |
| **Source** | **Capture required** — run app on physical device; no screenshots in repository |

---

## 4. Foreman task board + crew floor plan

| Attribute | Detail |
|-----------|--------|
| **Placement** | After introducing foreman features |
| **Communicates** | Dense foreman UI: tasks tab and SVG floor plan with worker dots (`ForemanHomeScreen`, `FloorPlan.tsx`) |
| **Caption** | “All views read the same replicated `site` document—no manual refresh.” |
| **Source** | **Capture required** — tablet screenshot after demo seed tasks + worker pings |

---

## 5. Mesh status badge / header

| Attribute | Detail |
|-----------|--------|
| **Placement** | Section on BLE mesh or reliability |
| **Communicates** | `MeshHeader` + `meshStatusLabel` states (waiting for peers, peer count) |
| **Caption** | “Mesh connectivity is surfaced from `NearbyRoom` snapshot state, not from cloud health checks.” |
| **Source** | Screenshot of header with “Mesh — N peers” |

---

## 6. Panic banner (foreman)

| Attribute | Detail |
|-----------|--------|
| **Placement** | Section distinguishing CRDT vs critical messages |
| **Communicates** | Panic is ephemeral UI state from `MessagePriority.Critical`, not document CRDT |
| **Caption** | “Panic alerts travel on the SDK message channel; they are not stored in the `site` document.” |
| **Source** | Screenshot after worker sends panic (`PanicBanner.tsx`) |

---

## 7. Code highlight card — protocol config

| Attribute | Detail |
|-----------|--------|
| **Placement** | “Under the hood” — Bluetooth-only profile |
| **Communicates** | `data.enabled`, internet disabled, relay hops |
| **Caption** | “SiteGrid’s BLE-first `ProtocolConfig` enables DataStore replication and 3-hop relay in group mode.” |
| **Source** | Syntax-highlighted excerpt from `src/mesh/runtime.ts` (lines 26–58); can match repo exactly |

---

## 8. Code highlight card — DataStore bootstrap

| Attribute | Detail |
|-----------|--------|
| **Placement** | Repository / sync section |
| **Communicates** | `setInterest` → `createDoc` → `flush` pattern |
| **Caption** | “Document replication starts after `groupId` is known.” |
| **Source** | `src/sync/siteRepository.ts` `ensureDocument()` |

---

## 9. Optional: three-device topology photo

| Attribute | Detail |
|-----------|--------|
| **Placement** | Introduction or demo CTA |
| **Communicates** | Physical demo layout (2 phones + tablet + optional relay) per README |
| **Caption** | “Three-device demo: foreman hosts, workers join, optional relay extends BLE hop count.” |
| **Source** | **Staging photo** — not in repo |

---

## 10. Optional: relay-only mode (future asset)

| Attribute | Detail |
|-----------|--------|
| **Placement** | “What’s next” or appendix |
| **Communicates** | `MeshRelaySession` as infrastructure node (code exists, UI not wired) |
| **Caption** | “A relay-only device can run `MeshRelaySession` without joining the site UI.” |
| **Source** | Diagram: Foreman ↔ Relay ↔ Worker; cite `src/mesh/relaySession.ts` |

---

## Asset production priority

1. **P0:** Architecture + sequence diagrams (from Mermaid)  
2. **P0:** Protocol config + DataStore code cards  
3. **P1:** Foreman crew + worker join screenshots (requires device demo)  
4. **P2:** Panic banner, topology photo, relay diagram  

---

## Accessibility notes for visuals

- Ensure floor plan and badges meet contrast guidelines (app uses amber on charcoal in `src/theme/tokens.ts`)  
- Provide alt text describing mesh state in words, not only color  
- For code cards, link to GitHub line anchors when publishing from a public repo