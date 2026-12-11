import { useState } from "react";
import { CodePanel } from "../components/CodePanel";
import { SectionHeading } from "../components/SectionHeading";
import { publishWorkspaceChanged } from "@contracts";

export function OverviewPage() {
  return (
    <>
      <SectionHeading
        eyebrow="LEARN BY EXPLORING"
        title="Microfrontend Architecture Lab"
        description="A small enterprise-style platform that demonstrates how a host application composes independently built frontend domains."
      />
      <div className="stat-grid">
        <article className="stat-card"><span className="stat-label">APPLICATIONS</span><strong>04</strong><small>1 host + 3 remotes</small></article>
        <article className="stat-card"><span className="stat-label">REMOTE DOMAINS</span><strong>03</strong><small>Analytics, Campaigns, Journeys</small></article>
        <article className="stat-card"><span className="stat-label">INTEGRATION</span><strong>Runtime</strong><small>Webpack 5 Module Federation</small></article>
        <article className="stat-card"><span className="stat-label">COMMUNICATION</span><strong>Events</strong><small>Explicit workspace event contract</small></article>
      </div>
      <section className="panel">
        <div className="panel-heading"><div><span className="eyebrow">SYSTEM MAP</span><h2>One experience, multiple builds</h2></div><span className="status-pill status-live">DEMO TOPOLOGY</span></div>
        <div className="architecture-map">
          <div className="map-node map-host"><span className="node-kicker">HOST · :3000</span><strong>Platform Shell</strong><small>Navigation · Layout · Top-level routes · Workspace context</small></div>
          <div className="map-connector"><span>loads exposed modules at runtime</span></div>
          <div className="map-remotes">
            <div className="map-node map-remote"><span className="node-kicker">REMOTE · :3001</span><strong>Analytics</strong><small>Metrics and reports</small></div>
            <div className="map-node map-remote"><span className="node-kicker">REMOTE · :3002</span><strong>Campaigns</strong><small>Campaign operations</small></div>
            <div className="map-node map-remote"><span className="node-kicker">REMOTE · :3003</span><strong>Journey Builder</strong><small>Workflow canvas</small></div>
          </div>
          <div className="map-footnote">Each remote is a separate Webpack build. The shell consumes the remoteEntry.js container.</div>
        </div>
      </section>
      <div className="two-column">
        <section className="panel"><span className="eyebrow">HOW TO USE THIS LAB</span><h2>Follow the architecture</h2><ol className="number-list"><li>Open Architecture to understand the host/remote boundary.</li><li>Open Module Federation to inspect the actual Webpack configuration.</li><li>Change the workspace in the header and watch remote pages update.</li><li>Stop a remote server to observe the host's error boundary.</li></ol></section>
        <section className="panel panel-tint"><span className="eyebrow">IMPORTANT SCOPE NOTE</span><h2>What this project is</h2><p>A client-side React + TypeScript demonstration using Webpack 5 Module Federation. It is deliberately framework-neutral so the federation mechanics remain visible.</p><p className="muted">It is not a production authentication system, backend, or drop-in Next.js SSR integration.</p></section>
      </div>
    </>
  );
}

