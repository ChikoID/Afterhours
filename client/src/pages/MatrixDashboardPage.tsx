import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { motion, useReducedMotion } from "motion/react";

import {
  FiArrowLeft,
  FiArrowUpRight,
  FiHeart,
  FiRotateCw,
  FiLayers,
  FiGitBranch,
  FiMessageCircle,
  FiBox,
  FiRefreshCw,
} from "react-icons/fi";

import type { IconType } from "react-icons";

import { cn } from "@/utils/cn";
import { matrixService } from "@/services/matrix.service";
import MatrixDashboardWorkbench from "@/components/matrix-dashboard/MatrixDashboardWorkbench";

import type {
  CoreMatrixModuleId,
  MatrixModule,
  MatrixModuleId,
} from "@/types/matrix-dashboard";

function isCoreModule(
  id: string | null,
): id is CoreMatrixModuleId {
  return (
    id === "emotion" ||
    id === "transformation" ||
    id === "similarity" ||
    id === "state-transition" ||
    id === "perspective" ||
    id === "production"
  );
}

const moduleStyles: Record<
  MatrixModuleId,
  {
    icon: IconType;
    color: string;
    background: string;
  }
> = {
  emotion: {
    icon: FiHeart,
    color: "text-dusty-rose",
    background: "bg-dusty-rose/10",
  },
  transformation: {
    icon: FiRotateCw,
    color: "text-lavender",
    background: "bg-lavender/10",
  },
  similarity: {
    icon: FiLayers,
    color: "text-sage",
    background: "bg-sage/10",
  },
  "state-transition": {
    icon: FiGitBranch,
    color: "text-warm-light",
    background: "bg-warm-light/10",
  },
  perspective: {
    icon: FiMessageCircle,
    color: "text-lavender",
    background: "bg-lavender/10",
  },
  production: {
    icon: FiBox,
    color: "text-sage",
    background: "bg-sage/10",
  },
};

function MatrixModuleCard({ module }: { module: MatrixModule }) {
  const style = moduleStyles[module.id];
  const Icon = style.icon;
  const destination = isCoreModule(module.id)
    ? `/matrix-dashboard?module=${module.id}`
    : module.path;

  return (
    <Link
      to={destination}
      className={cn(
        "group flex h-full min-w-0 flex-col rounded-2xl",
        "border border-white/10 bg-panel/80 p-5 sm:p-6",
        "transition-colors hover:border-lavender/40",
      )}
    >
      <div className="flex items-center justify-between">
        <div
          className={cn(
            "grid size-12 place-items-center rounded-xl",
            style.background,
            style.color,
          )}
        >
          <Icon size={22} />
        </div>

        <FiArrowUpRight
          className={cn(
            "text-lg text-starlight/40",
            "transition-colors group-hover:text-warm-light",
          )}
        />
      </div>

      <p className="mt-5 text-xs text-starlight/50">{module.location}</p>

      <h2 className="mt-1 text-xl font-semibold text-starlight">
        {module.title}
      </h2>

      <p className={cn("mt-2 text-xs", style.color)}>{module.concept}</p>

      <p className="mt-3 flex-1 text-sm leading-relaxed text-starlight/65">
        {module.description}
      </p>

      <div
        className={cn(
          "mt-5 rounded-xl border border-white/5",
          "bg-midnight/80 px-3 py-4 text-center",
          "wrap-break-word font-mono text-sm",
          style.color,
        )}
      >
        {module.formula}
      </div>
    </Link>
  );
}

export default function MatrixDashboardPage() {
  const reduceMotion = useReducedMotion();
  const [searchParams] = useSearchParams();
  const activeModule = searchParams.get("module");

  const [modules, setModules] = useState<MatrixModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (isCoreModule(activeModule)) return;

    let cancelled = false;

    void matrixService
      .getModules()
      .then((result) => {
        if (!cancelled) {
          setModules(result);
        }
      })
      .catch((reason: unknown) => {
        if (cancelled) return;

        setError(
          reason instanceof Error
            ? reason.message
            : "Unable to load matrix modules.",
        );
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [attempt, activeModule]);

  function retry() {
    setLoading(true);
    setError("");
    setAttempt((previous) => previous + 1);
  }

  if (isCoreModule(activeModule)) {
    return (
      <MatrixDashboardWorkbench
        activeModule={activeModule}
      />
    );
  }

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="space-y-8"
    >
      <Link
        to="/world"
        className={cn(
          "inline-flex items-center gap-2 text-sm",
          "text-starlight/60 hover:text-warm-light",
        )}
      >
        <FiArrowLeft />
        Back to World
      </Link>

      <header
        className={cn(
          "relative overflow-hidden rounded-3xl",
          "border border-lavender/20",
          "bg-linear-to-br from-panel via-midnight to-lavender/10",
          "px-6 py-10 sm:p-12",
        )}
      >
        <div className="relative max-w-2xl">
          <p className="text-xs tracking-widest text-lavender">
            MATRIX-DRIVEN EMOTIONAL WORLD
          </p>

          <h1 className="page-title mt-4">
            Behind the magic.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-starlight/65 sm:text-base">
            Explore how linear algebra shapes emotions, stories, perspectives,
            and the world of AFTERHOURS.
          </p>

          {!loading && !error && (
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-sage/20 bg-sage/10 px-3 py-2 text-xs text-sage">
              <span className="size-2 rounded-full bg-sage" />
              {modules.length} mathematical modules
            </div>
          )}
        </div>
      </header>

      {loading ? (
        <div
          role="status"
          className="rounded-2xl border border-white/10 bg-panel/70 p-6 text-sm text-starlight/60"
        >
          Preparing the Matrix Dashboard…
        </div>
      ) : error ? (
        <div
          role="alert"
          className="space-y-4 rounded-2xl border border-dusty-rose/20 bg-dusty-rose/5 p-6"
        >
          <p className="text-sm text-dusty-rose">{error}</p>

          <button
            type="button"
            onClick={retry}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl",
              "border border-white/10 px-4 py-2",
              "text-sm hover:bg-white/5",
            )}
          >
            <FiRefreshCw />
            Try again
          </button>
        </div>
      ) : modules.length === 0 ? (
        <p className="text-sm text-starlight/60">
          No matrix modules are available.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((module) => (
            <MatrixModuleCard key={module.id} module={module} />
          ))}
        </div>
      )}
    </motion.section>
  );
}
