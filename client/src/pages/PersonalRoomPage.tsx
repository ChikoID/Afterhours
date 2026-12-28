import { useState } from "react";
import { Link } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import { FiAlertCircle, FiArrowLeft, FiCheckCircle, FiHome, FiRefreshCw } from "react-icons/fi";

import { cn } from "@/utils/cn";
import { usePersonalRoom } from "@/hooks/usePersonalRoom";
import { RoomDecorationEditor } from "@/components/personal-room/RoomDecorationEditor";

export default function PersonalRoomPage() {
  const state = usePersonalRoom();
  const reduceMotion = useReducedMotion();
  const [selected, setSelected] = useState<number | null>(null);
  const room = state.data?.room;
  const selectedId = room?.inventory.some((item) => item.decoration.id === selected)
    ? selected
    : room?.inventory.find((item) => item.isActive)?.decoration.id ?? room?.inventory[0]?.decoration.id ?? null;

  return (
    <motion.main initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }} className={cn("mx-auto max-w-7xl", "space-y-6 px-4 py-8 sm:px-8")}>
      <header>
        <div className="mb-3 flex items-center gap-2 text-xs text-warm-light"><FiHome /> AFTERHOURS</div>
        <h1 className="text-3xl font-semibold tracking-tight text-violet-100 sm:text-5xl">My Sanctuary</h1>
        <p className="mt-3 max-w-xl leading-relaxed text-slate-400">A little corner of the night that belongs only to you. Make it feel like home.</p>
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
        />
      ) : (
        <Link to="/world/quiet-room" className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-warm-light"><FiArrowLeft /> Back to The Quiet Room</Link>
      )}
    </motion.main>
  );
}
