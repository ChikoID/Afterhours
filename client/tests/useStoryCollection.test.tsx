import type { ReactNode } from "react";

import { act, cleanup, renderHook, waitFor } from "@testing-library/react";

import { afterEach, describe, expect, it, vi } from "vitest";

import { useStoryCollection } from "@/hooks/useStoryCollection";

import { StoryRealtimeContext } from "@/contexts/story-realtime-context";

import { storySessionService } from "@/services/story-session.service";

import type { StoryCollectionResponse } from "@/types/story-collection";

function makeCollection(
  stepCount: number,
  nextCursor: number | null = null,
): StoryCollectionResponse {
  return {
    activeJourneys: [
      {
        sessionId: 1,

        story: {
          id: 1,
          slug: "the-last-cup",
          title: "The Last Cup",
        },

        runNumber: 1,
        stepCount,
        currentNodeTitle: "The Familiar Table",
      },
    ],

    completedJourneys: [],

    nextCursor,
  };
}

function createRealtimeWrapper() {
  const listeners = new Set<() => void>();

  const value = {
    connected: true,

    subscribe(listener: () => void) {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
  };

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <StoryRealtimeContext.Provider value={value}>
        {children}
      </StoryRealtimeContext.Provider>
    );
  }

  function notify() {
    for (const listener of listeners) {
      listener();
    }
  }

  return {
    Wrapper,
    notify,
    listeners,
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;

  const promise = new Promise<T>((done) => {
    resolve = done;
  });

  return {
    promise,
    resolve,
  };
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("useStoryCollection", () => {
  it("loads and refreshes collection after a realtime notification", async () => {
    const realtime = createRealtimeWrapper();

    const getCollection = vi
      .spyOn(storySessionService, "getCollection")
      .mockResolvedValueOnce(makeCollection(0))
      .mockResolvedValueOnce(makeCollection(1));

    const { result, unmount } = renderHook(() => useStoryCollection(), {
      wrapper: realtime.Wrapper,
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.realtime).toBe(true);
    expect(result.current.activeJourneys[0].stepCount).toBe(0);

    act(() => {
      realtime.notify();
    });

    await waitFor(() => {
      expect(result.current.activeJourneys[0].stepCount).toBe(1);
    });

    expect(getCollection).toHaveBeenCalledTimes(2);

    unmount();

    expect(realtime.listeners.size).toBe(0);
  });

  it("loads older journeys with the correct cursor", async () => {
    const realtime = createRealtimeWrapper();

    const getCollection = vi
      .spyOn(storySessionService, "getCollection")
      .mockResolvedValueOnce(makeCollection(0, 100))
      .mockResolvedValueOnce(makeCollection(0))
      .mockResolvedValueOnce(makeCollection(0, 100));

    const { result } = renderHook(() => useStoryCollection(), {
      wrapper: realtime.Wrapper,
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.hasOlder).toBe(true);
    expect(result.current.isLatestPage).toBe(true);

    act(() => {
      result.current.loadOlder();
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.isLatestPage).toBe(false);
    });

    expect(getCollection).toHaveBeenCalledWith(100);
    expect(result.current.hasOlder).toBe(false);

    act(() => {
      result.current.backToLatest();
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.isLatestPage).toBe(true);
    });

    expect(getCollection).toHaveBeenLastCalledWith(undefined);
  });

  it("ignores an outdated response after realtime refresh", async () => {
    const realtime = createRealtimeWrapper();

    const oldRequest = deferred<StoryCollectionResponse>();
    const newRequest = deferred<StoryCollectionResponse>();

    const getCollection = vi
      .spyOn(storySessionService, "getCollection")
      .mockReturnValueOnce(oldRequest.promise)
      .mockReturnValueOnce(newRequest.promise);

    const { result } = renderHook(() => useStoryCollection(), {
      wrapper: realtime.Wrapper,
    });

    await waitFor(() => {
      expect(getCollection).toHaveBeenCalledTimes(1);
    });

    act(() => {
      realtime.notify();
    });

    await waitFor(() => {
      expect(getCollection).toHaveBeenCalledTimes(2);
    });

    await act(async () => {
      newRequest.resolve(makeCollection(2));
    });

    expect(result.current.activeJourneys[0].stepCount).toBe(2);

    // Respons lama baru selesai setelah respons terbaru.
    await act(async () => {
      oldRequest.resolve(makeCollection(0));
    });

    // Progres terbaru tidak boleh tertimpa respons lama.
    expect(result.current.activeJourneys[0].stepCount).toBe(2);
  });
});
