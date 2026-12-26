import { motion, useReducedMotion } from "motion/react";

import { FiBookOpen, FiEdit3, FiLock } from "react-icons/fi";

import { cn } from "@/utils/cn";

import "@/styles/quiet-room.css";

interface QuietRoomSceneProps {
  onWrite: () => void;
  onOpenJournal: () => void;
  disabled?: boolean;
  className?: string;
}

const hotspotClassName = cn(
  "absolute z-20",
  "flex items-center gap-2",
  "rounded-xl border px-3 py-2",
  "text-xs font-medium sm:text-sm",
  "shadow-lg backdrop-blur-md",
  "transition-colors",
  "focus-visible:outline-2",
  "focus-visible:outline-offset-4",
  "focus-visible:outline-violet-300",
  "disabled:opacity-50",
);

const books = ["#AB92BC", "#B78292", "#839E91", "#C9AB78", "#746B9C"];

export function QuietRoomScene({
  onWrite,
  onOpenJournal,
  disabled = false,
  className,
}: QuietRoomSceneProps) {
  const reduceMotion = useReducedMotion();

  return (
    <section
      aria-label="The Quiet Room environment"
      className={cn(
        "quiet-room-scene relative",
        "aspect-4/3 min-h-80",
        "overflow-hidden rounded-3xl",
        "border border-violet-400/15",
        "sm:aspect-video sm:min-h-100",
        className,
      )}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-[71%] h-2 bg-[#514158]" />

        <div
          className={cn(
            "quiet-room-floor",
            "absolute inset-x-0 bottom-0",
            "h-[28%]",
          )}
        />

        <div
          className={cn(
            "quiet-room-window absolute",
            "left-[35%] top-[8%]",
            "h-[34%] w-[30%]",
          )}
        >
          <div className="absolute right-[18%] top-[14%] size-8 bg-[#F4D9A0] shadow-[0_0_18px_#f4d9a050] sm:size-12" />

          {/* Stars */}
          <div className="absolute left-[20%] top-[20%] size-1 bg-violet-200" />
          <div className="absolute left-[38%] top-[45%] size-1 bg-amber-100" />
          <div className="absolute right-[15%] top-[64%] size-1 bg-violet-200" />

          <div className="quiet-room-rain" />

          <div className="absolute inset-y-0 left-1/2 w-1.5 bg-[#55465f]" />
          <div className="absolute inset-x-0 top-1/2 h-1.5 bg-[#55465f]" />
        </div>

        <div
          className={cn(
            "absolute left-[6%] top-[24%]",
            "h-[43%] w-[24%]",
            "border-[6px] border-[#765867]",
            "bg-[#211F34]",
            "shadow-[5px_6px_0_#211d30]",
          )}
        >
          <div className="absolute inset-x-0 top-1/2 h-2 bg-[#765867]" />

          <div className="absolute bottom-[53%] left-[9%] flex h-[36%] w-[80%] items-end gap-[4%]">
            {books.map((color, index) => (
              <div
                key={color}
                className="w-[15%]"
                style={{
                  backgroundColor: color,
                  height: `${65 + (index % 3) * 12}%`,
                }}
              />
            ))}
          </div>

          <div className="absolute bottom-[9%] left-[12%] h-[25%] w-[40%] bg-[#977AAB]" />
          <div className="absolute bottom-[12%] right-[12%] h-[20%] w-[23%] bg-[#C6A77C]" />
        </div>

        <div className="absolute bottom-[19%] left-[5%] h-[19%] w-[30%] bg-[#6D526C] shadow-[5px_6px_0_#211d30]">
          <div className="absolute inset-x-0 top-0 h-[62%] bg-[#A18BAB]" />
          <div className="absolute left-[4%] top-[8%] h-[42%] w-[29%] bg-[#D9C7D7]" />
          <div className="absolute bottom-0 left-0 h-[16%] w-full bg-[#493B53]" />
        </div>

        <div className="absolute bottom-[5%] left-[34%] h-[12%] w-[34%] border-4 border-[#705970] bg-[#57455F]" />

        <div
          className={cn(
            "quiet-room-lamp-glow",
            "absolute right-[4%] top-[20%]",
            "h-[70%] w-[55%]",
          )}
        />

        <div className="absolute bottom-[18%] right-[6%] h-[23%] w-[34%]">
          <div className="absolute inset-x-0 top-0 h-[18%] bg-[#997067]" />

          <div className="absolute bottom-0 left-[7%] h-[85%] w-[10%] bg-[#6B4D58]" />
          <div className="absolute bottom-0 right-[7%] h-[85%] w-[10%] bg-[#6B4D58]" />

          <div className="absolute right-[17%] top-[18%] h-[36%] w-[32%] bg-[#785866]">
            <div className="absolute left-[38%] top-[38%] h-1 w-[24%] bg-[#C8A58D]" />
          </div>

          <div className="absolute top-[-14%] left-[18%] h-[14%] w-[28%] bg-[#E3D2B3]">
            <div className="absolute inset-y-0 left-1/2 w-px bg-[#9C897C]" />
            <div className="absolute left-[10%] top-[25%] h-px w-[30%] bg-[#B9A493]" />
            <div className="absolute right-[10%] top-[25%] h-px w-[30%] bg-[#B9A493]" />
          </div>

          <div className="absolute top-[-65%] right-[12%] h-[65%] w-[25%]">
            <div className="absolute inset-x-0 top-0 h-[40%] bg-[#E6BC79]" />
            <div className="absolute left-[44%] top-[40%] h-[48%] w-[12%] bg-[#AF895F]" />
            <div className="absolute bottom-0 left-[15%] h-[12%] w-[70%] bg-[#AF895F]" />
          </div>
        </div>
      </div>

      <motion.button
        type="button"
        disabled={disabled}
        whileHover={reduceMotion || disabled ? undefined : { y: -4 }}
        whileTap={reduceMotion || disabled ? undefined : { scale: 0.96 }}
        onClick={onOpenJournal}
        className={cn(
          hotspotClassName,
          "left-[7%] top-[48%]",
          "border-violet-300/40",
          "bg-[#29243E]/90",
          "text-violet-100",
          "hover:bg-[#47365C]",
        )}
      >
        <FiBookOpen />
        Open journal
      </motion.button>

      <motion.button
        type="button"
        disabled={disabled}
        whileHover={reduceMotion || disabled ? undefined : { y: -4 }}
        whileTap={reduceMotion || disabled ? undefined : { scale: 0.96 }}
        onClick={onWrite}
        className={cn(
          hotspotClassName,
          "bottom-[31%] right-[6%]",
          "border-amber-300/40",
          "bg-[#4D3B3E]/95",
          "text-amber-100",
          "hover:bg-[#66504A]",
        )}
      >
        <FiEdit3 />
        Write a story
      </motion.button>

      <div
        className={cn(
          "absolute bottom-3 left-3",
          "flex items-center gap-2",
          "rounded-lg bg-[#161625]/80",
          "px-3 py-2 text-xs text-slate-300",
        )}
      >
        <FiLock />
        Personal space
      </div>
    </section>
  );
}
