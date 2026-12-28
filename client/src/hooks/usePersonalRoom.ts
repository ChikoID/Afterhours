import { useEffect, useRef, useState } from "react";

import { ApiRequestError } from "@/services/api";
import { personalRoomService } from "@/services/personal-room.service";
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

  useEffect(() => {
    let cancelled = false;
    // The initialize endpoint is idempotent, including under StrictMode.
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
    inFlight.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const previousRoom = data.room;

      const room = await action(previousRoom.revision);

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
