import { Component, type ReactNode } from "react";
import { useDataStore } from "@/shared/store/dataStore";
import { Button } from "./Button";

/** Shows a way out instead of an empty page. */
export class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="mx-auto flex min-h-full max-w-md flex-col items-center justify-center gap-3 px-5 text-center">
        <h1 className="text-xl font-extrabold text-slate-800">
          Something went wrong
        </h1>
        <p className="text-sm text-slate-500">
          Load the page again. If that does not help, start the demo again: this
          removes what you added in this browser.
        </p>
        <Button block onClick={() => window.location.reload()}>
          Load the page again
        </Button>
        <Button
          block
          variant="secondary"
          onClick={() => {
            useDataStore.getState().startAgain();
            window.location.assign("/");
          }}
        >
          Start the demo again
        </Button>
      </div>
    );
  }
}
