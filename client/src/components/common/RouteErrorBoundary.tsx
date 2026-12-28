import { Component, type ReactNode } from "react";
import { Link } from "react-router";
import { FiAlertCircle, FiRefreshCw, FiArrowLeft } from "react-icons/fi";

import { cn } from "@/utils/cn";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class RouteErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
  };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <section
        role="alert"
        className={cn(
          "mx-auto grid min-h-80 max-w-xl place-items-center",
          "rounded-2xl border border-white/10 bg-panel p-6",
          "text-center sm:p-10",
        )}
      >
        <div>
          <FiAlertCircle
            size={40}
            className="mx-auto text-dusty-rose"
            aria-hidden
          />

          <h2 className="mt-5 font-pixel text-3xl text-warm-light">
            A quiet little interruption.
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-starlight/60">
            Something went wrong while opening this page. You can try again or
            return to the world.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              className="inline-flex items-center gap-2 rounded-xl bg-lavender px-4 py-3 text-sm text-midnight"
            >
              <FiRefreshCw /> Try again
            </button>

            <Link
              to="/world"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm"
            >
              <FiArrowLeft /> Back to World
            </Link>
          </div>
        </div>
      </section>
    );
  }
}
