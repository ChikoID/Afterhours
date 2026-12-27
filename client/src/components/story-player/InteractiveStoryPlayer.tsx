import { motion, useReducedMotion } from "motion/react";
import { FiCloudRain, FiCoffee } from "react-icons/fi";

const cafeImage = `${import.meta.env.BASE_URL}assets/world/heartbreak-cafe.png`;

import { StoryScene } from "@/components/story-player/StoryScene";
import { StoryChoiceList } from "@/components/story-player/StoryChoiceList";
import { StoryEndingScreen } from "@/components/story-player/StoryEndingScreen";
import StateVectorBars from "@/components/state-transition/StateVectorBars";
import { StateMatrixLens } from "@/components/state-transition/StateMatrixLens";

import { cn } from "@/utils/cn";
import type { StorySession } from "@/types/story-session";

interface InteractiveStoryPlayerProps {
  session: StorySession;
  busy?: boolean;
  blocked?: boolean;
  onChoose: (choiceId: StorySession["choices"][number]["id"]) => void;
  className?: string;
}

export function InteractiveStoryPlayer({
  session,
  busy = false,
  blocked = false,
  onChoose,
  className,
}: InteractiveStoryPlayerProps) {
  const reduceMotion = useReducedMotion();

  const isCompleted = session.status === "completed";

  const latestStep = session.history[session.history.length - 1];

  const previousState =
    latestStep?.stepNumber === session.stepCount &&
    latestStep.toNodeKey === session.currentNode.nodeKey
      ? latestStep.stateBefore
      : undefined;

  const sceneKey = [
    session.id,
    session.runNumber,
    session.stepCount,
    session.currentNode.nodeKey,
  ].join(":");

  return (
    <section
      aria-label="Interactive story player"
      className={cn(
        "overflow-hidden rounded-2xl border",
        "border-white/10 bg-slate-950/60",
        className,
      )}
    >
      {/* Story environment */}
      <div className="relative h-44 overflow-hidden sm:h-64">
        <img
          src={cafeImage}
          alt=""
          draggable={false}
          className="absolute inset-0 size-full object-cover object-center"
        />

        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-0",
            "bg-linear-to-t from-slate-950 via-slate-950/35 to-transparent",
          )}
        />

        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
          <div className="flex items-center gap-2 text-xs text-amber-200">
            <FiCoffee aria-hidden="true" />
            Heartbreak Café
          </div>

          <h2 className="mt-2 text-2xl font-semibold text-amber-100 sm:text-3xl">
            {session.story.title}
          </h2>

          <div className="mt-2 flex items-center gap-2 text-xs text-slate-300">
            <FiCloudRain aria-hidden="true" />
            Rainy night
          </div>
        </div>
      </div>

      <div className="grid gap-5 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        {/* Main story */}
        <motion.div
          key={sceneKey}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.3,
          }}
          className="min-w-0 space-y-5"
        >
          <StoryScene
            scene={session.currentNode}
            stepCount={session.stepCount}
          />

          {isCompleted ? (
            <StoryEndingScreen session={session} />
          ) : (
            <StoryChoiceList
              choices={session.choices}
              disabled={busy || blocked}
              onChoose={onChoose}
            />
          )}
        </motion.div>

        {/* Narrative state sidebar */}
        <aside
          className={cn(
            "h-fit space-y-5 rounded-xl border",
            "border-white/10 bg-white/5 p-4",
          )}
        >
          <div>
            <h3 className="text-sm font-medium text-violet-200">
              Narrative State
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Your choices shape the direction of this journey.
            </p>
          </div>

          <StateVectorBars
            state={session.state}
            previousState={previousState}
          />

          <div className="space-y-2 border-t border-white/10 pt-4">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Journey</span>

              <span className="text-slate-200">#{session.runNumber}</span>
            </div>

            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Choices made</span>

              <span className="text-slate-200">{session.stepCount}</span>
            </div>
          </div>

          <p
            role="status"
            className={cn(
              "text-xs",
              blocked
                ? "text-rose-300"
                : busy
                  ? "text-amber-200"
                  : "text-emerald-300",
            )}
          >
            {blocked
              ? "Reload progress before continuing."
              : busy
                ? "Updating your journey..."
                : "Last confirmed progress saved"}
          </p>
        </aside>
      </div>

      <div className="border-t border-white/10 p-4 sm:p-6">
        <details className="space-y-4">
          <summary
            className={cn(
              "cursor-pointer rounded-lg p-2",
              "text-sm font-medium text-violet-200",
              "focus-visible:outline-none",
              "focus-visible:ring-2 focus-visible:ring-violet-300",
            )}
          >
            Explore the Matrix Lens
          </summary>

          <StateMatrixLens
            key={`${session.id}:${session.runNumber}`}
            session={session}
          />
        </details>
      </div>
    </section>
  );
}
