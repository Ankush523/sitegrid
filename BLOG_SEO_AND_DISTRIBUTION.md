# SiteGrid Blog — SEO and Distribution Package

Derived from `BLOG_ARTICLE.md` and verified repository facts.

---

## SEO package

| Field | Value |
|-------|--------|
| **SEO title** | Serverless Construction Site Board on Bluetooth Mesh \| SiteGrid + Offline Mesh SDK |
| **Meta description** | SiteGrid replicates tasks, crew locations, and handover notes across worker phones and a foreman tablet without a cloud backend. Learn how the Offline Mesh Protocol SDK uses MLS groups, CRDT DataStore, and BLE mesh in React Native. |
| **Primary keyword** | Offline Mesh Protocol SDK |
| **Secondary keywords** | Bluetooth mesh React Native, offline-first workforce app, MLS group messaging, CRDT DataStore, peer-to-peer construction app, serverless mobile sync, @offline-protocol/mesh-sdk |
| **Search intent** | Informational + commercial investigation — developers evaluating offline mesh SDKs and reference architectures for field workforce apps without cloud dependency |
| **Suggested URL slug** | `sitegrid-offline-mesh-sdk-construction-workforce` |
| **Suggested tags** | offline-first, mesh networking, React Native, BLE, MLS, CRDT, construction tech, peer-to-peer, Offline Protocol |
| **Suggested categories** | Engineering, Mobile Development, Developer Tools, Offline Infrastructure |

---

## Social distribution package

### 1. LinkedIn announcement post

Steel decks and basements do not wait for Wi‑Fi.

We published a technical deep dive on **SiteGrid**, a React Native construction workforce app that runs without a sync server. One replicated `site` document stays in step across worker phones and a foreman tablet over **Bluetooth mesh**, using Offline Protocol’s **Offline Mesh Protocol SDK** (`@offline-protocol/mesh-sdk`).

The article covers:

- MLS groups as the DataStore **space ID**
- How `NearbyRoom` hosts/joins sessions on BLE
- CRDT flushes vs critical **panic** messages
- Architecture diagrams and code paths you can reuse

Read the full post: [link to published article]

SDK: https://www.npmjs.com/package/@offline-protocol/mesh-sdk  
Docs: https://github.com/Offline-Protocol/offline-protocol-sdk

#OfflineFirst #ReactNative #Bluetooth #MeshNetworking #ConstructionTech

---

### 2. X announcement post

New engineering post: SiteGrid — a serverless construction site board on BLE mesh.

No cloud. One CRDT `site` doc. Foreman hosts an MLS group; workers join & replicate tasks, pings, tools, handover.

Inside: @offline-protocol/mesh-sdk integration, architecture, sequence flows.

[link]

npm: @offline-protocol/mesh-sdk

---

### 3. Short company newsletter introduction

**Headline:** Field apps without the field’s Wi‑Fi

**Body (2–3 sentences):**  
This month’s engineering story walks through **SiteGrid**, our React Native reference app for offline construction coordination. It shows how the **Offline Mesh Protocol SDK** combines BLE mesh, MLS encryption, and a replicated document store so crews can share tasks and location pings without a central server. If you are building offline-capable mobile products, the article includes architecture diagrams, SDK integration points, and lessons from the implementation.

**CTA:** Read the article → [link] · Explore the SDK → https://github.com/Offline-Protocol/offline-protocol-sdk

---

### 4. Medium publication description

SiteGrid demonstrates offline-first workforce coordination on construction sites: replicate tasks, crew locations, tools, and handover notes across phones and a foreman tablet using Bluetooth mesh—no backend required. This publication explores how the Offline Mesh Protocol SDK (MLS groups, DataStore CRDTs, and critical messaging) powers the implementation, with code-level detail for React Native developers.

---

### 5. Dev.to introduction

**Tags suggestion:** `#reactnative` `#offline` `#bluetooth` `#architecture` `#typescript`

**Lead paragraph for Dev.to front matter:**

> SiteGrid is a React Native demo app that syncs a shared construction “site board” over Bluetooth mesh with zero servers. In this post we dissect how it integrates `@offline-protocol/mesh-sdk`: protocol config, MLS group hosting, DataStore replication, and panic messages on a separate critical channel. Includes Mermaid diagrams and pointers into the real source files.

---

## Publishing checklist

- [ ] Add hero image (see `BLOG_VISUAL_ASSETS.md`)
- [ ] Confirm canonical URL on company blog
- [ ] Cross-post to Dev.to / Medium with canonical link
- [ ] Attach UTM parameters per channel for analytics
- [ ] Verify AGPL/commercial license mention in footer matches legal guidance