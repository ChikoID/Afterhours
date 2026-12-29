import { feedbackKey } from "@/i18n/errors";
import { useEffect, useRef, useState } from "react";
import type { NarrativeState } from "@afterhours/matrix";
import { stateTransitionService } from "@/services/state-transition.service";
import type { StoryStateLab, StateLabResult } from "@/types/state-transition";

const MAX_TRANSITIONS = 50;

export function useStateTransition(slug: string) {
  const [lab, setLab] = useState<StoryStateLab | null>(null);
  const [state, setState] = useState<NarrativeState | null>(null);
  const [history, setHistory] = useState<StateLabResult[]>([]);
  const [calculating, setCalculating] = useState(false);
  const [calculatingKey, setCalculatingKey] = useState("");
  const [actionError, setActionError] = useState<{
    slug: string;
    revision: number;
    message: string;
  } | null>(null);
  const [revision, setRevision] = useState(0);
  const [loadResult, setLoadResult] = useState<{
    slug: string;
    revision: number;
    error: string | null;
  } | null>(null);
  const pending = useRef(false);
  const generation = useRef(0);
  const isCurrentLoad =
    loadResult?.slug === slug && loadResult.revision === revision;
  const loading = !isCurrentLoad;
  const currentActionError =
    actionError?.slug === slug && actionError.revision === revision
      ? actionError.message
      : "";
  const error = isCurrentLoad
    ? (loadResult.error ?? currentActionError)
    : "";
  const currentCalculatingKey = `${slug}:${revision}`;
  const calculatingActive =
    calculating && calculatingKey === currentCalculatingKey;
  const currentLab = isCurrentLoad ? lab : null;
  const currentState = isCurrentLoad ? state : null;

  useEffect(() => {
    let active = true;

    const requestGeneration = ++generation.current;
    pending.current = false;

    stateTransitionService
      .getLab(slug)
      .then((result) => {
        if (!active || generation.current !== requestGeneration) {
          return;
        }

        setLab(result);
        setState([...result.initialState]);
        setHistory([]);
        setLoadResult({ slug, revision, error: null });
      })
      .catch((error) => {
        if (!active) return;

        setLab(null);
        setState(null);
        setHistory([]);
        setLoadResult({
          slug,
          revision,
          error:
            error instanceof Error
              ? feedbackKey(error)
              : "Unable to load state lab.",
        });
      });

    return () => {
      active = false;
    };
  }, [slug, revision]);

  const canApply =
    currentLab !== null &&
    currentState !== null &&
    !loading &&
    !calculatingActive &&
    history.length < MAX_TRANSITIONS;

  async function applyChoice(choiceId: number) {
    if (!canApply || !lab || !state || pending.current) {
      return;
    }

    if (!lab.choices.some((choice) => choice.id === choiceId)) {
      return;
    }

    const requestGeneration = generation.current;

    pending.current = true;

    setCalculatingKey(`${slug}:${revision}`);
    setCalculating(true);
    setActionError(null);

    try {
      const result = await stateTransitionService.calculate(slug, {
        choiceId,
        state,
      });

      if (generation.current !== requestGeneration) {
        return;
      }

      setState(result.nextState);

      setHistory((previous) => [...previous, result]);
    } catch (error) {
      if (generation.current !== requestGeneration) {
        return;
      }

      setActionError({
        slug,
        revision,
        message:
          error instanceof Error
            ? feedbackKey(error)
            : "Unable to calculate transition.",
      });
    } finally {
      if (generation.current === requestGeneration) {
        pending.current = false;
        setCalculating(false);
      }
    }
  }

  function reset() {
    if (!currentLab || pending.current) return;

    setState([...currentLab.initialState]);
    setHistory([]);
    setActionError(null);
  }

  const lastTransition = history[history.length - 1] ?? null;

  return {
    lab: currentLab,
    state: currentState,
    history,
    lastTransition,

    loading,
    calculating: calculatingActive,
    error,

    canApply,

    limitReached: history.length >= MAX_TRANSITIONS,

    applyChoice,
    reset,

    reload: () => setRevision((previous) => previous + 1),
  };
}
