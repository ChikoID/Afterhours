import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { ApiRequestError } from "@/services/api";
import { personalRoomService } from "@/services/personal-room.service";
import { createPersonalRoomSocket } from "@/lib/personalRoomSocket";
import { useAuth } from "@/hooks/useAuth";
import type {
  PersonalRoom,
  RoomDecoration,
  RoomPlacement,
} from "@/types/personal-room";

type RoomData = { room: PersonalRoom; catalog: RoomDecoration[] };

function message(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

export function usePersonalRoom() {
  const [data, setData] = useState<RoomData | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [attempt, setAttempt] = useState(0);
  const inFlight = useRef(false);

  const { user } = useAuth();
  const userId = user?.id;

  const [connected, setConnected] = useState(false);
  const [syncTick, setSyncTick] = useState(0);
  const [remoteRevision, setRemoteRevision] = useState<number | null>(null);
  const draftDirty = useRef(false);
  const [isDraftDirty, setIsDraftDirty] = useState(false);

  const canSync = !!data && !loading && !busy && !blocked;
  const hasRemoteChange =
    remoteRevision !== null &&
    data !== null &&
    remoteRevision > data.room.revision;

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      personalRoomService.initialize(),
      personalRoomService.getCatalog(),
    ]).then(([room, catalog]) => {
      if (cancelled) return;
      setData({ room, catalog });
      setBlocked(false);
    }).catch((reason: unknown) => {
      if (cancelled) return;
      setError(message(reason));
      setBlocked(true);
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, [attempt]);

  useEffect(() => {
    if (userId === undefined) return;

    const socket = createPersonalRoomSocket();

    function invalidate() {
      setSyncTick((value) => value + 1);
    }

    function handleReady() {
      setConnected(true);
      invalidate();
    }

    function handleDisconnected() {
      setConnected(false);
    }

    function handleRoomChanged(payload: { revision: number }) {
      setRemoteRevision((previous) =>
        Math.max(previous ?? 0, payload.revision)
      );
      invalidate();
    }

    socket.on("room:ready", handleReady);
    socket.on("room:changed", handleRoomChanged);
    socket.on("disconnect", handleDisconnected);
    socket.on("connect_error", handleDisconnected);

    socket.connect();

    const interval = window.setInterval(invalidate, 20_000);
    window.addEventListener("focus", invalidate);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", invalidate);
      socket.disconnect();
      socket.removeAllListeners();
    };
  }, [userId]);

  useEffect(() => {
    if (!canSync || syncTick === 0) return;

    let cancelled = false;

    void personalRoomService.getRoom()
      .then((room) => {
        if (cancelled || inFlight.current) return;

        if (draftDirty.current) {
          setRemoteRevision((previous) =>
            Math.max(previous ?? 0, room.revision)
          );
          return;
        }

        setData((previous) => {
          if (!previous) return previous;
          if (room.revision <= previous.room.revision) return previous;
          return { ...previous, room };
        });

        setRemoteRevision((previous) =>
          previous !== null && previous <= room.revision
            ? null
            : previous
        );
      })
      .catch(() => {
        // Synchronization retries on the next interval or event.
      });

    return () => {
      cancelled = true;
    };
  }, [canSync, syncTick]);

  const markDraft = useCallback((dirty: boolean) => {
    if (draftDirty.current === dirty) return;

    draftDirty.current = dirty;
    setIsDraftDirty(dirty);

    if (!dirty) {
      setSyncTick((value) => value + 1);
    }
  }, []);

  async function syncNow() {
    if (!data || inFlight.current || loading || blocked) return;

    inFlight.current = true;
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const room = await personalRoomService.getRoom();

      if (
        room.revision < data.room.revision ||
        (remoteRevision !== null &&
          room.revision < remoteRevision)
      ) {
        setError(
          "The latest room changes are not available yet. Try again."
        );
        return;
      }

      markDraft(false);

      setData((previous) =>
        previous && room.revision >= previous.room.revision
          ? { ...previous, room }
          : previous
      );

      setRemoteRevision((previous) =>
        previous !== null && previous <= room.revision
          ? null
          : previous
      );

      setNotice("Your room has been synchronized.");
    } catch (reason: unknown) {
      setError(message(reason));
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  function reload() {
    if (inFlight.current || loading) return;
    setLoading(true);
    setError("");
    setNotice("");
    setAttempt((value) => value + 1);
  }

  async function mutate(
    action: (revision: number) => Promise<PersonalRoom>,
    success:
      | string
      | ((next: PersonalRoom, previous: PersonalRoom) => string),
  ): Promise<boolean> {
    if (!data || loading || blocked || inFlight.current) return false;
    if (hasRemoteChange) {
      setError("Your room changed elsewhere. Sync before saving.");
      return false;
    }

    inFlight.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const previousRoom = data.room;
      const room = await action(previousRoom.revision);

      if (room.revision !== previousRoom.revision) markDraft(false);

      setData((previous) => previous ? { ...previous, room } : previous);
      setNotice(
        typeof success === "function"
          ? success(room, previousRoom)
          : success,
      );
      return true;
    } catch (reason: unknown) {
      const uncertain = !(reason instanceof ApiRequestError)
        || reason.status === 0
        || reason.status >= 500
        || reason.code === "ROOM_REVISION_CONFLICT"
        || reason.code === "INVALID_RESPONSE"
        || reason.code === "REQUEST_FAILED";
      if (uncertain) {
        try {
          const room = await personalRoomService.getRoom();
          if (room.revision !== data.room.revision) markDraft(false);
          setData((previous) => previous ? { ...previous, room } : previous);
          setError("Room refreshed after a failed request. Check the current layout before trying again. " + message(reason));
        } catch {
          setBlocked(true);
          setError("The result could not be verified. Reload the room before making another change.");
        }
      } else {
        setError(message(reason));
      }
      return false;
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return {
    data, loading, busy, blocked, error, notice, reload,
    connected,
    hasRemoteChange,
    markDraft,
    syncNow,
    isDraftDirty,
    unlock: (decorationId: number) => mutate(
      (expectedRevision) => personalRoomService.unlockDecoration({ decorationId, expectedRevision }),
      "Decoration unlocked. Choose a place for it.",
    ),
    save: (placement: RoomPlacement) => mutate(
      (expectedRevision) => personalRoomService.upsertPlacement(placement.decorationId, {
        expectedRevision,
        gridX: placement.gridX,
        gridY: placement.gridY,
        rotationDegrees: placement.rotationDegrees,
        scalePercent: placement.scalePercent,
      }),
      "Your room layout has been saved.",
    ),
    remove: (decorationId: number) => mutate(
      (expectedRevision) => personalRoomService.removePlacement(decorationId, expectedRevision),
      "Decoration returned to your inventory.",
    ),
    collect: () =>
      mutate(
        (expectedRevision) =>
          personalRoomService.collectResources({
            expectedRevision,
          }),
        (next, previous) => {
          const collected = next.balance.some(
            (value, index) => value > previous.balance[index],
          );
          return collected
            ? "Your resources have been collected."
            : "No additional resources were credited.";
        },
      ),
  };
}
