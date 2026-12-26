import { useState } from "react";
import { FaWifi, FaBolt } from "react-icons/fa6";

import { useSocket } from "../../hooks/useSocket";
import { cn } from "../../utils/cn";

import type { PingResponse, SocketStatus } from "../../types/socket";

type SocketTestPanelProps = {
  className?: string;
};

const statusVariants: Record<SocketStatus, string> = {
  connecting: "border-warm-light/30",
  connected: "border-sage/30",
  disconnected: "border-dusty-rose/30",
  error: "border-dusty-rose/30",
};

const statusLabels: Record<SocketStatus, string> = {
  connecting: "Connecting",
  connected: "Connected",
  disconnected: "Disconnected",
  error: "Connection Error",
};

export default function SocketTestPanel({ className }: SocketTestPanelProps) {
  const { status, isConnected, serverMessage, error, pingServer } = useSocket();

  const [response, setResponse] = useState<PingResponse | null>(null);

  const [loading, setLoading] = useState(false);

  const [pingError, setPingError] = useState<string | null>(null);

  async function handlePing() {
    setLoading(true);
    setPingError(null);
    setResponse(null);

    try {
      const result = await pingServer();
      setResponse(result);
    } catch (err) {
      setPingError(err instanceof Error ? err.message : "Gagal mengirim ping.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      className={cn(
        "rounded-2xl border bg-panel/80 p-5",
        statusVariants[status],
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-pixel text-xl text-starlight">
          <FaWifi size={16} />
          Realtime Connection
        </h2>

        <div
          role="status"
          className={cn(
            "flex items-center gap-2 text-xs font-semibold",
            isConnected ? "text-sage" : "text-dusty-rose",
          )}
        >
          <span
            className={cn(
              "h-2 w-2 rounded-full",
              isConnected ? "bg-sage" : "bg-dusty-rose",
            )}
          />

          {statusLabels[status]}
        </div>
      </div>

      {serverMessage && (
        <p className="mt-3 text-sm text-sage">{serverMessage}</p>
      )}

      {error && <p className="mt-3 text-sm text-dusty-rose">{error}</p>}

      <button
        type="button"
        onClick={handlePing}
        disabled={!isConnected || loading}
        className={cn(
          "mt-4 inline-flex items-center gap-2",
          "rounded-xl px-4 py-2 text-sm font-semibold",
          "transition-colors",
          "bg-lavender text-midnight hover:bg-warm-light",
          "disabled:cursor-not-allowed disabled:opacity-40",
        )}
      >
        <FaBolt size={12} />

        {loading ? "Sending..." : "Test Realtime"}
      </button>

      {response && (
        <div role="status" className="mt-4 rounded-xl bg-midnight p-4">
          <p className="text-sm text-sage">
            Balasan terakhir: {response.message}
          </p>

          <p className="mt-2 text-xs text-starlight/50">
            {new Date(response.serverTime).toLocaleTimeString("id-ID")}
          </p>
        </div>
      )}

      {pingError && (
        <p role="alert" className="mt-3 text-sm text-dusty-rose">
          {pingError}
        </p>
      )}
    </section>
  );
}
