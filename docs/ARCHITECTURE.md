# Architecture Notes

## System context

The platform is composed of one host build and three remote builds. The host provides the application frame and owns top-level navigation. Remotes expose domain pages that the host loads at runtime.

```mermaid
flowchart TB
  Browser --> Shell[Host / Shell]
  Shell --> Layout[Global layout]
  Shell --> Routes[Top-level routes]
  Shell --> Context[Workspace context]
  Shell --> Analytics[Analytics remote]
  Shell --> Campaigns[Campaigns remote]
  Shell --> Journeys[Journey Builder remote]
```

## Ownership matrix

| Concern | Host | Remote | Backend |
|---|---|---|---|
| Global navigation | Owns | Consumes shell | — |
| Top-level route prefix | Owns | Implements child routes where needed | — |
| Domain UI | Avoids domain internals | Owns | — |
| Domain data fetching | Platform policy only | Owns or uses platform API client | Owns data access |
| Authentication bootstrap | Coordinates | Consumes minimal context | Validates identity |
| Authorization | UX hints only | UX hints only | Enforces access |
| Workspace selection | Owns selector and event | Reacts to event | Validates tenant on requests |
| Release lifecycle | Owns shell release | Owns remote release | Owns service release |

## Runtime loading sequence

```mermaid
sequenceDiagram
  participant User
  participant Shell
  participant Runtime as Webpack runtime
  participant Remote as Remote container
  User->>Shell: Navigate to /analytics
  Shell->>Runtime: import("analytics/AnalyticsPage")
  Runtime->>Remote: Load remoteEntry.js
  Remote-->>Runtime: Expose container interface
  Runtime->>Remote: Initialize shared scope and request module
  Remote-->>Runtime: Return exposed module factory
  Runtime-->>Shell: Resolve component module
  Shell-->>User: Render Analytics page
```

## Failure boundaries

The remote boundary is a runtime dependency. If remote JavaScript cannot be loaded, the shell should remain usable. The demo has an Error Boundary around each remote. Production systems should additionally define:

- Remote URL/version configuration and rollback semantics.
- Timeouts and retry budgets.
- Fallback or degraded experiences.
- Remote-load telemetry and release correlation.
- Contract and integration testing.

## Why the apps are plain React + Webpack

This repository demonstrates Webpack Module Federation without mixing it with framework-specific server rendering. Next.js introduces additional questions around SSR, server/client boundaries, routing, deployment topology, and framework support. Those should be evaluated against the exact Next.js and federation integration versions rather than inferred from a client-side Webpack example.
