import { Component, type ErrorInfo, type ReactNode } from "react";
import { ErrorFallback } from "./ErrorFallback";

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
  traceId: string;
}

/**
 * Catches render-time crashes anywhere below it and shows the 500 screen
 * instead of React unmounting the whole tree to a blank white page.
 *
 * Still a class: componentDidCatch has no hook equivalent.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null, traceId: "" };

  static getDerivedStateFromError(error: Error): State {
    // Short, readable, and enough to match a user's screenshot to a log line.
    const traceId = `MES-${Date.now().toString(36).toUpperCase()}`;
    return { error, traceId };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Nothing is wired to a reporting service yet, so at least make it findable
    // in the browser console rather than swallowing it.
    console.error("[ErrorBoundary]", this.state.traceId, error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return <ErrorFallback error={this.state.error} traceId={this.state.traceId} />;
    }
    return this.props.children;
  }
}
