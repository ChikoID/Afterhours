import { feedbackKey } from "@/i18n/errors";
import { useTranslation } from "@/i18n/translation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { FiBookmark, FiCheck, FiSend, FiLoader } from "react-icons/fi";
import { cn } from "@/utils/cn";
import {
  SUPPORT_RESPONSES,
  getSupportResponse,
} from "@/config/supportResponses";
import { interactionService } from "@/services/interaction.service";
import type { InteractionStatus, SupportKind } from "@/types/interaction";

interface LanternInteractionsProps {
  storyId: number;
  onChanged?: () => void;
  className?: string;
}

export default function LanternInteractions({
  storyId,
  onChanged,
  className,
}: LanternInteractionsProps) {
  const { label: localize, t: tr } = useTranslation();
  const [statusResult, setStatusResult] = useState<{
    storyId: number;
    status: InteractionStatus | null;
    error: string;
  } | null>(null);
  const [selected, setSelected] = useState<{
    storyId: number;
    kind: SupportKind;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<{
    storyId: number;
    message: string;
  } | null>(null);
  const isCurrentStatus = statusResult?.storyId === storyId;
  const status = isCurrentStatus ? statusResult.status : null;
  const loadError = isCurrentStatus ? statusResult.error : "";
  const selectedKind = selected?.storyId === storyId ? selected.kind : null;
  const error = actionError?.storyId === storyId ? actionError.message : "";

  useEffect(() => {
    let active = true;

    interactionService
      .getStatus(storyId)
      .then((result) => {
        if (active) {
          setStatusResult({ storyId, status: result, error: "" });
        }
      })
      .catch((error) => {
        if (!active) return;

        setStatusResult({
          storyId,
          status: null,
          error:
            error instanceof Error
              ? feedbackKey(error)
              : "Unable to load interactions.",
        });
      });

    return () => {
      active = false;
    };
  }, [storyId]);

  async function toggleMemory() {
    if (!status?.canInteract || busy) return;

    setBusy(true);
    setActionError(null);

    try {
      const result = status.saved
        ? await interactionService.removeMemory(storyId)
        : await interactionService.saveMemory(storyId);

      setStatusResult((previous) =>
        previous?.storyId === storyId && previous.status
          ? {
              ...previous,
              status: {
                ...previous.status,
                saved: result.saved,
              },
            }
          : previous,
      );

      onChanged?.();
    } catch (error) {
      setActionError({
        storyId,
        message:
          error instanceof Error ? feedbackKey(error) : "Unable to update memory.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function sendResponse() {
    if (!status?.canInteract || status.supportKind || !selectedKind || busy) {
      return;
    }

    setBusy(true);
    setActionError(null);

    try {
      const result = await interactionService.sendSupport(storyId, selectedKind);

      setStatusResult((previous) =>
        previous?.storyId === storyId && previous.status
          ? {
              ...previous,
              status: {
                ...previous.status,
                supportKind: result.supportKind,
              },
            }
          : previous,
      );

      onChanged?.();
    } catch (error) {
      setActionError({
        storyId,
        message:
          error instanceof Error ? feedbackKey(error) : "Unable to send support.",
      });
    } finally {
      setBusy(false);
    }
  }

  if (!status) {
    return (
      <p
        role={loadError ? "alert" : "status"}
        className="text-xs text-slate-400"
      >
        {localize(loadError) || tr("Loading interactions...")}
      </p>
    );
  }

  if (!status.canInteract) return null;

  return (
    <section
      className={cn(
        "space-y-5 rounded-2xl p-4",
        "border border-white/10 bg-slate-950/40",
        className,
      )}
    >
      <button
        type="button"
        aria-pressed={status.saved}
        disabled={busy}
        onClick={() => void toggleMemory()}
        className={cn(
          "flex w-full items-center justify-center",
          "gap-2 rounded-xl border px-4 py-3",
          "text-sm transition-colors",
          "disabled:opacity-50",
          status.saved
            ? "border-amber-300/30 bg-amber-300/10 text-amber-200"
            : "border-white/10 text-slate-300 hover:bg-white/5",
        )}
      >
        {status.saved ? (
          <FiCheck aria-hidden="true" />
        ) : (
          <FiBookmark aria-hidden="true" />
        )}

        {status.saved ? tr("Saved to Memories") : tr("Save to Memories")}
      </button>

      <div className="space-y-3">
        <h3 className="font-medium text-violet-100">{tr("Send a little warmth")}</h3>

        {status.supportKind ? (
          <div
            role="status"
            className={cn(
              "rounded-xl p-4",
              "border border-emerald-300/15",
              "bg-emerald-400/5",
            )}
          >
            <p className="text-sm text-emerald-200">
              <FiCheck className="mr-2 inline" />

              {localize(getSupportResponse(status.supportKind).label)}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              {tr("Your warmth has been sent anonymously.")}
            </p>
          </div>
        ) : (
          <>
            <div className="grid gap-2 sm:grid-cols-2">
              {SUPPORT_RESPONSES.map(({ kind, label, icon: Icon }) => (
                <motion.button
                  key={kind}
                  type="button"
                  disabled={busy}
                  aria-pressed={selectedKind === kind}
                  onClick={() => setSelected({ storyId, kind })}
                  whileTap={{ scale: 0.98 }}
                  className={cn(
                    "flex items-center gap-2",
                    "rounded-xl border p-3 text-left",
                    "text-xs transition-colors",
                    selectedKind === kind
                      ? "border-violet-300/40 bg-violet-400/15 text-violet-100"
                      : "border-white/10 text-slate-300 hover:bg-white/5",
                  )}
                >
                  <Icon aria-hidden="true" />
                  {localize(label)}
                </motion.button>
              ))}
            </div>

            <button
              type="button"
              disabled={busy || !selectedKind}
              onClick={() => void sendResponse()}
              className={cn(
                "flex w-full items-center justify-center",
                "gap-2 rounded-xl bg-violet-200",
                "px-4 py-3 text-sm font-semibold",
                "text-slate-950 hover:bg-violet-100",
                "disabled:opacity-40",
              )}
            >
              {busy ? <FiLoader className="animate-spin" /> : <FiSend />}
              {tr("Send supportive response")}
            </button>
          </>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs text-rose-300">
          {localize(error)}
        </p>
      )}
    </section>
  );
}
