import { useTranslation } from "@/i18n/translation";
import { useState } from "react";
import { Link } from "react-router";
import {
  FiArrowLeft,
  FiHeart,
  FiRotateCw,
  FiLayers,
  FiArrowUpRight,
  FiGitBranch,
  FiMessageCircle,
  FiBox,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import type { EmotionVector } from "@afterhours/matrix";
import { cn } from "@/utils/cn";
import { DEFAULT_EMOTION } from "@/features/matrix/defaults";
import EmotionPreview from "@/features/matrix/EmotionPreview";
import TransformationPreview from "@/features/matrix/TransformationPreview";
import SimilarityPreview from "@/features/matrix/SimilarityPreview";
import EmotionMatrixReadout from "@/components/matrix-dashboard/EmotionMatrixReadout";
import StateTransitionWorkbench from "@/components/matrix-dashboard/StateTransitionWorkbench";
import PerspectiveWorkbench from "@/components/matrix-dashboard/PerspectiveWorkbench";
import ProductionMatrixWorkbench from "@/components/matrix-dashboard/ProductionMatrixWorkbench";
import type { CoreMatrixModuleId } from "@/types/matrix-dashboard";

const workbenchModules: {
  id: CoreMatrixModuleId;
  label: string;
  icon: IconType;
  path: string;
}[] = [
  {
    id: "emotion",
    label: "Emotion Matrix",
    icon: FiHeart,
    path: "/world/quiet-room",
  },
  {
    id: "transformation",
    label: "Transformation",
    icon: FiRotateCw,
    path: "/world/lantern-lake",
  },
  {
    id: "similarity",
    label: "Similarity",
    icon: FiLayers,
    path: "/world/lantern-lake",
  },
  {
    id: "state-transition",
    label: "State Transition",
    icon: FiGitBranch,
    path: "/world/heartbreak-cafe",
  },
  {
    id: "perspective",
    label: "Perspective",
    icon: FiMessageCircle,
    path: "/world/midnight-square",
  },
  {
    id: "production",
    label: "Production",
    icon: FiBox,
    path: "/world/quiet-room/sanctuary",
  },
];

interface MatrixDashboardWorkbenchProps {
  activeModule: CoreMatrixModuleId;
}

export default function MatrixDashboardWorkbench({
  activeModule,
}: MatrixDashboardWorkbenchProps) {
  const { t: tr, label: localize } = useTranslation();
  const [emotion, setEmotion] = useState<EmotionVector>(DEFAULT_EMOTION);
  const active = workbenchModules.find((module) => module.id === activeModule)!;

  return (
    <section className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/matrix-dashboard"
          className="inline-flex items-center gap-2 text-sm text-starlight/60 hover:text-warm-light"
        >
          <FiArrowLeft />
          {tr("Back to Matrix Studio")}
        </Link>

        <Link
          to={active.path}
          className="inline-flex items-center gap-2 text-sm text-sage hover:text-starlight"
        >
          {tr("Explore in World")}
          <FiArrowUpRight />
        </Link>
      </div>

      <header
        className={cn(
          "rounded-3xl border border-lavender/20",
          "bg-linear-to-br from-panel to-midnight",
          "p-6 sm:p-9",
        )}
      >
        <h1 className="page-title">
          {localize(active.label)}
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-starlight/60">
          {tr("Experiment with mathematical inputs and observe their visual results in real time.")}
        </p>
      </header>

      <nav
        aria-label={tr("Matrix workbench")}
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6"
      >
        {workbenchModules.map((module) => {
          const Icon = module.icon;
          const selected = activeModule === module.id;

          return (
            <Link
              key={module.id}
              to={`/matrix-dashboard?module=${module.id}`}
              aria-current={selected ? "page" : undefined}
              className={cn(
                "flex min-h-12 min-w-0 items-center justify-center gap-2",
                "rounded-xl border px-3 py-3 text-center text-xs sm:text-sm",
                "transition-colors",
                selected
                  ? "border-lavender/30 bg-lavender/15 text-warm-light"
                  : "border-white/10 bg-panel/60 text-starlight/60 hover:bg-white/5",
              )}
            >
              <Icon size={17} className="shrink-0" aria-hidden />
              <span className="min-w-0 wrap-break-word">
                {localize(module.label)}
              </span>
            </Link>
          );
        })}
      </nav>

      {(
        activeModule === "emotion" ||
        activeModule === "transformation" ||
        activeModule === "similarity"
      ) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-panel/60 p-4">
          <div>
            <p className="text-xs text-starlight/50">{tr("Shared emotion vector")}</p>

            <p className="mt-1 font-mono text-sm text-lavender">
              [{emotion.map((value) => value.toFixed(2)).join(", ")}]
            </p>
          </div>

          <button
            type="button"
            onClick={() => setEmotion(DEFAULT_EMOTION)}
            className="rounded-lg border border-white/10 px-3 py-2 text-xs text-starlight/70 hover:bg-white/5"
          >
            {tr("Reset vector")}
          </button>
        </div>
      )}

      {activeModule === "emotion" && (
        <>
          <EmotionPreview
            emotion={emotion}
            onEmotionChange={setEmotion}
            className="min-w-0"
          />

          <EmotionMatrixReadout emotion={emotion} />
        </>
      )}

      {activeModule === "transformation" && (
        <TransformationPreview emotion={emotion} className="min-w-0" />
      )}

      {activeModule === "similarity" && (
        <SimilarityPreview
          emotion={emotion}
          showDiscovery={false}
          className="min-w-0"
        />
      )}

      {activeModule === "state-transition" && (
        <StateTransitionWorkbench />
      )}

      {activeModule === "perspective" && (
        <PerspectiveWorkbench />
      )}

      {activeModule === "production" && (
        <ProductionMatrixWorkbench />
      )}
    </section>
  );
}
