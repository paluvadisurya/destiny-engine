import * as React from "react";

interface State {
  hasError: boolean;
}

/**
 * Keeps a stray render error from blanking the whole page. Offers a one-click
 * recovery that clears persisted state, since a corrupt localStorage payload is
 * the most likely cause in a client-only app.
 */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  handleReset = () => {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith("destiny."))
        .forEach((k) => localStorage.removeItem(k));
    } catch {
      // ignore
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
        <div className="board text-sm text-primary">system hiccup</div>
        <h1 className="serif text-4xl">Destiny stumbled.</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          Something rendered out of bounds. Clearing the local session usually
          sets things right. Your data never left this device.
        </p>
        <button
          type="button"
          onClick={this.handleReset}
          className="board rounded-full border border-primary/70 bg-background px-6 py-3 text-xs text-foreground glow-iris"
        >
          reset and reload
        </button>
      </div>
    );
  }
}
