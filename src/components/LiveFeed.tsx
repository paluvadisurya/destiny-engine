import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Activity03Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";

import type { ActiveOption } from "@/hooks/useDestinyEngine";
import type { SessionView } from "@/lib/random";
import { swatch } from "@/lib/palette";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

interface LiveFeedProps {
  activeOptions: ActiveOption[];
  view: SessionView;
  scrambling: boolean;
}

const STREAM_ROWS = 9;

interface Row {
  key: string;
  roll: number | null;
  index: number;
  value: number;
}

export function LiveFeed({ activeOptions, view, scrambling }: LiveFeedProps) {
  const n = activeOptions.length;
  const [scramble, setScramble] = React.useState(0);

  React.useEffect(() => {
    if (!scrambling || n === 0) return;
    const id = window.setInterval(() => setScramble((s) => s + 1), 70);
    return () => window.clearInterval(id);
  }, [scrambling, n]);

  let rows: Row[] = [];
  if (scrambling && n > 0) {
    rows = Array.from({ length: STREAM_ROWS }, (_, k) => ({
      key: `scramble-${scramble}-${k}`,
      roll: null,
      index: Math.floor(Math.random() * n),
      value: Math.random(),
    }));
  } else {
    rows = [...view.recentSamples]
      .reverse()
      .slice(0, STREAM_ROWS)
      .map((s) => ({ key: `s-${s.roll}`, roll: s.roll, index: s.index, value: s.value }));
  }

  return (
    <div className="glass rounded-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="label-mono flex items-center gap-2 text-muted-foreground">
          <Icon icon={Activity03Icon} size={13} className="text-primary" />
          entropy stream
        </div>
        <span
          className={cn(
            "label-mono flex items-center gap-1.5",
            scrambling ? "text-primary" : "text-muted-foreground",
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              scrambling ? "animate-pulse bg-primary" : "bg-muted-foreground/50",
            )}
          />
          {scrambling ? "live" : "crypto.getRandomValues"}
        </span>
      </div>

      <div className="space-y-0.5 font-mono text-[12px]">
        {rows.length === 0 && (
          <div className="py-8 text-center text-xs text-muted-foreground">
            Awaiting your first roll. Every draw prints here.
          </div>
        )}
        <AnimatePresence initial={false} mode="popLayout">
          {rows.map((row, i) => {
            const opt = activeOptions[row.index];
            const sw = swatch(opt?.originalIndex ?? 0);
            return (
              <motion.div
                key={row.key}
                layout
                initial={{ opacity: 0, x: -6 }}
                animate={{
                  opacity: i === 0 ? 1 : 0.4 + (1 - i / STREAM_ROWS) * 0.55,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
                className="flex items-center gap-3 rounded-sm px-2 py-1"
              >
                <span className="w-11 shrink-0 text-muted-foreground/60">
                  {row.roll === null ? "····" : String(row.roll).padStart(3, "0")}
                </span>
                <span className="w-16 shrink-0 tabular-nums text-muted-foreground">
                  {row.value.toFixed(4)}
                </span>
                <Icon
                  icon={ArrowRight01Icon}
                  size={13}
                  className="shrink-0 text-muted-foreground/40"
                />
                <span className="flex min-w-0 items-center gap-1.5">
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ background: sw.solid }}
                  />
                  <span
                    className="truncate font-sans font-medium"
                    style={{ color: sw.solid }}
                  >
                    {opt?.label ?? ""}
                  </span>
                </span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
