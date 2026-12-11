# Microfrontend Architecture Lab

A hands-on, frontend-only learning repository that demonstrates **Microfrontend Architecture**, **Webpack 5 Module Federation**, runtime composition, remote application boundaries, cross-application events, routing ownership, dependency sharing, authentication responsibilities, performance considerations, and architectural trade-offs.

The repository contains one host application and three separately built remote applications. The host loads the remotes at runtime through Webpack Module Federation.

> **Scope:** This is a client-side React + TypeScript + Webpack 5 learning project. It deliberately avoids framework-specific SSR complexity so the Module Federation mechanics are visible. It is not a production authentication system, backend, or drop-in Next.js integration.

## What you will build and explore

- **Host / Shell** — global layout, navigation, top-level routes, workspace context, lazy loading, and remote error boundaries.
- **Analytics remote** — dashboard metrics, sample chart, and recent report activity.
- **Campaigns remote** — dummy campaign list and local filtering.
- **Journey Builder remote** — a small interactive workflow canvas.
- **Concept pages** — architecture boundaries, Module Federation configuration, cross-app communication, authentication, performance, and trade-offs.
- **Shared integration contract** — a tiny workspace context/event contract in `packages/contracts`.

## Architecture overview

```mermaid
flowchart TB
    U[Browser] --> H[Host / Shell :3000]
    H --> NAV[Layout and top-level routes]
    H --> CTX[Workspace context and event publisher]
    H --> A[Analytics remote :3001]
    H --> C[Campaigns remote :3002]
    H --> J[Journey Builder remote :3003]
    A --> API[(Illustrative backend boundary)]
    C --> API
    J --> API
```

Each application is a separate Webpack build. The host's Module Federation configuration maps a remote name to that remote's `remoteEntry.js` URL. The remote exposes a public module, and the host imports that module asynchronously.

The remote `exposes` entries use absolute paths derived from each remote config file (`path.resolve(__dirname, ...)`). This is intentional: Webpack otherwise resolves relative expose requests from its compiler context, which can default to the repository root when commands are started there.

## Repository structure

```text
microfrontend-architecture-lab/
├── apps/
│   ├── shell/
│   │   ├── public/index.html
│   │   ├── src/
│   │   │   ├── components/       # Remote error boundary and code panel
│   │   │   ├── pages/            # Host-owned concept pages
│   │   │   ├── App.tsx           # Shell navigation and route composition
│   │   │   ├── bootstrap.tsx     # React root (async federation boundary)
│   │   │   ├── index.tsx         # Dynamic bootstrap import
│   │   │   ├── remotes.d.ts      # TypeScript declarations for remote modules
│   │   │   └── styles.css        # Shared demo styling
│   │   └── webpack.config.cjs
│   ├── analytics/
│   │   ├── src/AnalyticsPage.tsx
│   │   └── webpack.config.cjs
│   ├── campaigns/
│   │   ├── src/CampaignsPage.tsx
│   │   └── webpack.config.cjs
│   └── journeys/
│       ├── src/JourneyBuilderPage.tsx
│       └── webpack.config.cjs
├── packages/contracts/src/index.ts
├── docs/
│   ├── ARCHITECTURE.md
│   ├── CONCEPTS.md
│   └── DECISION-GUIDE.md
├── scripts/clean.cjs
├── package.json
├── tsconfig.json
└── README.md
```

## Prerequisites

- Node.js 20 LTS or newer (Webpack CLI and Webpack Dev Server require a modern Node runtime).
- npm 10 or a compatible npm version.
- A terminal and code editor.

## Run locally

From the repository root:

```bash
npm install
npm run dev
```

This starts four development servers:

| Application | URL | Purpose |
|---|---|---|
| Host / Shell | http://localhost:3000 | Main platform UI |
| Analytics | http://localhost:3001/remoteEntry.js | Exposed Analytics container |
| Campaigns | http://localhost:3002/remoteEntry.js | Exposed Campaigns container |
| Journey Builder | http://localhost:3003/remoteEntry.js | Exposed Journey Builder container |

