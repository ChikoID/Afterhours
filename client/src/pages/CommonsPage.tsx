import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import {
  commonsShop,
  exchanges,
  skinColors,
  chatRadius,
  type ChatLine,
  type Direction,
  type Player,
  type Wallet,
} from "@afterhours/matrix";
import { env } from "@/config/env";
import { CommonsMap } from "@/features/commons/CommonsMap";
import { useTranslation } from "@/i18n/translation";
import { cn } from "@/utils/cn";

import {
  Walker,
  dragDirection,
  runMs,
  walkMs,
} from "@/features/commons/movement";

const keys: Record<string, Direction> = {
  arrowup: "up",
  w: "up",
  arrowdown: "down",
  s: "down",
  arrowleft: "left",
  a: "left",
  arrowright: "right",
  d: "right",
};
const arrows = [
  ["up", "↑"],
  ["left", "←"],
  ["down", "↓"],
  ["right", "→"],
] as const;
const names = {
  iris: "Iris",
  mint: "Mint",
  rose: "Rose",
  none: "No hat",
  beanie: "Beanie",
  crown: "Crown",
} as const;
const button = "ui-button ui-button-secondary text-sm disabled:opacity-50";

export default function CommonsPage() {
  const { t } = useTranslation();
  const link = useRef<Socket | null>(null);
  const pointer = useRef<(dir: Direction | null, tap?: boolean) => void>(
    () => {},
  );
  const touchStart = useRef({ x: 0, y: 0 });
  const reset = useRef<() => void>(() => {});
  const [walkers, setWalkers] = useState(() => new Map<number, Walker>());
  const [state, setState] = useState<"connecting" | "online" | "offline">(
    "connecting",
  );
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [self, setSelf] = useState(0);
  const [players, setPlayers] = useState<Player[]>([]);
  const [panel, setPanel] = useState<"chat" | "shop">("chat");
  const [lines, setLines] = useState<ChatLine[]>([]);
  const [scope, setScope] = useState<ChatLine["scope"]>("near");
  const [draft, setDraft] = useState("");
  const [problem, setProblem] = useState("");
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const base = (
      import.meta.env.PROD
        ? env.API_URL
        : import.meta.env.VITE_SOCKET_URL || env.API_URL
    ).replace(/\/+$/, "");
    // Same-origin polling GETs can omit Origin. The namespace requires it on handshake.
    const socket = io(base + "/commons", {
      transports: ["websocket"],
      forceNew: true,
      withCredentials: true,
      autoConnect: false,
    });
    link.current = socket;
    let retry: number | undefined;
    const pressed = new Map<string, Direction>();
    let repeat: number | undefined;
    let next = 0;
    let started = 0;
    let buffered: Direction | undefined;
    let sprint = false;
    let current: Player | undefined;
    let active = new Map<number, Walker>();

    function stop() {
      clearTimeout(repeat);
      pressed.clear();
      buffered = undefined;
      sprint = false;
      started = 0;
    }

    function step() {
      clearTimeout(repeat);
      const dir = [...pressed.values()].at(-1) ?? buffered;
      if (!dir || !current || !socket.connected) return;
      const now = performance.now();
      if (now >= next) {
        buffered = undefined;
        const duration = sprint || now - started >= 450 ? runMs : walkMs;
        socket.emit("step", dir);
        next = now + duration;
      }
      repeat = window.setTimeout(
        step,
        Math.max(1, Math.ceil(next - performance.now())),
      );
    }

    function press(key: string, dir: Direction) {
      if (!pressed.size) started = performance.now();
      // Preserve one quick tap during cooldown, never queue a stream of steps.
      buffered = dir;
      pressed.set(key, dir);
      step();
    }
    function release(key: string) {
      if (pressed.delete(key) && !pressed.size && !buffered)
        clearTimeout(repeat);
    }
    pointer.current = (dir, tap = false) => {
      if (!dir) return release("pad");
      if (pressed.get("pad") !== dir) press("pad", dir);
      if (tap) release("pad");
    };
    function down(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        !socket.connected
      )
        return;
      sprint = e.shiftKey;
      const key = e.key.toLowerCase();
      if (!Object.hasOwn(keys, key)) return;
      e.preventDefault();
      if (!e.repeat) press(key, keys[key]);
    }
    function up(e: KeyboardEvent) {
      sprint = e.shiftKey;
      release(e.key.toLowerCase());
    }
    reset.current = stop;
    function offline(message = "") {
      clearTimeout(retry);
      setReason(message);
      stop();
      setState("offline");
      setPending(false);
    }
    socket.on("disconnect", () => offline());
    socket.on("connect_error", (error: Error) => {
      offline(error.message);
      // Namespace middleware rejections do not trigger Socket.IO transport retries.
      if (!socket.active && error.message === "unavailable") {
        retry = window.setTimeout(() => socket.connect(), 5000);
      }
    });
    socket.on(
      "welcome",
      (data: { id: number; wallet: Wallet; players: Player[] }) => {
        clearTimeout(retry);
        stop();
        next = 0;
        current = data.players.find((p) => p.id === data.id);
        active = new Map(data.players.map((p) => [p.id, new Walker(p)]));
        setWalkers(active);
        setSelf(data.id);
        setWallet(data.wallet);
        setPlayers(data.players);
        setProblem("");
        setState("online");
      },
    );
    socket.on("presence", (p: Player) => {
      const walker = active.get(p.id);
      if (walker) walker.receive(p, performance.now());
      else active.set(p.id, new Walker(p));
      setPlayers((old) => {
        const existing = old.find((player) => player.id === p.id);
        if (!existing) return [...old, p];
        // The animation loop already owns position. React only needs depth and appearance.
        if (
          existing.y === p.y &&
          existing.username === p.username &&
          existing.outfit === p.outfit &&
          existing.hat === p.hat &&
          existing.skin === p.skin
        ) return old;
        return old.map((player) => player.id === p.id ? p : player);
      });
    });
    socket.on("leave", (id: number) => {
      active.delete(id);
      setPlayers((old) => old.filter((a) => a.id !== id));
    });
    socket.on("line", (line: ChatLine) =>
      setLines((old) => [...old.slice(-59), line]),
    );
    socket.on("wallet", (value: Wallet) => {
      setPending(false);
      setWallet(value);
    });
    socket.on("problem", (code: string) => {
      setProblem(code);
      setPending(false);
    });
    socket.connect();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", stop);
    document.addEventListener("visibilitychange", stop);
    return () => {
      clearTimeout(retry);
      stop();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", stop);
      document.removeEventListener("visibilitychange", stop);
      socket.disconnect();
      link.current = null;
    };
  }, []);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [lines, panel, state]);

  function action(kind: string, value: string | number) {
    if (!wallet || pending || !link.current?.connected) return;
    setProblem("");
    setPending(true);
    link.current.emit("action", { kind, value, revision: wallet.revision });
  }

  return (
    <section className="text-starlight">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-pixel text-3xl text-warm-light">Moonlit Commons</h1>
        {state === "online" && (
          <span className="text-sm text-sage">
            ● {t("Players online: {count}", { count: players.length })}
          </span>
        )}
      </div>
      {state !== "online" || !wallet ? (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_23rem]">
          <CommonsMap players={[]} self={0} />
          <div className="ui-card space-y-4 p-6" role="status">
            {state === "connecting" ? (
              t("Connecting")
            ) : (
              <>
                <p>
                  {t(
                    reason === "auth"
                      ? "Session expired. Please sign in again."
                      : reason === "unavailable"
                        ? "Character loading failed. Retrying shortly."
                        : "Connection unavailable",
                  )}
                </p>
                <button
                  className={button}
                  onClick={() => {
                    setState("connecting");
                    link.current?.connect();
                  }}
                >
                  {t("Reconnect")}
                </button>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_23rem]">
          <div className="min-w-0">
            <CommonsMap players={players} self={self} walkers={walkers} />
            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="min-w-0 text-sm text-starlight/75">
                <p>
                  {t(
                    "Tap to walk. Hold to run, or use Shift with WASD or arrows.",
                  )}
                </p>
                <p className="mt-2 wrap-break-word text-xs text-warm-light">
                  {players.length === 1
                    ? t("Waiting for other travelers.")
                    : players.map((p) => p.username).join(" · ")}
                </p>
              </div>
              <div className="grid shrink-0 touch-none select-none grid-cols-3 gap-1">
                {arrows.map(([dir, symbol]) => (
                  <button
                    key={dir}
                    aria-label={t(dir)}
                    className={cn(
                      button,
                      "size-12 touch-none p-0 text-xl",
                      dir === "up" ? "col-start-2" : "row-start-2",
                    )}
                    onPointerDown={(e) => {
                      if (!e.isPrimary) return;
                      touchStart.current = { x: e.clientX, y: e.clientY };
                      e.currentTarget.setPointerCapture(e.pointerId);
                      pointer.current(dir);
                    }}
                    onPointerMove={(e) => {
                      if (!e.currentTarget.hasPointerCapture(e.pointerId))
                        return;
                      pointer.current(
                        dragDirection(
                          e.clientX - touchStart.current.x,
                          e.clientY - touchStart.current.y,
                        ) ?? dir,
                      );
                    }}
                    onLostPointerCapture={() => {
                      pointer.current(null);
                    }}
                    onPointerUp={() => {
                      pointer.current(null);
                    }}
                    onPointerCancel={() => reset.current()}
                    onClick={(e) => {
                      if (e.detail === 0) pointer.current(dir, true);
                    }}
                  >
                    {symbol}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <aside className="ui-card min-w-0 space-y-4 p-4">
            <div className="grid grid-cols-2 gap-2">
              {(["chat", "shop"] as const).map((tab) => (
                <button
                  key={tab}
                  aria-pressed={tab === panel}
                  className={cn(
                    button,
                    tab === panel &&
                      "border-lavender bg-lavender/15 text-warm-light",
                  )}
                  onClick={() => setPanel(tab)}
                >
                  {t(tab === "chat" ? "Chat" : "Shop & outfits")}
                </button>
              ))}
            </div>
            {problem && (
              <p role="alert" className="text-sm text-dusty-rose">
                {t(
                  problem === "slow"
                    ? "Please wait a second."
                    : problem === "invalid"
                      ? "Action rejected. Check your balance or message."
                      : "Something went wrong. Please try again.",
                )}
              </p>
            )}
            {panel === "chat" ? (
              <>
                <p className="text-xs text-starlight/70">
                  {t(
                    "Nearby reaches {radius} tiles. World reaches everyone. Your username is visible.",
                    { radius: chatRadius },
                  )}
                </p>
                <div
                  ref={log}
                  role="log"
                  className="h-52 space-y-2 overflow-y-auto rounded-xl bg-midnight/70 p-3 text-sm lg:h-72"
                >
                  {!lines.length && (
                    <p className="text-starlight/60">{t("No messages yet.")}</p>
                  )}
                  {lines.map((line, i) => (
                    <p key={i} className="wrap-break-word">
                      <span className="text-xs text-sage">
                        [{t(line.scope === "near" ? "Nearby" : "World")}]{" "}
                      </span>
                      <strong className="text-warm-light">
                        {line.username}
                      </strong>{" "}
                      {line.text}
                    </p>
                  ))}
                </div>
                <form
                  className="space-y-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!draft.trim() || !link.current?.connected) return;
                    setProblem("");
                    link.current.emit("say", { text: draft, scope });
                    setDraft("");
                  }}
                >
                  <input
                    className="ui-field w-full"
                    aria-label={t("Message")}
                    placeholder={t("Message")}
                    maxLength={180}
                    onFocus={() => reset.current()}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <select
                      className="ui-field min-w-0 flex-1 bg-midnight"
                      aria-label={t("Audience")}
                      value={scope}
                      onChange={(e) =>
                        setScope(e.target.value === "near" ? "near" : "world")
                      }
                    >
                      <option value="near">{t("Nearby")}</option>
                      <option value="world">{t("World")}</option>
                    </select>
                    <button
                      className="ui-button ui-button-primary"
                      disabled={!draft.trim()}
                    >
                      {t("Send")}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <>
                <h2 className="font-pixel text-xl text-warm-light">
                  ✦ {wallet.coins} Luna
                </h2>
                <p className="text-xs text-starlight/75">
                  {t(
                    "Each exchange spends the amount shown from My Sanctuary for 1 Luna. Exchanges are final.",
                  )}
                </p>
                <div className="space-y-1">
                  {exchanges.map(({ resource, cost }, i) => (
                    <div
                      key={resource}
                      className="flex items-center justify-between gap-1 text-sm"
                    >
                      <span>
                        {resource} · {wallet.balance[i]}
                      </span>
                      <button
                        className={button}
                        disabled={pending || wallet.balance[i] < cost}
                        onClick={() => action("exchange", resource)}
                      >
                        {t("Exchange")} {cost}
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-3 border-t border-white/10 pt-3">
                  <span className="text-sm">{t("Skin tone")}</span>
                  {skinColors.map((color, i) => (
                    <button
                      key={color}
                      className={cn(
                        "size-9 rounded-full",
                        wallet.skin === i &&
                          "ring-2 ring-white ring-offset-2 ring-offset-midnight",
                      )}
                      style={{ backgroundColor: color }}
                      disabled={pending}
                      aria-label={t("Skin tone") + " " + (i + 1)}
                      aria-pressed={wallet.skin === i}
                      onClick={() => action("skin", i)}
                    />
                  ))}
                </div>
                <div className="space-y-2">
                  {commonsShop.map((item) => {
                    const owned = !item.price || wallet.items.includes(item.id);
                    const active = wallet[item.slot] === item.id;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 text-sm"
                      >
                        <span>
                          <span style={{ color: item.color }}>◆ </span>
                          {t(names[item.id])}
                        </span>
                        <button
                          className={button}
                          disabled={
                            pending ||
                            active ||
                            (!owned && wallet.coins < item.price)
                          }
                          onClick={() =>
                            action(owned ? "equip" : "buy", item.id)
                          }
                        >
                          {active
                            ? t("Equipped")
                            : owned
                              ? t("Equip")
                              : t("Buy") + " · " + item.price + " Luna"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </section>
  );
}
