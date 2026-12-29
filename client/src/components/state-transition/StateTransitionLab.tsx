import { useTranslation } from "@/i18n/translation";
import { FiGrid, FiRotateCcw, FiArrowRight } from "react-icons/fi";
import { cn } from "@/utils/cn";
import { useStateTransition } from "@/hooks/useStateTransition";
import StateVectorBars from "@/components/state-transition/StateVectorBars";
import TransitionCalculation from "@/components/state-transition/TransitionCalculation";
import MatrixDisplay from "@/components/matrix-lens/MatrixDisplay";

interface StateTransitionLabProps {
  slug: string;
  className?: string;
}

export default function StateTransitionLab({
  slug,
  className,
}: StateTransitionLabProps) {
  const { t: tr, label: localize } = useTranslation();
  const transition = useStateTransition(slug);

  return (
    <section
      className={cn(
        "space-y-5 rounded-3xl p-5 md:p-6",
        "border border-violet-300/15",
        "bg-slate-900/60",
        className,
      )}
    >
      <header>
        <h2 className="flex items-center gap-2 text-lg font-semibold text-violet-100">
          <FiGrid aria-hidden="true" />
          State Transition Lab
        </h2>

        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          {tr("Experiment with narrative states without changing your story progress.")}
        </p>
      </header>

      {transition.loading && (
        <p role="status" className="text-sm text-slate-400">
          {tr("Loading transition matrices...")}
        </p>
      )}

      {transition.error && (
        <div role="alert" className="space-y-2 text-sm text-rose-200">
          <p>{localize(transition.error)}</p>

          {!transition.lab && (
            <button
              type="button"
              onClick={transition.reload}
              className="underline"
            >
              {tr("Retry")}
            </button>
          )}
        </div>
      )}

      {transition.lab && transition.state && (
        <>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-medium text-slate-300">
              {tr("Current narrative state")}
            </h3>

            <button
              type="button"
              disabled={transition.calculating}
              onClick={transition.reset}
              className={cn(
                "inline-flex items-center gap-2",
                "rounded-lg border border-white/10",
                "px-3 py-2 text-xs text-slate-300",
                "hover:bg-white/5",
                "disabled:opacity-40",
              )}
            >
              <FiRotateCcw />
              {tr("Reset")}
            </button>
          </div>

          <StateVectorBars
            state={transition.state}
            previousState={transition.lastTransition?.previousState}
          />

          <div className="space-y-3">
            <h3 className="text-sm font-medium text-slate-300">
              {tr("Apply a transition")}
            </h3>

            {transition.lab.choices.map((choice) => (
              <button
                key={choice.id}
                type="button"
                disabled={!transition.canApply}
                onClick={() => void transition.applyChoice(choice.id)}
                className={cn(
                  "flex w-full items-center",
                  "justify-between gap-3",
                  "rounded-xl border p-4 text-left",
                  "border-violet-300/15",
                  "bg-violet-400/5",
                  "text-sm text-violet-100",
                  "hover:bg-violet-400/10",
                  "disabled:opacity-40",
                )}
              >
                {choice.label}

                <FiArrowRight aria-hidden="true" />
              </button>
            ))}

            {transition.calculating && (
              <p role="status" className="text-xs text-slate-400">
                {tr("Calculating next state...")}
              </p>
            )}

            {transition.limitReached && (
              <p className="text-xs text-slate-400">
                {tr("Reset the lab to continue experimenting.")}
              </p>
            )}
          </div>

          {transition.lastTransition ? (
            <TransitionCalculation result={transition.lastTransition} />
          ) : (
            <MatrixDisplay
              label={tr("Initial state")}
              matrix={transition.lab.initialState.map((value) => [value])}
            />
          )}

          {transition.history.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-slate-300">
                {tr("Transition history")}
              </h3>

              {transition.history.slice(-5).map((result, index) => (
                <div
                  key={
                    transition.history.length -
                    Math.min(transition.history.length, 5) +
                    index
                  }
                  className={cn(
                    "space-y-1 rounded-xl p-3",
                    "border border-white/10",
                    "bg-slate-950/30",
                  )}
                >
                  <p className="text-xs text-slate-200">{result.choiceLabel}</p>

                  <p className="font-mono text-xs text-violet-200">
                    [
                    {result.nextState
                      .map((value) => value.toFixed(3))
                      .join(", ")}
                    ]
                  </p>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
