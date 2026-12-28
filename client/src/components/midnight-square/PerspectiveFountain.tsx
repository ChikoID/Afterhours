import { useState, useEffect } from "react";

import { FiCompass, FiSearch, FiLoader, FiRefreshCw } from "react-icons/fi";

import {
  isPerspectiveVector,
  type PerspectiveVector,
} from "@afterhours/matrix";

import { cn } from "@/utils/cn";

import { squareService } from "@/services/square.service";

import { PerspectiveVectorEditor } from "@/components/midnight-square/PerspectiveVectorEditor";

import { PerspectiveMatrixLens } from "@/components/midnight-square/PerspectiveMatrixLens";

import { PerspectiveDiscoveryCard } from "@/components/midnight-square/PerspectiveDiscoveryCard";

import { useSquareRealtime } from "@/hooks/useSquareRealtime";

import type { PerspectiveDiscoveryInput } from "@/types/square";

import type { SquareTopic, PerspectiveDiscoveryResponse } from "@/types/square";

const DEFAULT_PERSPECTIVE: PerspectiveVector = [0.5, 0.5, 0.5, 0.5];

const EXAMPLE_VECTOR: PerspectiveVector = [0.8, 0.6, 0, 0];

interface PerspectiveFountainProps {
  topics: SquareTopic[];

  className?: string;
}

interface DiscoveryState {
  request: PerspectiveDiscoveryInput;

  data: PerspectiveDiscoveryResponse | null;

  error: string | null;
}

