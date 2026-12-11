# Decision Guide: Should We Use Microfrontends?

## Start with the problem, not the framework

Before introducing runtime composition, answer:

1. Are multiple teams blocked by one frontend release train?
2. Can domain boundaries be defined without frequent cross-domain changes?
3. Do teams need and have the ability to own independent build, deployment, and on-call workflows?
4. Can the organization maintain compatibility contracts and integration tests?
5. Is there a plan for shared dependencies, remote failures, observability, and rollbacks?

If most answers are no, a modular monolith is likely a better starting point.

## Decision matrix

| Situation | Likely starting point |
|---|---|
| Small team, one product, one release train | Modular monolith |
| Large codebase but one team | Modular monolith + build optimization |
| Several domain teams with genuine independent release needs | Evaluate microfrontends |
| Need strong isolation between third-party content | Consider iframe sandboxing |
| Need framework-neutral embedded widgets | Consider Web Components |

## Costs to account for

- Additional network requests and runtime initialization.
- Shared dependency and compatibility policy.
- Remote deployment/version compatibility.
- Cross-app routing and context contracts.
- Integration test matrix and debugging complexity.
- Platform engineering and observability ownership.

## Decision principle

Adopt microfrontends only when the autonomy benefit outweighs the runtime and operational complexity. The objective is not maximum decomposition; it is sustainable ownership with a coherent user experience.
