# Building a Serverless Construction Site Board on Bluetooth Mesh

**Subtitle:** SiteGrid shows how to replicate tasks, crew locations, and handover notes across worker phones and a foreman tablet without a cloud backend, using the Offline Mesh Protocol SDK for React Native.

---

## Introduction

Picture a basement pour at a new hospital wing. Concrete trucks are moving. The foreman needs to know which zones are occupied, who holds the laser level, and whether the rebar crew finished the south wall. Cell service is spotty. The job trailer might not have Wi‑Fi yet. A SaaS dashboard that only works online does not help the people standing on mud and rebar.

**SiteGrid** is a sample React Native app built for exactly that kind of moment. Workers and a foreman share one live site board from their own devices. There is no API server, no login service, and no sync backend in the architecture. Instead, each phone and tablet keeps a copy of the same structured document and exchanges updates over **Bluetooth Low Energy (BLE)** using [**@offline-protocol/mesh-sdk**](https://www.npmjs.com/package/@offline-protocol/mesh-sdk).

If you have not worked with **Offline Protocol** before, think of the SDK as a native mesh stack for React Native: it discovers nearby peers, encrypts traffic with **MLS** (Messaging Layer Security, the same family of standards used for modern group encryption), routes packets across multiple hops when you enable relay, and can replicate **CRDT-backed documents** through its **DataStore** API. SiteGrid does not reimplement any of that. It configures the SDK, hosts a session from the foreman tablet, and maps workforce features onto one replicated doc named `site`.

The foreman creates an MLS **group** when the site session starts. That group's id becomes the DataStore **space id**, so everyone in the group replicates the same `site` document. Panic alerts are different: they ride on encrypted mesh messages at **critical** priority and never touch the document. That split is deliberate, and we will follow it through the code.

This post explains what SiteGrid is for, how the layers fit together, and where each SDK call lives so you can copy the patterns into your own offline-first app.

---

## Editorial note: headline alternatives

Publication title selected: **Building a Serverless Construction Site Board on Bluetooth Mesh**

Other options considered: *One Replicated Document, Zero Servers*; *How We Sync a Foreman Tablet and Worker Phones Without the Internet*; *MLS Groups and CRDT Documents on BLE*; *Offline-First Workforce Coordination with the Mesh SDK*.

---

## The problem we are solving

Most mobile apps are written as thin clients. They assume HTTP reachability, token refresh, and a database that lives in someone else's data center. That model works until the network is the weak link.

Construction and industrial sites fail that assumption in predictable ways. Radios die in steel decks. Greenfield jobs run months before permanent connectivity arrives. During incidents, shared backhaul gets congested. Some owners simply do not want operational telemetry leaving the fence line.

SiteGrid is scoped as a **local-first collaboration demo**, not a replacement for ERP or certified safety systems. It keeps a bounded dataset in sync across a small crew:

- task assignments and status,
- worker floor/zone pings (typed in, not GPS),
- tool checkout,
- hazard zone entry notes,
- shift handover lines.

The data must look the same on the foreman tablet and worker phones while people are in range. When someone walks out of BLE range, their phone should still accept edits. When they return, replicas should converge without forcing a manual refresh. Achieving that without a central writer pushes you toward **peer replication** (the SDK DataStore) plus a **mesh** that can still deliver bytes when direct links come and go.

---

## Introducing SiteGrid

One React Native project serves two roles. After a local login gate, everyone enters the same mesh session but sees different UI.

| Role | Intended device | What they do |
|------|-----------------|--------------|
| Foreman | Tablet | Start the site session (host). Manage tasks. View crew map and hazards. See panic banners. |
| Worker | Phone | Discover the tablet, join the MLS group. Update tasks, ping location, tools, handover. Send panic to the host. |

Authentication is **offline and demo-grade**. Workers store a display name, worker id, and default floor/zone in AsyncStorage. Foremen enter a site PIN; the demo build accepts `482910` (`src/auth/storage.ts`). Nothing here authenticates against a server.

Features map cleanly onto one document:

| Feature | Document area | Transport |
|---------|----------------|-----------|
| Task board | `tasks` map | DataStore |
| Worker locations | `workers` map | DataStore |
| Tools | `tools` map | DataStore |
| Hazards | `hazards` map | DataStore |
| Handover log | `handover` list | DataStore |
| Panic | (not stored) | `sendMessage` at critical priority |
| Floor plan SVG | reads `workers` / `hazards` | Local UI only |

The project README walks through a **three-device demo** (two workers, one foreman, optional relay phone) on physical hardware. Simulators are poor stand-ins for BLE mesh behavior; plan on real devices.

---

## Concepts the app actually uses

You do not need the entire mesh networking vocabulary to read SiteGrid. These are the pieces that appear in source:

| Idea | What SiteGrid does |
|------|---------------------|
| **BLE transport** | Enabled in protocol config. Primary path for discovery and payload delivery. |
| **Internet and other transports** | Turned off in `runtime.ts` (`internet`, `nostr`, `reticulum` disabled). Android may enable Wi‑Fi Direct in config, but the story is BLE-first. |
| **1:1 sessions** | Before group invites, the host primes encrypted sessions with joiners (`establishSecureSession`). |
| **MLS group** | Created by the foreman host. Membership gates who receives group traffic and which DataStore space you replicate. |
| **Relay hops (TTL 3)** | In group mode, `NearbyRoom` sets hop count to 3 so another device can forward packets (README's optional relay phone). |
| **DataStore** | App code calls `mapSet`, `listPush`, `flush`, `docJson`. The SDK merges replicas; SiteGrid encodes structs as JSON text. |
| **`data_changed` events** | UI listens and reloads the parsed document. |

SiteGrid uses the mesh for **two channels**:

1. **Shared document state** via DataStore (`site`).
2. **Urgent panic signals** via encrypted messages, handled in React state on the foreman screen.

It is not a general-purpose chat product. The custom `NearbyRoom` class is a thin session layer for host/join and envelopes, not a message timeline.

---

## Architecture overview

The design spec sets a hard rule: **`src/mesh/sdk.ts` is the only file that imports `@offline-protocol/mesh-sdk`**. Every other module imports from `src/mesh` or that facade. That keeps AGPL/commercial licensing boundaries explicit and gives you one place to mock the native bridge in tests.

```
App.tsx          → auth boot, role gate, worker/foreman login
SiteApp.tsx      → mesh hook, join screen gate, panic listener, data_changed tick
SiteSessionProvider → document state, repository, flush throttle (only after join)
NearbyRoom       → OfflineProtocol lifecycle, MLS group, MeshServices discovery
SiteRepository   → DataStore reads/writes for the site document
```

At runtime the **`OfflineProtocol` instance inside `NearbyRoom` must be running** with `data.enabled: true` for mesh replication to carry DataStore deltas. Application code also constructs a `DataStore` object (`new DataStore()` in `SiteSessionProvider`). That class is a thin JavaScript wrapper around the same native module; it is not a second database. Think of it as the API surface for document edits while the protocol handles radio, encryption, and sync.

```mermaid
flowchart TB
  subgraph Entry["App entry"]
    APP[App.tsx auth]
    SA[SiteApp.tsx]
  end

  subgraph UI["Presentation"]
    WH[WorkerHomeScreen]
    FH[ForemanHomeScreen]
    JS[SiteJoinScreen]
  end

  subgraph Sync["Sync"]
    SSP[SiteSessionProvider]
    SR[SiteRepository]
    DSAPP[DataStore JS instance]
  end

  subgraph Mesh["Mesh adapter"]
    UNR[useNearbyRoom]
    NR[NearbyRoom]
    RT[bluetoothMeshProtocolConfig]
    SDKF[sdk.ts facade]
  end

  subgraph Native["SDK native bridge"]
    OP[OfflineProtocol]
    MS[MeshServices]
    DSENG[DataStore replication]
  end

  subgraph Domain["Domain"]
    TYPES[types codecs selectors]
  end

  APP --> SA
  SA --> JS
  SA --> SSP
  SSP --> WH
  SSP --> FH
  JS --> UNR
  SSP --> SR
  SSP --> UNR
  SR --> DSAPP
  UNR --> NR
  NR --> RT
  NR --> SDKF
  SR --> SDKF
  SDKF --> OP
  SDKF --> MS
  DSAPP --> DSENG
  OP --> DSENG
  WH --> TYPES
  FH --> TYPES
  SR --> TYPES
```

**Layer roles in one sentence each:**

- **UI** calls `useSiteSession()` for mutations and renders selectors from `src/domain`.
- **`SiteApp`** owns the mesh subscription, panic handling, and the gate that keeps users on the join screen until status is `hosting` or `connected`.
- **`SiteSessionProvider`** mounts only after that gate. It bootstraps the document for `mesh.groupId`, debounces flush, and exposes task/ping/tool helpers.
- **`NearbyRoom`** is the state machine for host, discover, join, peers, and MLS group adoption.
- **SDK** owns radio, MLS, reliability (ACK/retry), and CRDT merge inside native code.

---

## Implementation walkthrough

### 1. Facade and identifiers

```1:26:src/mesh/sdk.ts
/**
 * Sole import site for `@offline-protocol/mesh-sdk`.
 * Every other module must import mesh types and classes from here.
 */
import OfflineProtocol, {
  DataStore,
  MeshServices,
  MessagePriority,
  type ProtocolConfig,
  type ProtocolEvent,
  type DataValue,
} from '@offline-protocol/mesh-sdk';

export const SITEGRID_APP_ID = 'com.sitegrid.app';
export const SITE_DOCUMENT_ID = 'site';
```

`SITEGRID_APP_ID` scopes BLE discovery and stored mesh identity. Every device in the demo must use the same value. The document name is always `site`.

### 2. Protocol profile: offline on purpose

```26:58:src/mesh/runtime.ts
export function bluetoothMeshProtocolConfig(appId: string, relayHops: number): ProtocolConfig {
  const hops = Math.max(1, relayHops);
  const relay = hops > 1;
  return {
    appId,
    profile: 'default',
    transports: {
      ble: { enabled: true },
      wifiDirect: { enabled: Platform.OS === 'android', autoAccept: true },
      internet: { enabled: false },
      nostr: { enabled: false },
      reticulum: { enabled: false },
    },
    network: { initialTtl: hops },
    meshRelay: { maxTtl: hops, denseMaxTtl: hops },
    relay: relay
      ? { allowRelay: true, relayPriority: 'always' }
      : { allowRelay: false, relayPriority: 'never' },
    group: { relayEnabled: relay, relayBroadcastEnabled: relay },
    data: { enabled: true },
    encryption: { enabled: true, autoKeyExchange: true, storePending: true },
    reliability: {
      ack: { defaultTimeoutMs: relay ? 12_000 : 10_000 },
      retry: {
        maxRetries: 8,
        initialDelayMs: relay ? 400 : 300,
        maxDelayMs: relay ? 6000 : 5000,
        outboxMaxLifetimeMs: 180_000,
        pendingMessageMaxLifetimeMs: 180_000,
      },
    },
  };
}
```

Two flags matter for understanding SiteGrid:

- **`data.enabled: true`** turns on the replication machinery the DataStore API expects.
- **Relay settings when `relayHops > 1`** match the product story for a foreman, workers, and optionally a phone that only forwards traffic (`MeshRelaySession` in the repo, not wired into the main UI).

`NearbyRoom` passes **3 hops** when `group: true` (SiteGrid's mode) and **1 hop** for a plain star-shaped room without group replication.

### 3. `NearbyRoom`: session state machine

`src/mesh/room.ts` is the largest integration file. It keeps one `OfflineProtocol` per session, registers `on('all', onEvent)` before `start()`, and bumps a **generation** counter whenever `leave()` runs so async work from an old session cannot mutate state.

**Foreman `host()` flow:**

1. Request Android Bluetooth permissions (`permissions.ts`; iOS prompts when the stack starts).
2. Construct protocol, `start()`, initialize MLS if needed, poll `localAddress()` until the `off1…` address exists.
3. `meshCreateGroup(name)` and store returned `groupId`.
4. Advertise via `MeshServices.registerService` under `com.sitegrid.app-room`, embedding the human-readable session name in capabilities.
5. Auto-accept connection requests; for each peer, wait until `hasPendingKeyPackage`, then `meshInviteToGroup`.

**Worker `discover()` / `join()` flow:**

1. Enter `discovering`, reconcile BLE neighbors from topology plus `neighbor_discovered` events.
2. Throttle `discoverServices` (discovery is expensive on airtime).
3. Only show hosts you have a **direct** BLE link to, even if gossip mentions others farther away.
4. Send `sendConnectionRequest` after a short settle window; retry on a timer until accept or timeout.
5. When the SDK fires `group_member_added`, adopt `groupId` and move to `connected`.

Application payloads never hit the wire raw. `envelope.ts` wraps them as `{ t: 'app', d: payload }` with a **16 KiB** cap so a single JSON blob cannot starve the link. Housekeeping messages use `{ t: 'bye' }` and `{ t: 'group', id }`.

`sendRaw` documents an important SDK behavior: messages queue until the encrypted session exists, then retry with reliability settings from config.

### 4. React integration and the join gate

```25:57:src/app/SiteApp.tsx
  const mesh = useNearbyRoom({
    appId: SITEGRID_APP_ID,
    group: true,
    onMessage: (peerId, data) => {
      if (isPanicPayload(data)) {
        const id = `${data.at}-${peerId}`;
        setPanics(prev => [{ ...data, id, peerId }, ...prev.filter(p => p.id !== id)].slice(0, 8));
      }
    },
    onProtocolEvent: event => {
      if (event.type === 'data_changed' && event.doc_id === SITE_DOCUMENT_ID) {
        setDataTick(t => t + 1);
      }
    },
  });

  const joined = mesh.status === 'hosting' || mesh.status === 'connected';

  if (!joined) {
    return <SiteJoinScreen profile={profile} mesh={mesh} onSignOut={onSignOut} />;
  }
```

`useNearbyRoom` uses `useSyncExternalStore` so React renders track `NearbyRoom` snapshots without rewiring listeners on every render. It calls `leave()` on unmount, which matters if you navigate away from a session-aware screen in future variants.

Until `joined` is true, **`SiteSessionProvider` does not run**, so there is no document bootstrap during discovery. That prevents workers from calling `mapSet` before they share a `groupId` with the host.

Panic handling decodes envelope payloads in `onMessage`. Foreman UI uses `PanicBanner`; workers send via `sendCritical(mesh.hostId, …)` in `SiteSessionProvider`.

### 5. Bootstrapping and editing the `site` document

When `mesh.groupId` and connection status satisfy the provider, each peer runs:

```23:31:src/sync/siteRepository.ts
  async ensureDocument(): Promise<void> {
    await this.store.setInterest(this.spaceId, [SITE_DOCUMENT_ID]);
    await this.store.createDoc(this.spaceId, SITE_DOCUMENT_ID);
    await this.store.flush(this.spaceId, SITE_DOCUMENT_ID);
  }
```

`spaceId` is `mesh.groupId`. `setInterest` tells the native layer which doc ids to replicate inside that space.

Writes follow a consistent pattern in `SiteSessionProvider`:

1. Domain mutation (`setTask`, `setWorker`, `appendHandover`, …).
2. Schedule `flush` after **500 ms** to batch rapid UI edits.
3. `refresh()` loads `docJson`, then `parseSiteDocument` normalizes SDK layout quirks.

Workers also run a **12 second** interval that refreshes their own worker map entry while `ready` is true, so foreman views see fresh `lastPing` values.

The `ready` flag stays false until `ensureDocument` succeeds. Buttons such as "Update ping now" respect that (`disabled={!ready}` on the worker location screen).

### 6. Domain logic without native dependencies

`src/domain` holds types, JSON codecs, and selectors. For example, `nearestWorkers` ranks coworkers on the same floor using zone string distance, not BLE RSSI. That keeps behavior predictable in unit tests and avoids coupling map dots to radio physics.

### 7. Relay-only sample code

`MeshRelaySession` starts protocol with relay hops but skips service registration and room semantics. README mentions using a third phone as a forwarder. The hook `useMeshRelay` is exported but not mounted in `App.tsx`; treat it as a reference for field layouts where foreman and workers are not one hop apart.

---

## End-to-end workflow

**Scenario:** Worker B joins after the foreman seeded tasks. Worker A walks out of range, updates a task locally, and returns.

```mermaid
sequenceDiagram
  participant Foreman
  participant RoomF as NearbyRoom host
  participant Native as SDK native layer
  participant Worker
  participant RoomW as NearbyRoom member
  participant Provider as SiteSessionProvider

  Foreman->>RoomF: host displayName
  RoomF->>Native: start, meshCreateGroup
  Native-->>RoomF: groupId
  RoomF->>Native: registerService app-room

  Worker->>RoomW: discover, join hostId
  RoomW->>Native: sendConnectionRequest
  RoomF->>Native: acceptConnectionRequest
  RoomF->>Native: meshInviteToGroup
  Native-->>RoomW: group_member_added
  RoomW-->>Worker: status connected

  Foreman->>Provider: mount after joined
  Worker->>Provider: mount after joined
  Provider->>Native: setInterest, createDoc site
  Foreman->>Native: mapSet tasks via DataStore
  Provider->>Native: flush throttled
  Native-->>Foreman: data_changed site
  Provider->>Foreman: docJson to UI

  Note over Worker,Native: Worker A leaves BLE range
  Worker->>Native: mapSet task status, flush queued
  Note over Worker,Foreman: Worker A returns within mesh
  Native-->>Foreman: data_changed site
  Provider->>Foreman: merged task state in UI
```

**Panic path (parallel):** Worker taps Panic. `sendPanic` builds `{ t: 'panic', at, from, note }` and calls `sendCritical` toward `mesh.hostId`. Foreman `SiteApp` receives it in `onMessage` and renders `PanicBanner`. Nothing writes to the `site` document, so drills do not pollute task history.

---

## Engineering decisions worth copying

**Bind DataStore `spaceId` to the MLS `groupId`.** Encryption membership and document replication then describe the same cohort. SiteGrid refuses document setup until `groupId` exists, which prevents workers from forking a private doc by mistake.

**Keep one import boundary for the SDK.** Teams that ship proprietary apps on a dual-licensed SDK need clarity about what triggers distribution obligations. A facade file is a simple audit anchor.

**Store structured fields as JSON text inside CRDT maps.** The SDK's `DataValue` text nodes are the honest v1 model. SiteGrid's tolerant `parseSiteDocument` insulates UI from minor JSON shape differences between SDK versions.

**Debounce `flush`.** CRDT operations are cheap locally; radio is not. Five hundred milliseconds of batching is an app-side policy, not an SDK default.

**Route panic outside the CRDT.** Critical priority messages can jump ahead of bulk document traffic and avoid entangling safety UI with merge ordering. The tradeoff is intentional: panic history is ephemeral on receivers, not replicated.

**Let the foreman be the only host in UX.** The SDK makes the group creator an admin. SiteGrid never exposes host controls on worker login, which matches how field crews think about authority on site.

**Filter discovered hosts to direct neighbors.** Mesh gossip can advertise distant sessions you cannot join. SiteGrid tracks neighbor first-seen times and refuses join attempts until the link stabilizes, then retries.

---

## Reliability, security, and known limits

**Encryption and identity:** SiteGrid relies on the SDK for MLS and does not ship custom crypto. Peers are addressed as `off1…` strings from `localAddress()`. `NearbyRoom` exposes `sign` and `verify` helpers, but production flows in this repo do not use them yet.

**Authorization:** The foreman PIN only unlocks UI on that tablet. Any worker who completes mesh join can write to the shared document. Tightening that would mean SDK group roles (`meshSetMemberRole` is available but unused) or application-level validation, not the demo PIN alone.

**Bluetooth permissions:** Android explicitly requests scan/connect/advertise (or location on older releases). The checked-in iOS `Info.plist` does **not** yet include the `NSBluetoothAlwaysUsageDescription` strings the SDK README documents. Add them before TestFlight or App Store review.

**Link flapping:** Peers are not dropped on the first `neighbor_lost`; a 20 second grace timer reduces UI churn. Join requests retry until timeout (90 seconds in code).

**Panic delivery:** The SDK ACK/retry layer applies, but SiteGrid does not listen for `message_failed` to show user-facing errors.

**Scale and maturity:** Datasets are demo-sized. The implementation plan still has an open checkbox for a formal three-device mesh smoke test. Treat the app as a reference, not a certified safety product.

---

## What you can take into your own project

Facade the SDK if licensing matters. Configure transports explicitly when you want a lab demo that cannot silently fall back to internet sync. Model your product as one or few DataStore documents with stable ids, replicate them only inside MLS groups that match your trust boundary, and use message priorities for signals that should not wait on CRDT merge.

For React Native, the `NearbyRoom` plus `useSyncExternalStore` split is a practical pattern: imperative native events on one side, declarative UI on the other. Defensive parsing of `docJson` will save you pain across SDK upgrades.

To run SiteGrid locally: `npm install`, `npm run ios:pods`, deploy to physical devices, follow the README demo script with foreman PIN `482910`.

---

## Possible extensions (not shipped here)

Ideas that fit the current code but are not productized: a relay mode screen atop `useMeshRelay`, signed handover entries using `NearbyRoom.verify`, mesh roles to separate foreman write access, QR onboarding for site PINs, persistent panic logs, or leaning on Android Wi‑Fi Direct when BLE alone is insufficient.

---

## Conclusion

SiteGrid is a working answer to a narrow question: **how do you share a live operational board when the cloud is optional and the job site is not?** The application code is mostly session orchestration, document mapping, and role-specific UI. The heavy lifting lives in `@offline-protocol/mesh-sdk`: BLE mesh, MLS encryption, multi-hop relay, reliable messaging, and CRDT replication.

The design choices that make the demo teachable are the ones you can reuse: one document per site session, group id as replication space, host/join flows that mirror field roles, flush discipline on the app side, and a separate channel for panic. If you are evaluating the Offline Mesh Protocol SDK for industrial or field apps, this repository is meant to be read, run on hardware, and borrowed from.

---

## Resources

- **SiteGrid sources to read first:** `src/app/SiteApp.tsx`, `src/mesh/room.ts`, `src/sync/SiteSessionProvider.tsx`
- **npm:** [@offline-protocol/mesh-sdk](https://www.npmjs.com/package/@offline-protocol/mesh-sdk)
- **SDK repository and docs:** [github.com/Offline-Protocol/offline-protocol-sdk](https://github.com/Offline-Protocol/offline-protocol-sdk)
- **Licensing:** SiteGrid app code is MIT-0 per `README.md`. Embedding the SDK requires [AGPL-3.0-only or a commercial license](https://github.com/Offline-Protocol/offline-protocol-sdk/blob/main/LICENSE-COMMERCIAL.md).

---

*Based on the SiteGrid tree and `@offline-protocol/mesh-sdk` v0.31.0 pinned in `package-lock.json`.*