export function PerspectiveFountain({
  topics,
  className,
}: PerspectiveFountainProps) {
  const { postsRevision } = useSquareRealtime();

  const [perspective, setPerspective] = useState<PerspectiveVector>([
    0.8, 0.6, 0.3, 0.4,
  ]);

  const [topicId, setTopicId] = useState<number | null>(null);

  const [request, setRequest] = useState<PerspectiveDiscoveryInput | null>(
    null,
  );

  const [discovery, setDiscovery] = useState<DiscoveryState | null>(null);

  const [selectedPostId, setSelectedPostId] = useState<number | null>(null);

  const valid = isPerspectiveVector(perspective);

  const current =
    request !== null && discovery?.request === request ? discovery : null;

  const result = current?.data ?? null;

  const error = current?.error ?? null;

  const searching = request !== null && current === null;

  const selectedItem =
    result?.items.find((item) => item.post.id === selectedPostId) ??
    result?.items[0];

  useEffect(() => {
    if (request === null) {
      return;
    }

    let active = true;

    squareService
      .discoverPerspectives(request)
      .then((data) => {
        if (!active) return;

        setDiscovery({
          request,

          data,

          error: null,
        });
      })
      .catch((error: unknown) => {
        if (!active) return;

        setDiscovery({
          request,

          data: null,

          error:
            error instanceof Error
              ? error.message
              : "Unable to discover similar perspectives.",
        });
      });

    return () => {
      active = false;
    };
  }, [request, postsRevision]);

  function clearResult() {
    setRequest(null);

    setSelectedPostId(null);
  }

  function handlePerspectiveChange(value: PerspectiveVector) {
    setPerspective(value);

    clearResult();
  }

  function handleReset() {
    setPerspective([...DEFAULT_PERSPECTIVE]);

    setTopicId(null);

    clearResult();
  }

  function handleDiscovery() {
    if (!valid || searching) {
      return;
    }

    setSelectedPostId(null);

    setRequest({
      perspective: [...perspective],

      topicId,
    });
  }

  return (
    <section
      aria-busy={searching}
      className={cn(
        "space-y-6 rounded-3xl",
        "border border-emerald-300/15",
        "bg-slate-900/60 p-5 sm:p-7",
        className,
      )}
    >
      {/* Header */}
      <header className="flex items-start gap-4">
        <div
          className={cn(
            "flex size-14 shrink-0",
            "items-center justify-center",
            "rounded-2xl bg-emerald-300/10",
            "text-emerald-200",
          )}
        >
          <FiCompass aria-hidden="true" className="size-7" />
        </div>

        <div>
          <h2 className="text-xl font-semibold text-emerald-100">
            Perspective Fountain
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Discover anonymous thoughts that share a similar perspective.
          </p>
        </div>
      </header>

      {/* Search and Matrix Lens */}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <PerspectiveVectorEditor
            value={perspective}
            onChange={handlePerspectiveChange}
            disabled={searching}
          />

          {/* Topic filter */}
          <label className="block space-y-2">
            <span className="text-sm text-slate-300">Discussion Topic</span>

            <select
              disabled={searching}
              value={topicId ?? ""}
              onChange={(event) => {
                setTopicId(
                  event.target.value ? Number(event.target.value) : null,
                );

                clearResult();
              }}
              className={cn(
                "w-full rounded-xl border",
                "border-white/10 bg-slate-950/60",
                "px-4 py-3 text-sm text-slate-200",
                "focus:outline-none focus:ring-2",
                "focus:ring-emerald-300/20",
                "disabled:opacity-50",
              )}
            >
              <option value="">All topics</option>

              {topics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.name}
                </option>
              ))}
            </select>
          </label>

          {/* Discover button */}
          <button
            type="button"
            disabled={!valid || searching}
            onClick={handleDiscovery}
            className={cn(
              "flex w-full items-center justify-center",
              "gap-2 rounded-xl px-4 py-3",
              "text-sm font-medium transition-colors",

              valid && !searching
                ? "bg-emerald-300/15 text-emerald-200 hover:bg-emerald-300/25"
                : "cursor-not-allowed bg-white/5 text-slate-500",
            )}
          >
            {searching ? (
              <>
                <FiLoader
                  aria-hidden="true"
                  className="motion-safe:animate-spin"
                />
                Discovering...
              </>
            ) : (
              <>
                <FiSearch aria-hidden="true" />
                Discover similar perspectives
              </>
            )}
          </button>

          <button
            type="button"
            disabled={searching}
            onClick={handleReset}
            className={cn(
              "flex w-full items-center justify-center",
              "gap-2 rounded-xl border border-white/10",
              "px-4 py-3 text-sm text-slate-300",
              "transition-colors hover:bg-white/5",
              "disabled:opacity-50",
            )}
          >
            <FiRefreshCw aria-hidden="true" />
            Reset Perspective
          </button>

          <p className="text-xs leading-relaxed text-slate-400">
            Your search vector is not published as a discussion or stored as a
            personal profile.
          </p>

          {error && (
            <p role="alert" className="text-sm text-rose-200">
              {error}
            </p>
          )}
        </div>

        {/* Matrix Lens */}
        {valid && (
          <div className="space-y-3">
            {result && selectedItem ? (
              <PerspectiveMatrixLens
                reference={result.reference}
                candidate={selectedItem.post.perspective}
                candidateTitle={selectedItem.post.title}
              />
            ) : (
              <>
                <p className="text-xs text-slate-400">
                  Sample comparison — not a discovery result.
                </p>

                <PerspectiveMatrixLens
                  reference={perspective}
                  candidate={EXAMPLE_VECTOR}
                  candidateTitle="Example perspective"
                />
              </>
            )}
          </div>
        )}
      </div>

      {/* Discovery results */}
      {result && (
        <section className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-emerald-100">
              Similar Perspectives
            </h3>

            <p role="status" className="mt-1 text-xs text-slate-400">
              Showing {result.items.length} of {result.matchCount} matching
              discussions from {result.candidateCount} candidates.
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Minimum similarity: {(result.minimumSimilarity * 100).toFixed(0)}%
            </p>
          </div>

          {result.items.length === 0 ? (
            <div
              className={cn(
                "rounded-2xl border border-dashed",
                "border-white/10 p-8 text-center",
              )}
            >
              <FiCompass
                aria-hidden="true"
                className="mx-auto mb-3 size-8 text-emerald-300/40"
              />

              <p className="text-sm text-slate-300">
                No similar discussions found.
              </p>

              <p className="mt-2 text-xs text-slate-500">
                Try a different perspective or topic.
              </p>
            </div>
          ) : (
            <div className="grid items-start gap-4 lg:grid-cols-2">
              {result.items.map((item) => (
                <PerspectiveDiscoveryCard
                  key={item.post.id}
                  item={item}
                  active={item.post.id === selectedItem?.post.id}
                  onInspect={() => {
                    setSelectedPostId(item.post.id);
                  }}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </section>
  );
}
