import { useTranslation } from "@/i18n/translation";
import { useState } from "react";
import { FiRotateCcw, FiArrowRight } from "react-icons/fi";
import {
  applyStateTransition,
  NARRATIVE_STATE_LABELS,
  type NarrativeState,
  type StateTransitionMatrix,
} from "@afterhours/matrix";
import { cn } from "@/utils/cn";
import { matrixService } from "@/services/matrix.service";
import MatrixReadout from "@/components/ui/MatrixReadout";
import MatrixVerification from "@/components/matrix-dashboard/MatrixVerification";

const INITIAL_STATE: NarrativeState = [0.6, 0.3, 0.1];
const CHOICES: {
  label: string;
  matrix: StateTransitionMatrix;
}[] = [
  {
    label: "Take a moment",
    matrix: [
      [0.8, 0.2, 0.1],
      [0.1, 0.7, 0.2],
      [0.1, 0.1, 0.7],
    ],
  },
  {
    label: "Reach out",
    matrix: [
      [0.5, 0.1, 0.2],
      [0.4, 0.8, 0.3],
      [0.1, 0.1, 0.5],
    ],
  },
  {
    label: "Find rest",
    matrix: [
      [0.4, 0.1, 0.1],
      [0.2, 0.5, 0.1],
      [0.4, 0.4, 0.8],
    ],
  },
];
const COLORS = ["bg-lavender", "bg-dusty-rose", "bg-sage"];

function StateBars({ title, state }: { title: string; state: NarrativeState }) {
  const { label: localize } = useTranslation();
  return (
    <div className="space-y-4 rounded-xl bg-midnight p-5">
      <h3 className="font-pixel text-xl text-warm-light">{title}</h3>

      {NARRATIVE_STATE_LABELS.map((label, index) => (
        <div key={label}>
          <div className="mb-2 flex justify-between text-sm">
            <span>{localize(label)}</span>
            <span>{(state[index] * 100).toFixed(1)}%</span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className={cn(
                "h-full rounded-full transition-[width]",
                "motion-reduce:transition-none",
                COLORS[index],
              )}
              style={{ width: `${state[index] * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function StateTransitionWorkbench() {
  const { label: localize, t: tr } = useTranslation();
  const [state, setState] = useState<NarrativeState>(INITIAL_STATE);
  const [selected, setSelected] = useState(0);
  const matrix = CHOICES[selected].matrix;
  const result = applyStateTransition(state, matrix);

  async function verify() {
    const remote = await matrixService.calculateStateTransition(state, matrix);

    return (
      JSON.stringify(remote.nextState) === JSON.stringify(result.nextState)
    );
  }

  return (
    <section className="min-w-0 space-y-5 rounded-2xl border border-white/10 bg-panel/80 p-5 sm:p-6">
      <h2 className="font-pixel text-2xl text-warm-light">
        Narrative State Simulator
      </h2>

      <div className="grid gap-2 sm:grid-cols-3">
        {CHOICES.map((choice, index) => (
          <button
            key={choice.label}
            type="button"
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
            className={cn(
              "rounded-xl border px-4 py-3 text-sm",
              selected === index
                ? "border-lavender/40 bg-lavender/15 text-lavender"
                : "border-white/10 bg-midnight hover:bg-white/5",
            )}
          >
            {localize(choice.label)}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StateBars title={tr("Current State")} state={state} />
        <StateBars title={tr("Next State")} state={result.nextState} />
      </div>

      <div className="rounded-xl bg-midnight p-4 text-center font-mono text-lavender">
        s′ = T × s
      </div>

      <div className="grid min-w-0 gap-3 lg:grid-cols-3">
        <MatrixReadout title={tr("Transition Matrix")} matrix={matrix} />

        <MatrixReadout
          title={tr("Current Vector")}
          matrix={state.map((value) => [value])}
        />

        <MatrixReadout
          title={tr("Result Vector")}
          matrix={result.nextState.map((value) => [value])}
        />
      </div>

      <div className="rounded-xl bg-sage/10 p-4 text-sm text-sage">
        {tr("Column sums: [")}{result.columnSums.map((v) => v.toFixed(2)).join(", ")}]
        <p>{tr("Total probability:")} {result.nextSum.toFixed(3)}</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setState(result.nextState)}
          className="inline-flex items-center gap-2 rounded-xl bg-lavender px-4 py-3 text-sm font-medium text-midnight"
        >
          {tr("Apply transition")} <FiArrowRight />
        </button>

        <button
          type="button"
          onClick={() => {
            setState(INITIAL_STATE);
            setSelected(0);
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm"
        >
          <FiRotateCcw /> {tr("Reset")}
        </button>
      </div>

      <MatrixVerification
        inputKey={JSON.stringify([state, matrix])}
        verify={verify}
      />
    </section>
  );
}