export function ArchitecturePage() {
  return (
    <>
      <SectionHeading title="Architecture and boundaries" description="The host owns the global experience. Remotes own business capabilities. The contract between them should stay smaller than the applications themselves." />
      <section className="panel">
        <div className="panel-heading"><div><span className="eyebrow">COMPOSITION MODEL</span><h2>Host and remote responsibilities</h2></div></div>
        <div className="responsibility-grid">
          <div className="responsibility-card host-card"><span className="node-kicker">HOST / SHELL</span><h3>Platform responsibilities</h3><ul><li>Global layout and navigation</li><li>Top-level route ownership</li><li>Session bootstrap and user context</li><li>Workspace selection</li><li>Remote loading and fallback UI</li><li>Platform-wide observability hooks</li></ul></div>
          <div className="responsibility-card remote-card"><span className="node-kicker">REMOTE APPLICATION</span><h3>Domain responsibilities</h3><ul><li>Domain pages and workflows</li><li>Domain-specific data fetching</li><li>Local interaction state</li><li>Domain validation and UI logic</li><li>Remote-owned tests and release</li><li>Documented integration contract</li></ul></div>
        </div>
      </section>
      <section className="panel"><span className="eyebrow">BOUNDARY RULE</span><h2>Share capabilities, not implementation details</h2><p>A remote should not reach into another remote's component tree or import its private store. Prefer stable public modules, route ownership, and explicit events for the small amount of cross-domain communication that is unavoidable.</p><div className="callout callout-good"><strong>Good boundary</strong><span>The host publishes “workspace changed”. Each remote decides how to refresh its own data.</span></div><div className="callout callout-bad"><strong>Fragile boundary</strong><span>The host imports a remote's internal Redux slice and mutates its state directly.</span></div></section>
      <section className="panel"><span className="eyebrow">ROUTE OWNERSHIP</span><h2>Delegate by domain prefix</h2><div className="route-tree"><div className="route-root">Host router</div><div className="route-children"><div><b>/analytics/*</b><span>Analytics remote</span><small>/overview · /reports · /insights</small></div><div><b>/campaigns/*</b><span>Campaigns remote</span><small>/all · /scheduled · /drafts</small></div><div><b>/journeys/*</b><span>Journey Builder remote</span><small>/builder · /templates</small></div></div></div><p className="muted">This demo uses a lightweight History API router in the shell. A production system can use a router, but it still needs an explicit route ownership contract.</p></section>
    </>
  );
}

export function ModuleFederationPage() {
  const remoteConfig = `new ModuleFederationPlugin({\n  name: "shell",\n  remotes: {\n    analytics: "analytics@http://localhost:3001/remoteEntry.js",\n    campaigns: "campaigns@http://localhost:3002/remoteEntry.js",\n    journeys: "journeys@http://localhost:3003/remoteEntry.js",\n  },\n  shared: {\n    react: { singleton: true, requiredVersion: "^18.3.1" },\n    "react-dom": { singleton: true, requiredVersion: "^18.3.1" },\n  },\n});`;
  const consumeConfig = `const AnalyticsPage = React.lazy(\n  () => import("analytics/AnalyticsPage")\n);\n\n<Suspense fallback={<LoadingState />}>\n  <AnalyticsPage />\n</Suspense>`;
  return (
    <>
      <SectionHeading title="Module Federation" description="Webpack Module Federation lets one build expose modules and another build consume them at runtime. It provides the loading mechanism; your architecture still defines ownership and contracts." />
      <div className="notice"><strong>Terminology:</strong> a remote exposes modules through a container entry (commonly remoteEntry.js). The host maps a request name to that container and imports an exposed module asynchronously.</div>
      <section className="panel"><span className="eyebrow">THE FEDERATION CONTRACT</span><h2>Expose → locate → consume</h2><div className="step-grid"><div><span>01</span><h3>Expose</h3><p>Analytics publishes <code>./AnalyticsPage</code> from its own build.</p></div><div><span>02</span><h3>Locate</h3><p>The host maps <code>analytics</code> to a remoteEntry.js URL.</p></div><div><span>03</span><h3>Consume</h3><p>The host imports <code>analytics/AnalyticsPage</code> asynchronously.</p></div></div></section>
      <CodePanel label="apps/shell/webpack.config.cjs · host configuration" language="javascript" code={remoteConfig} />
      <CodePanel label="apps/shell/src/App.tsx · lazy remote consumption" language="tsx" code={consumeConfig} />
      <section className="panel"><span className="eyebrow">SHARED DEPENDENCIES</span><h2>Why React is shared as a singleton</h2><p>React relies on shared runtime state between the renderer and component code. Accidentally loading incompatible duplicate React instances can cause invalid hook call errors. A singleton share configuration expresses the intention to reuse one compatible instance in the share scope.</p><p className="muted">Singleton does not magically solve compatibility. Align package versions, define the required range, test upgrades, and decide what should not be shared.</p></section>
      <section className="panel"><span className="eyebrow">FAILURE MODE</span><h2>Remote availability is a runtime concern</h2><p>The host can compile successfully while a remote URL is unavailable at runtime. This lab wraps each remote in an error boundary and displays a useful fallback. Production systems should add monitoring, retry policy where appropriate, versioned deployment manifests, and a deliberate rollback strategy.</p></section>
    </>
  );
}

export function CommunicationPage() {
  const [customWorkspace, setCustomWorkspace] = useState("Research Workspace");
  const [published, setPublished] = useState(false);
  const publish = () => {
    const name = customWorkspace.trim();
    if (!name) return;
    publishWorkspaceChanged({ workspaceId: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), workspaceName: name });
    setPublished(true);
  };
  const eventCode = `// Host: publish a small, versionable integration event\nwindow.dispatchEvent(\n  new CustomEvent("platform:workspace-changed", {\n    detail: { workspaceId, workspaceName },\n  })\n);\n\n// Remote: subscribe and clean up\nuseEffect(() => {\n  return subscribeToWorkspaceChanges(setWorkspace);\n}, []);`;
  return (
    <>
      <SectionHeading title="Cross-application communication" description="The demo uses a browser CustomEvent as a small integration contract. Try publishing a workspace change and open any remote page to see the shared context update." />
      <section className="panel"><span className="eyebrow">INTERACTIVE EVENT PUBLISHER</span><h2>Publish workspace context</h2><p>Enter a workspace name. The host writes a small context object to the browser and emits <code>platform:workspace-changed</code>. Remote pages subscribe to that event.</p><div className="inline-form"><input aria-label="Workspace name" value={customWorkspace} onChange={(event) => { setCustomWorkspace(event.target.value); setPublished(false); }} /><button className="button button-primary" onClick={publish}>Publish event</button></div>{published && <div className="inline-success">Event published. Open Analytics, Campaigns, or Journey Builder to inspect the updated context.</div>}</section>
      <CodePanel label="Simplified event contract" language="typescript" code={eventCode} />
      <section className="panel"><span className="eyebrow">CHOOSING A COMMUNICATION MECHANISM</span><h2>Use the lightest tool that fits</h2><div className="comparison-list"><div><b>URL / route state</b><span>Good for shareable navigation state, filters, and deep links.</span></div><div><b>Custom events</b><span>Good for low-frequency notifications across independently owned modules.</span></div><div><b>Versioned shared package</b><span>Good for stable types, event names, and common platform contracts.</span></div><div><b>Shared global store</b><span>Use sparingly. It can recreate tight coupling across remote boundaries.</span></div><div><b>Backend / event stream</b><span>Use when the communication must cross browser sessions, devices, or services.</span></div></div></section>
    </>
  );
}

export function AuthenticationPage() {
  return (
    <>
      <SectionHeading title="Authentication and authorization" description="A shared shell can coordinate session bootstrap and pass non-sensitive user context to remotes. Authorization must still be enforced by backend services." />
      <div className="notice notice-warning"><strong>Demo-only model:</strong> this project does not implement login, tokens, cookie handling, or real authorization. The diagram explains responsibilities; it is not a security implementation.</div>
      <section className="panel"><span className="eyebrow">REQUEST LIFECYCLE</span><h2>Identity context is not an access-control boundary</h2><div className="auth-flow"><div>Browser opens shell</div><i>↓</i><div>Shell restores session through trusted auth mechanism</div><i>↓</i><div>Shell resolves user + tenant context</div><i>↓</i><div>Remote requests protected backend resource</div><i>↓</i><div className="auth-backend">Backend validates identity, tenant, and permission</div><i>↓</i><div>Authorized response or 401 / 403</div></div></section>
      <section className="panel"><span className="eyebrow">SECURITY CHECKLIST</span><h2>Production considerations</h2><ul className="check-list"><li>Prefer secure, HttpOnly, appropriately scoped cookies for browser sessions where suitable.</li><li>Do not treat a user object supplied by the host as proof of identity.</li><li>Validate tenant and resource access on every protected backend request.</li><li>Do not store long-lived bearer tokens in localStorage by default.</li><li>Handle session expiry and 401 responses consistently across remotes.</li><li>Keep secrets and authorization decisions out of client bundles.</li><li>Define logout and session-revocation behavior across all applications.</li></ul></section>
    </>
  );
}

export function PerformancePage() {
  const code = `const RemotePage = React.lazy(\n  () => import("analytics/AnalyticsPage")\n);\n\n<RemoteBoundary remoteName="Analytics">\n  <Suspense fallback={<RemoteLoadingState />}>\n    <RemotePage />\n  </Suspense>\n</RemoteBoundary>`;
  return (
    <>
      <SectionHeading title="Performance and resilience" description="Remote boundaries can improve delivery autonomy, but they add network, runtime, and coordination costs. Measure the user experience instead of assuming federation is faster." />
      <div className="stat-grid"><article className="stat-card"><span className="stat-label">INITIAL LOAD</span><strong>Measure</strong><small>Shell + first remote + shared code</small></article><article className="stat-card"><span className="stat-label">NAVIGATION</span><strong>Measure</strong><small>Remote fetch and render latency</small></article><article className="stat-card"><span className="stat-label">RELIABILITY</span><strong>Measure</strong><small>Remote availability and fallback rate</small></article><article className="stat-card"><span className="stat-label">USER IMPACT</span><strong>Measure</strong><small>Core Web Vitals and task completion</small></article></div>
      <CodePanel label="Lazy loading with a failure boundary" language="tsx" code={code} />
      <section className="panel"><span className="eyebrow">OPTIMIZATION CHECKLIST</span><h2>Where to look first</h2><div className="performance-grid"><div><b>Network</b><p>Remote entry size, chunk count, caching headers, compression, CDN placement.</p></div><div><b>JavaScript</b><p>Shared dependency duplication, unused code, parse/execute cost, route-level splitting.</p></div><div><b>Runtime</b><p>React mount work, expensive effects, data waterfall, repeated initialization.</p></div><div><b>Resilience</b><p>Remote timeout, retry strategy, fallback UI, deploy rollback, error telemetry.</p></div></div></section>
      <section className="panel"><span className="eyebrow">A/B MEASUREMENT PLAN</span><h2>Compare the same user journey</h2><ol className="number-list"><li>Choose a representative route and realistic data volume.</li><li>Record baseline LCP, INP, CLS, JavaScript bytes, and route transition latency.</li><li>Run equivalent tests against the monolith and federated implementation.</li><li>Use repeated lab runs and field data; compare the 75th percentile for Core Web Vitals.</li><li>Document browser, network, device, cache state, and sample size.</li></ol></section>
    </>
  );
}

export function TradeoffsPage() {
  return (
    <>
      <SectionHeading title="Trade-offs and architecture decision" description="Microfrontends are a team and delivery architecture decision. The technology is only useful when it supports a real organizational or product need." />
      <section className="panel"><span className="eyebrow">BENEFIT VS COST</span><h2>Every capability has an operational price</h2><div className="tradeoff-grid"><div className="tradeoff-row"><b>Independent deployments</b><span className="benefit">Team autonomy</span><span className="cost">Release compatibility</span></div><div className="tradeoff-row"><b>Runtime composition</b><span className="benefit">Flexible integration</span><span className="cost">Runtime failures</span></div><div className="tradeoff-row"><b>Shared dependencies</b><span className="benefit">Reduced duplication</span><span className="cost">Version conflicts</span></div><div className="tradeoff-row"><b>Domain ownership</b><span className="benefit">Clear boundaries</span><span className="cost">Contract management</span></div><div className="tradeoff-row"><b>Independent development</b><span className="benefit">Parallel delivery</span><span className="cost">Integration testing</span></div><div className="tradeoff-row"><b>Lazy loading</b><span className="benefit">Smaller initial route</span><span className="cost">Navigation latency</span></div></div><div className="legend"><span className="benefit">Potential benefit</span><span className="cost">Potential cost</span></div></section>
      <section className="panel"><span className="eyebrow">DECISION GUIDE</span><h2>Start with a modular monolith unless the constraints say otherwise</h2><div className="decision-grid"><article><span className="decision-tag tag-start">START HERE</span><h3>Modular monolith</h3><p>One deployment, clear domain modules, enforced ownership, shared tooling. Usually the simplest starting point.</p></article><article><span className="decision-tag tag-consider">CONSIDER</span><h3>Microfrontends</h3><p>Multiple teams need genuine release autonomy, domain boundaries are stable, and the organization can own the runtime complexity.</p></article></div></section>
      <section className="panel panel-tint"><span className="eyebrow">DESIGN PRINCIPLE</span><h2>Optimize for team autonomy without fragmenting the user experience.</h2><p>Do not split a frontend just because the codebase is large. Split it when independently owned delivery boundaries solve a measurable organizational problem.</p></section>
    </>
  );
}
