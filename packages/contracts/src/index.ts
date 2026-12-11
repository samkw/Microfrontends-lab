/**
 * A deliberately small integration contract shared by the host and remotes.
 * In a larger platform this could become a versioned npm package.
 */
export const WORKSPACE_CHANGED_EVENT = "platform:workspace-changed";

export type WorkspaceContext = {
  workspaceId: string;
  workspaceName: string;
};

const DEFAULT_CONTEXT: WorkspaceContext = {
  workspaceId: "ws-northstar",
  workspaceName: "Northstar Workspace",
};

declare global {
  interface Window {
    __MICROFRONTEND_CONTEXT__?: WorkspaceContext;
  }
}

export function getWorkspaceContext(): WorkspaceContext {
  if (typeof window === "undefined") return DEFAULT_CONTEXT;
  return window.__MICROFRONTEND_CONTEXT__ ?? DEFAULT_CONTEXT;
}

export function publishWorkspaceChanged(context: WorkspaceContext): void {
  if (typeof window === "undefined") return;
  window.__MICROFRONTEND_CONTEXT__ = context;
  window.dispatchEvent(
    new CustomEvent<WorkspaceContext>(WORKSPACE_CHANGED_EVENT, {
      detail: context,
    })
  );
}

export function subscribeToWorkspaceChanges(
  listener: (context: WorkspaceContext) => void
): () => void {
  if (typeof window === "undefined") return () => undefined;

  const handleEvent = (event: Event) => {
    const customEvent = event as CustomEvent<WorkspaceContext>;
    listener(customEvent.detail);
  };

  window.addEventListener(WORKSPACE_CHANGED_EVENT, handleEvent);
  return () => window.removeEventListener(WORKSPACE_CHANGED_EVENT, handleEvent);
}
