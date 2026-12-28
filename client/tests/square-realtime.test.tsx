import type { ReactNode } from "react";

import { afterEach, describe, expect, it, vi } from "vitest";

import { act, renderHook } from "@testing-library/react";

import { SquareRealtimeProvider } from "@/contexts/SquareRealtimeProvider";

import { useSquareRealtime } from "@/hooks/useSquareRealtime";

const mocked = vi.hoisted(() => {
  const listeners = new Map<string, (...args: unknown[]) => void>();

  const socket = {
    connected: false,

    active: false,

    on: vi.fn((event: string, listener: (...args: unknown[]) => void) => {
      listeners.set(event, listener);
    }),

    off: vi.fn((event: string, listener: (...args: unknown[]) => void) => {
      if (listeners.get(event) === listener) {
        listeners.delete(event);
      }
    }),

    connect: vi.fn(),

    disconnect: vi.fn(),
  };

  return {
    listeners,
    socket,

    emit(event: string, ...args: unknown[]) {
      listeners.get(event)?.(...args);
    },
  };
});

vi.mock("@/lib/squareSocket", () => ({
  createSquareSocket: () => mocked.socket,
}));

function Wrapper({ children }: { children: ReactNode }) {
  return <SquareRealtimeProvider userId={1}>{children}</SquareRealtimeProvider>;
}

afterEach(() => {
  vi.useRealTimers();
  mocked.listeners.clear();
});

describe("SquareRealtimeProvider", () => {
  it("refreshes both revisions after connection", () => {
    const { result, unmount } = renderHook(() => useSquareRealtime(), {
      wrapper: Wrapper,
    });

    expect(result.current.connected).toBe(false);

    expect(mocked.socket.connect).toHaveBeenCalledOnce();

    act(() => {
      mocked.emit("square:ready");
    });

    expect(result.current.connected).toBe(true);

    expect(result.current.postsRevision).toBe(1);

    expect(result.current.repliesRevision).toBe(1);

    unmount();
  });

  it("refreshes only replies when the replies scope changes", () => {
    const { result, unmount } = renderHook(() => useSquareRealtime(), {
      wrapper: Wrapper,
    });

    act(() => {
      mocked.emit("square:changed", "replies");
    });

    expect(result.current.postsRevision).toBe(0);

    expect(result.current.repliesRevision).toBe(1);

    unmount();
  });

  it("refreshes posts and replies when the posts scope changes", () => {
    const { result, unmount } = renderHook(() => useSquareRealtime(), {
      wrapper: Wrapper,
    });

    act(() => {
      mocked.emit("square:changed", "posts");
    });

    expect(result.current.postsRevision).toBe(1);

    expect(result.current.repliesRevision).toBe(1);

    unmount();
  });

  it("uses periodic synchronization when realtime is disconnected", () => {
    vi.useFakeTimers();

    const { result, unmount } = renderHook(() => useSquareRealtime(), {
      wrapper: Wrapper,
    });

    act(() => {
      mocked.emit("square:ready");
    });

    act(() => {
      mocked.emit("disconnect");
    });

    expect(result.current.connected).toBe(false);

    const postsBefore = result.current.postsRevision;

    const repliesBefore = result.current.repliesRevision;

    act(() => {
      vi.advanceTimersByTime(20_000);
    });

    expect(result.current.postsRevision).toBe(postsBefore + 1);

    expect(result.current.repliesRevision).toBe(repliesBefore + 1);

    unmount();

    expect(mocked.listeners.size).toBe(0);

    expect(mocked.socket.disconnect).toHaveBeenCalledOnce();

    expect(vi.getTimerCount()).toBe(0);
  });
});
