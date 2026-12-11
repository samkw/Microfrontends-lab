import React from "react";

type Props = { children: React.ReactNode; remoteName: string };
type State = { hasError: boolean; message?: string };

export class RemoteBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error) {
    // In production, send this to your frontend observability platform.
    console.error(`[${this.props.remoteName}] failed to render`, error);
  }

  componentDidUpdate(previousProps: Props) {
    if (previousProps.remoteName !== this.props.remoteName && this.state.hasError) {
      this.setState({ hasError: false, message: undefined });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="remote-error panel">
          <span className="eyebrow">REMOTE UNAVAILABLE</span>
          <h2>{this.props.remoteName} could not be loaded</h2>
          <p>
            Check that its development server is running and that the remoteEntry.js
            URL is reachable. The shell remains available while this remote is down.
          </p>
          {this.state.message && <code>{this.state.message}</code>}
          <button className="button button-secondary" onClick={() => window.location.reload()}>
            Reload application
          </button>
        </section>
      );
    }
    return this.props.children;
  }
}
