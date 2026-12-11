# Concepts Guide

## 1. Microfrontends

A microfrontend is a way to structure a frontend product as multiple independently owned and potentially independently deployed frontend applications. A useful boundary usually follows a business capability or team ownership boundary—not arbitrary component size.

## 2. Host and remote

- **Host / shell:** provides the common experience and composes remote modules.
- **Remote:** owns a business domain and exposes a deliberate public surface.
- **Container entry:** a file such as `remoteEntry.js` that gives a consumer access to the remote container.
- **Exposed module:** a module intentionally made available to consumers.

## 3. Module Federation

Webpack's `ModuleFederationPlugin` configures builds to expose modules, consume remote modules, and share selected dependencies. It is a runtime module integration mechanism; it does not decide your domain boundaries, route ownership, authentication model, or team operating model.

### Key configuration properties

| Property | Meaning |
|---|---|
| `name` | Unique remote container name/global |
| `filename` | Generated container entry file |
| `exposes` | Public modules this build offers |
| `remotes` | Remote containers this build consumes |
| `shared` | Dependencies eligible for sharing |
| `singleton` | Requests one instance in the share scope |
| `requiredVersion` | Expected compatible version range |
| `strictVersion` | Enforces version constraints more strictly |

## 4. Dependency sharing

Sharing React is common because multiple React instances can cause runtime problems, including invalid hook call errors. However, singleton sharing creates version coordination requirements. Do not assume all dependencies should be shared: a small shared surface reduces coupling, but duplicated large libraries can increase bytes.

## 5. Cross-app communication

Prefer explicit and low-coupling contracts:

- URL state for navigable/shareable state.
- Custom events for low-frequency browser-local notifications.
- A versioned package for shared types and event names.
- Backend APIs or durable messaging for cross-session or cross-device coordination.

Avoid reaching into another remote's internal store or component tree.

## 6. Authentication vs authorization

Authentication establishes who the caller is. Authorization determines what that caller may access. The host can coordinate session state and give remotes minimal display context, but every protected backend operation must independently validate identity, tenant, and permissions.

## 7. Performance

Consider the full cost of the initial shell and the first useful remote, not only each app's independent bundle size. Measure JavaScript bytes, parse/execute time, remote entry and chunk requests, route transition latency, LCP, INP, and CLS. Use real-user telemetry as well as controlled lab tests.

## 8. Alternatives

- **Modular monolith:** one deployment with strict internal domain boundaries.
- **Route-based applications:** separate apps connected at navigation boundaries.
- **Web Components:** framework-neutral component contracts with their own lifecycle and styling considerations.
- **iframes:** stronger isolation but more complex sizing, communication, accessibility, and navigation integration.

No approach is universally best. Choose according to organizational autonomy, isolation, deployment needs, and operational maturity.
