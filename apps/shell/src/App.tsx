import React, { Suspense, lazy, useEffect, useState } from "react";
import { publishWorkspaceChanged, getWorkspaceContext } from "@contracts";
import { RemoteBoundary } from "./components/RemoteBoundary";
import {
  ArchitecturePage,
  AuthenticationPage,
  CommunicationPage,
  ModuleFederationPage,
  OverviewPage,
  PerformancePage,
  TradeoffsPage,
} from "./pages/LocalPages";

const AnalyticsPage = lazy(() => import("analytics/AnalyticsPage"));
const CampaignsPage = lazy(() => import("campaigns/CampaignsPage"));
const JourneyBuilderPage = lazy(() => import("journeys/JourneyBuilderPage"));

type Route = { path: string; label: string; section: string; icon: string };
const routes: Route[] = [
  { path: "/overview", label: "Overview", section: "START HERE", icon: "⌂" },
  {
    path: "/architecture",
    label: "Architecture",
    section: "CONCEPTS",
    icon: "◫",
  },
  {
    path: "/module-federation",
    label: "Module Federation",
    section: "CONCEPTS",
    icon: "⬡",
  },
  {
    path: "/communication",
    label: "Communication",
    section: "CONCEPTS",
    icon: "⇄",
  },
  {
    path: "/authentication",
    label: "Auth & permissions",
    section: "CONCEPTS",
    icon: "◈",
  },
  {
    path: "/performance",
    label: "Performance",
    section: "CONCEPTS",
    icon: "⌁",
  },
  { path: "/tradeoffs", label: "Trade-offs", section: "CONCEPTS", icon: "⚖" },
  { path: "/analytics", label: "Analytics", section: "REMOTE APPS", icon: "▥" },
  { path: "/campaigns", label: "Campaigns", section: "REMOTE APPS", icon: "◉" },
  {
    path: "/journeys",
    label: "Journey Builder",
    section: "REMOTE APPS",
    icon: "⌘",
  },
];

const workspaceOptions = [
  { workspaceId: "ws-northstar", workspaceName: "Northstar Workspace" },
  { workspaceId: "ws-growth", workspaceName: "Growth Workspace" },
  { workspaceId: "ws-sandbox", workspaceName: "Sandbox Workspace" },
];

function RemoteLoading() {
  return (
    <div className="loading-panel">
      <span className="spinner" />
      <div>
        <strong>Loading remote module</strong>
        <small>
          Fetching the exposed module and initializing shared dependencies…
        </small>
      </div>
    </div>
  );
}

function RouteContent({ path }: { path: string }) {
  switch (path) {
    case "/architecture":
      return <ArchitecturePage />;
    case "/module-federation":
      return <ModuleFederationPage />;
    case "/communication":
      return <CommunicationPage />;
    case "/authentication":
      return <AuthenticationPage />;
    case "/performance":
      return <PerformancePage />;
    case "/tradeoffs":
      return <TradeoffsPage />;
    case "/analytics":
      return (
        <RemoteBoundary remoteName="Analytics">
          <Suspense fallback={<RemoteLoading />}>
            <AnalyticsPage />
          </Suspense>
        </RemoteBoundary>
      );
    case "/campaigns":
      return (
        <RemoteBoundary remoteName="Campaigns">
          <Suspense fallback={<RemoteLoading />}>
            <CampaignsPage />
          </Suspense>
        </RemoteBoundary>
      );
    case "/journeys":
      return (
        <RemoteBoundary remoteName="Journey Builder">
          <Suspense fallback={<RemoteLoading />}>
            <JourneyBuilderPage />
          </Suspense>
        </RemoteBoundary>
      );
    default:
      return <OverviewPage />;
  }
}

export default function App() {
  const [path, setPath] = useState(
    window.location.pathname === "/" ? "/overview" : window.location.pathname,
  );
  const [workspaceId, setWorkspaceId] = useState(
    getWorkspaceContext().workspaceId,
  );

  useEffect(() => {
    const handlePopState = () =>
      setPath(
        window.location.pathname === "/"
          ? "/overview"
          : window.location.pathname,
      );
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = (nextPath: string) => {
    if (nextPath !== path) window.history.pushState({}, "", nextPath);
    setPath(nextPath);
  };

  const activeRoute = routes.find((route) => route.path === path) ?? routes[0];
  const changeWorkspace = (nextId: string) => {
    setWorkspaceId(nextId);
    const nextContext =
      workspaceOptions.find((item) => item.workspaceId === nextId) ??
      workspaceOptions[0];
    publishWorkspaceChanged(nextContext);
  };

  const grouped = ["START HERE", "CONCEPTS", "REMOTE APPS"];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark">M</div>
          <div>
            <strong>Microfrontend Lab</strong>
            <span>ARCHITECTURE PLAYGROUND</span>
          </div>
        </div>
        <div className="workspace-mini">
          <span className="workspace-avatar">NW</span>
          <div>
            <strong>Northstar Platform</strong>
            <small>Engineering workspace</small>
          </div>
          <span className="chevron">⌄</span>
        </div>
        <nav className="side-nav" aria-label="Main navigation">
          {grouped.map((group) => (
            <div className="nav-group" key={group}>
              <span className="nav-label">{group}</span>
              {routes
                .filter((route) => route.section === group)
                .map((route) => (
                  <button
                    key={route.path}
                    className={`nav-item ${path === route.path ? "active" : ""} ${group === "REMOTE APPS" ? "remote-nav" : ""}`}
                    onClick={() => navigate(route.path)}
                  >
                    <span className="nav-icon">{route.icon}</span>
                    <span>{route.label}</span>
                    {group === "REMOTE APPS" && <i className="nav-dot" />}
                  </button>
                ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="pulse-dot" /> <span>4 dev servers expected</span>
          </div>
          <div className="profile-row">
            <div className="profile-avatar">FE</div>
            <div>
              <strong>Frontend Engineer</strong>
              <small>Demo environment</small>
            </div>
            <span className="more">···</span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>Platform</span>
            <b>/</b>
            <strong>{activeRoute.label}</strong>
          </div>
          <div className="topbar-actions">
            <label
              className="workspace-select-label"
              htmlFor="workspace-select"
            >
              WORKSPACE
            </label>
            <select
              id="workspace-select"
              value={workspaceId}
              onChange={(event) => changeWorkspace(event.target.value)}
            >
              {workspaceOptions.map((item) => (
                <option key={item.workspaceId} value={item.workspaceId}>
                  {item.workspaceName}
                </option>
              ))}
            </select>
            <span className="topbar-divider" />
            <span className="env-pill">
              <i /> LOCAL DEMO
            </span>
          </div>
        </header>
        <div className="page-container">
          <RouteContent path={path} />
        </div>
        <footer className="app-footer">
          <span>MICROFRONTEND ARCHITECTURE LAB</span>
          <span>
            Host :3000 · Analytics :3001 · Campaigns :3002 · Journeys :3003
          </span>
        </footer>
      </main>
    </div>
  );
}