Open **http://localhost:3000**. The remote URLs serve federation container files, not standalone remote websites. Navigate to the remote pages from the host sidebar.

### Useful commands

```bash
npm run typecheck   # Type-check all apps and the shared contract
npm run build       # Build the shell and all three remote applications
npm run clean       # Remove generated dist folders
```

Each server can also be started separately:

```bash
npm run dev:shell
npm run dev:analytics
npm run dev:campaigns
npm run dev:journeys
```

## How Module Federation is wired

### 1. A remote exposes a module

For example, `apps/analytics/webpack.config.cjs` contains:

```js
new ModuleFederationPlugin({
  name: "analytics",
  filename: "remoteEntry.js",
  exposes: {
    "./AnalyticsPage": "./src/AnalyticsPage.tsx",
  },
  shared: {
    react: { singleton: true, requiredVersion: "18.3.1" },
    "react-dom": { singleton: true, requiredVersion: "18.3.1" },
  },
});
```

`name` identifies the remote container. `filename` names its container entry file. `exposes` defines the public modules other builds can consume. `shared` configures dependency sharing.

### 2. The host maps the remote name to its URL

The shell's `webpack.config.cjs` has:

```js
remotes: {
  analytics: "analytics@http://localhost:3001/remoteEntry.js",
  campaigns: "campaigns@http://localhost:3002/remoteEntry.js",
  journeys: "journeys@http://localhost:3003/remoteEntry.js",
}
```

The request key (`analytics`) is the import scope. The value uses the remote container global name before `@` and the remote entry URL after `@`.

### 3. The host consumes the module asynchronously

```tsx
const AnalyticsPage = React.lazy(
  () => import("analytics/AnalyticsPage")
);

<Suspense fallback={<RemoteLoading />}>
  <AnalyticsPage />
</Suspense>
```

The `import()` is an asynchronous module boundary. `React.lazy` integrates the Promise-based load with React rendering, while `Suspense` renders a loading state while the module is pending.

The host also wraps the remote in an error boundary. If a remote cannot be fetched or rendered, the host can display a fallback instead of losing the entire shell.

## Concepts demonstrated in the UI

| Concept | Where to explore it |
|---|---|
| Host vs remote responsibilities | Architecture |
| Runtime exposure and consumption | Module Federation |
| Shared React dependency | Module Federation |
| Top-level route ownership | Architecture and shell navigation |
| CustomEvent communication | Communication |
| Workspace context changes | Header workspace selector and Communication page |
| Authentication vs authorization | Auth & permissions |
| Lazy loading and remote failure UI | Performance and remote pages |
| Benefits vs operational costs | Trade-offs |
| Domain-owned dummy UI | Analytics, Campaigns, Journey Builder |

## Cross-application communication example

The host and remotes use a small shared contract in `packages/contracts/src/index.ts`:

- `WORKSPACE_CHANGED_EVENT` — stable event name.
- `WorkspaceContext` — typed payload shape.
- `publishWorkspaceChanged()` — updates the browser context and emits the event.
- `subscribeToWorkspaceChanges()` — subscribes and returns an unsubscribe function.
- `getWorkspaceContext()` — reads the latest context when a remote mounts after the event was published.

The host publishes the event when the workspace selector changes. Each remote owns its own local React state and subscribes to the event. This is intentionally a small contract rather than a shared global Redux/Zustand store.

For a production platform, version and document the event contract, validate payloads at runtime, define ownership, and consider whether URL state, a shared package, a backend API, or a durable event mechanism is more appropriate.

## Authentication and security

The Auth & permissions page is an architecture explanation only. No real authentication or authorization is implemented.

Important distinction:

- The host may bootstrap a session and provide presentation context to remotes.
- A remote may use that context to decide which UI to show.
- **The backend must independently authenticate requests and authorize access to the requested tenant and resource.** Hiding a button or route in the frontend is not a security control.

Do not put secrets in frontend bundles. Do not trust a user or role object merely because it came from the host. Define logout, session expiration, token/cookie handling, and tenant isolation deliberately.

## Performance and reliability

