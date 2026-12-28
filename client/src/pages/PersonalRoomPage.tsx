import { useState } from "react";
import { Link } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import { FiAlertCircle, FiArrowLeft, FiCheckCircle, FiHome, FiRefreshCw, FiWifi, FiWifiOff } from "react-icons/fi";

import { cn } from "@/utils/cn";
import { usePersonalRoom } from "@/hooks/usePersonalRoom";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";
import { RoomDecorationEditor } from "@/components/personal-room/RoomDecorationEditor";

export default function PersonalRoomPage() {
  const state = usePersonalRoom();
  useNavigationGuard({
    dirty: state.isDraftDirty,
    busy: state.busy,
    message:
      "Your decoration layout hasn't been saved. Leave your sanctuary?",
  });
  const reduceMotion = useReducedMotion();
  const [selected, setSelected] = useState<number | null>(null);
  const room = state.data?.room;
  const selectedId = room?.inventory.some((item) => item.decoration.id === selected)
    ? selected
    : room?.inventory.find((item) => item.isActive)?.decoration.id ?? room?.inventory[0]?.decoration.id ?? null;

  return (
    <motion.section initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }} className="min-w-0 space-y-6">
      <header>
        <div className="mb-3 flex items-center gap-2 text-xs text-warm-light"><FiHome /> AFTERHOURS</div>
        <h1 className="page-title">My Sanctuary</h1>
        <p className="page-description mt-3">A little corner of the night that belongs only to you. Make it feel like home.</p>
      </header>
      {state.loading && <p role="status" className="rounded-xl border border-white/10 bg-panel/70 p-4 text-sm text-slate-300">Preparing your sanctuary…</p>}
      {state.error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dusty-rose/30 bg-dusty-rose/10 p-4 text-sm text-rose-100">
          <span className="flex items-center gap-2"><FiAlertCircle className="shrink-0" /> {state.error}</span>
          {(state.blocked || !state.data) && <button type="button" disabled={state.loading || state.busy}
            onClick={state.reload} className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm hover:bg-white/10 disabled:opacity-50"><FiRefreshCw /> Reload room</button>}
        </div>
      )}
      {state.notice && <p role="status" className="flex items-center gap-2 rounded-xl border border-sage/30 bg-sage/10 p-4 text-sm text-sage"><FiCheckCircle /> {state.notice}</p>}
      {state.busy && <p role="status" className="text-sm text-warm-light">Saving room changes…</p>}
      <div className="space-y-3">
        <div
          role="status"
          className={cn(
            "flex w-fit items-center gap-2",
            "rounded-full border px-3 py-1.5 text-xs",
            state.connected
              ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
              : "border-amber-400/20 bg-amber-400/10 text-amber-200",
          )}
        >
          {state.connected ? <FiWifi size={14} /> : <FiWifiOff size={14} />}
          <span>{state.connected ? "Live synchronization" : "Periodic synchronization"}</span>
        </div>

        {state.hasRemoteChange && (
          <div
            role="status"
            className={cn(
              "flex flex-col gap-4 rounded-2xl",
              "border border-amber-300/20",
              "bg-amber-300/5 p-4",
              "sm:flex-row sm:items-center sm:justify-between",
            )}
          >
            <div>
              <p className="text-sm font-medium text-amber-200">Your room has changed</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Changes were detected from another tab.
                Synchronize your room before saving again.
              </p>
            </div>
            <button
              type="button"
              disabled={state.busy || state.loading || state.blocked}
              onClick={() => {
                if (window.confirm("Discard unsaved changes and synchronize?")) {
                  void state.syncNow();
                }
              }}
              className={cn(
                "inline-flex shrink-0 items-center justify-center",
                "gap-2 rounded-xl px-4 py-2.5 text-xs",
                "bg-amber-200 font-medium text-slate-900",
                "transition-colors hover:bg-amber-100",
                "disabled:cursor-not-allowed disabled:opacity-50",
              )}
            >
              <FiRefreshCw size={14} />
              Synchronize
            </button>
          </div>
        )}
      </div>
      {state.data && room ? (
        <RoomDecorationEditor
          key={String(room.revision) + ":" + String(selectedId)}
          room={room}
          catalog={state.data.catalog}
          selectedId={selectedId}
          onSelect={setSelected}
          disabled={state.busy || state.loading || state.blocked}
          navigationLocked={state.busy}
          onSave={state.save}
          onRemove={state.remove}
          onUnlock={state.unlock}
          onCollect={state.collect}
          onDraftChange={state.markDraft}
        />
      ) : (
        <Link to="/world/quiet-room" className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-warm-light"><FiArrowLeft /> Back to The Quiet Room</Link>
      )}
    </motion.section>
  );
}
