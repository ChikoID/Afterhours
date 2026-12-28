import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  act,
  cleanup,
  renderHook,
  waitFor,
} from "@testing-library/react";

import { usePersonalRoom } from "@/hooks/usePersonalRoom";
import type { PersonalRoom } from "@/types/personal-room";

const mocks = vi.hoisted(() => ({
  initialize: vi.fn(),
  getCatalog: vi.fn(),
  getRoom: vi.fn(),
  handlers: new Map<string, (...args: unknown[]) => void>(),
  connect: vi.fn(),
  disconnect: vi.fn(),
}));

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ user: { id: 1 } }),
}));

vi.mock("@/services/personal-room.service", () => ({
  personalRoomService: {
    initialize: mocks.initialize,
    getCatalog: mocks.getCatalog,
    getRoom: mocks.getRoom,
  },
}));

vi.mock("@/lib/personalRoomSocket", () => ({
  createPersonalRoomSocket: () => ({
    on: (
      event: string,
      handler: (...args: unknown[]) => void,
    ) => {
      mocks.handlers.set(event, handler);
    },
    connect: mocks.connect,
    disconnect: mocks.disconnect,
    removeAllListeners: () => mocks.handlers.clear(),
  }),
}));

function createRoom(revision = 0): PersonalRoom {
  return {
    revision,
    balance: [50, 20, 10],
    lastSettledAt: "2026-01-01T00:00:00.000Z",
    inventory: [],
    placements: [],
    productionPerMinute: [0, 0, 0],
  };
}

describe("usePersonalRoom", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.handlers.clear();
    mocks.initialize.mockResolvedValue(createRoom());
    mocks.getCatalog.mockResolvedValue([]);
    mocks.getRoom.mockResolvedValue(createRoom());
  });

  afterEach(() => {
    cleanup();
  });

  it("initializes the personal room", async () => {
    const { result } = renderHook(() => usePersonalRoom());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data?.room.revision).toBe(0);
    expect(result.current.data?.room.balance).toEqual([50, 20, 10]);
    expect(mocks.connect).toHaveBeenCalled();
  });

  it("synchronizes a newer room revision", async () => {
    const { result } = renderHook(() => usePersonalRoom());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    mocks.getRoom.mockResolvedValue(createRoom(1));

    act(() => {
      mocks.handlers.get("room:ready")?.();
      mocks.handlers.get("room:changed")?.({ revision: 1 });
    });

    await waitFor(() => {
      expect(result.current.connected).toBe(true);
      expect(result.current.data?.room.revision).toBe(1);
    });
  });

  it("protects an unsaved decoration draft", async () => {
    const { result } = renderHook(() => usePersonalRoom());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    act(() => {
      result.current.markDraft(true);
    });

    mocks.getRoom.mockResolvedValue(createRoom(1));

    await act(async () => {
      mocks.handlers.get("room:changed")?.({ revision: 1 });
    });

    expect(result.current.hasRemoteChange).toBe(true);
    expect(result.current.data?.room.revision).toBe(0);

    await act(async () => {
      await result.current.syncNow();
    });

    expect(result.current.data?.room.revision).toBe(1);
    expect(result.current.hasRemoteChange).toBe(false);
  });

  it("does not replace a room with an older revision", async () => {
    mocks.initialize.mockResolvedValue(createRoom(2));
    mocks.getRoom.mockResolvedValue(createRoom(1));

    const { result } = renderHook(() => usePersonalRoom());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      mocks.handlers.get("room:changed")?.({ revision: 1 });
    });

    expect(result.current.data?.room.revision).toBe(2);
  });

  it("disconnects the socket when unmounted", async () => {
    const { result, unmount } = renderHook(() => usePersonalRoom());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    unmount();
    expect(mocks.disconnect).toHaveBeenCalled();
  });
});