Microfrontends can enable independent delivery, but they can also add:

- More network requests and remote entry/chunk loading.
- Duplicate dependencies if sharing is misconfigured.
- More JavaScript parse and execution work.
- Remote availability and version compatibility risks.
- Additional monitoring and integration testing requirements.

Measure the same user journey before and after adopting the architecture. Track route load time, remote load failures, JavaScript bytes, LCP, INP, CLS, and user-visible navigation latency. Add caching, CDN configuration, timeouts, fallback UI, observability, and rollback plans where appropriate.

## Important limitations of this learning project

1. **No backend:** all metrics, campaigns, and workflow data are dummy data.
2. **No real authentication:** the UI explains the boundary; it does not issue or validate tokens.
3. **Client-side composition:** this uses React + Webpack 5 to demonstrate federation. It does not demonstrate Next.js SSR, Server Components, or server-side remote rendering.
4. **Development URLs are hard-coded:** production deployments should inject remote URLs from environment-specific configuration or a versioned manifest.
5. **Demo router:** the host uses the History API for simple route ownership. It is not intended to replace a full routing library in a production app.
6. **No production observability:** the error boundary logs to the console; wire it to a telemetry service for a real platform.
7. **Dependency versions:** React is shared as a singleton with a compatible required version. This does not remove the need for compatibility testing and coordinated upgrades.

## Troubleshooting

### A remote page shows “REMOTE UNAVAILABLE”

- Confirm all four development servers started successfully.
- Open the matching `http://localhost:300N/remoteEntry.js` URL directly. It should return JavaScript, not a 404 page.
- Check that the host URL and remote port match the relevant Webpack configuration.
- Check the browser console and Network tab for a script loading or CORS error.

### `ScriptExternalLoadError` or remote entry 404

The host cannot load the configured remote URL. Start the remote server, confirm its port, and verify `remoteEntry.js` is being served.

### Invalid hook call

Check for duplicate or incompatible React versions. The host and remotes should use compatible React and React DOM versions, and their Module Federation share configuration should be aligned.

### “Shared module is not available for eager consumption”

Keep the asynchronous bootstrap pattern: `index.tsx` dynamically imports `bootstrap.tsx`. Avoid eagerly rendering the application before the federation share scope is initialized.

### Port already in use

Stop the process using the port or update the matching `devServer.port` and host remote URL together.

## Suggested extensions

- Add a versioned remote manifest instead of hard-coded remote URLs.
- Add remote-level route registration and a real router.
- Add loading timeouts, retries, and remote health/availability monitoring.
- Add contract tests between the host and remotes.
- Add Playwright end-to-end tests for navigation and remote failure states.
- Add a backend and demonstrate tenant-aware API authorization.
- Compare a modular monolith with this federated setup using bundle and performance measurements.
- Explore a framework-specific integration separately if your target platform uses Next.js.

## References

- [Webpack Module Federation Plugin](https://webpack.js.org/plugins/module-federation-plugin/)
- [Webpack Module Federation concepts](https://webpack.js.org/concepts/module-federation/)
- [Webpack Dev Server configuration](https://webpack.js.org/configuration/dev-server/)
- [React `lazy`](https://react.dev/reference/react/lazy)
- [React `Suspense`](https://react.dev/reference/react/Suspense)

## Publish this repository to GitHub

1. Create an empty GitHub repository, for example `microfrontend-architecture-lab`.
2. Extract this ZIP and open the extracted folder in a terminal.
3. Initialize Git and commit the project:

```bash
git init
git add .
git commit -m "Initial microfrontend architecture lab"
git branch -M main
git remote add origin https://github.com/<your-username>/microfrontend-architecture-lab.git
git push -u origin main
```

4. Add a repository description such as: `A hands-on React + Webpack 5 Module Federation lab demonstrating microfrontend architecture, runtime composition, communication contracts, and trade-offs.`
5. In GitHub, enable Issues and add screenshots or a short demo GIF after running the project locally.

---

Built as a learning and portfolio project. Extend it, measure it, and document the trade-offs rather than presenting the demo as a production-ready platform.
