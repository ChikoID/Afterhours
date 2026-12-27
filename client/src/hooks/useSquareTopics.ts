import { useEffect, useState } from "react";

import { squareService } from "@/services/square.service";

import type { SquareTopic } from "@/types/square";

interface TopicResult {
  revision: number;
  topics: SquareTopic[];
  error: string | null;
}

export function useSquareTopics() {
  const [revision, setRevision] = useState(0);

  const [result, setResult] = useState<TopicResult | null>(null);

  useEffect(() => {
    let active = true;

    squareService
      .getTopics()
      .then((topics) => {
        if (!active) return;

        setResult({
          revision,
          topics,
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (!active) return;

        setResult({
          revision,
          topics: [],
          error:
            error instanceof Error
              ? error.message
              : "Unable to load discussion topics.",
        });
      });

    return () => {
      active = false;
    };
  }, [revision]);

  const current = result?.revision === revision ? result : null;

  function reload() {
    setRevision((previous) => previous + 1);
  }

  return {
    topics: current?.topics ?? [],
    loading: current === null,
    error: current?.error ?? null,
    reload,
  };
}
