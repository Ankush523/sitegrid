# SiteGrid Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship SiteGrid v1 as one React Native app with offline mesh-replicated `site` document, separate worker/foreman login, and production-grade role UIs.

**Architecture:** Pure domain layer; `src/sync` owns DataStore + flush; `src/mesh` wraps BLE group session; UI consumes `useSiteSession` hook. Foreman hosts MLS group; space id replicates document.

**Tech Stack:** React Native 0.82.1, React 19, TypeScript 5.8, `@offline-protocol/mesh-sdk` 0.31.x, AsyncStorage, react-native-svg, react-native-safe-area-context.

## Git workflow

After each milestone is complete, **commit all work for that milestone** with a message that names the milestone (e.g. `Milestone 1: foundation`) before starting the next milestone.

## Global Constraints

- No backend; no accounts; Bluetooth mesh is live sync path.
- Only `src/mesh/sdk.ts` imports `@offline-protocol/mesh-sdk`.
- Document name `site`; single doc per active site session.
- Messages only for panic/incident (not state).
- Phone-testable on ≥3 physical devices.

---

## M1 — Foundation (started)

- [x] RN 0.82 scaffold + mesh-sdk dependency
- [x] Design spec (`docs/superpowers/specs/2025-12-10-sitegrid-design.md`)
- [x] `src/mesh/sdk.ts` boundary + `data.enabled` protocol config
- [x] Domain types, codecs, selectors
- [x] `SiteRepository` + `SiteSessionProvider`
- [x] Worker + foreman login screens
- [x] Site join (foreman host / worker discover)
- [x] Worker ping + foreman/worker worker-map UI (initial)
- [ ] Pod install / on-device mesh smoke test (3 devices)

## M2 — Tasks

- [x] Seed/demo tasks optional; foreman create/assign
- [x] Worker filtered task list; status updates
- [x] Foreman full board

## M3 — Handover & tools

- [x] Handover append + shared list UI
- [x] Tool checkout/check-in on `tools` map

## M4 — Hazards & nearest

- [x] Hazard zone entries from floor/zone
- [x] Five nearest coworkers selector + UI

## M5 — Panic & polish

- [x] `sendMessage` panic to foreman
- [x] Floor plan visualization, motion, a11y pass

## M6 — Demo hardening

- [ ] Three-device demo script in README
- [ ] iOS pods script; typecheck in CI