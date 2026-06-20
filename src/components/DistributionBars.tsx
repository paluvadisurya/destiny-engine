import * as React from "react";
import { motion } from "framer-motion";
import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  CrownIcon,
  MinusSignIcon,
} from "@hugeicons/core-free-icons";

import type { ActiveOption } from "@/hooks/useDestinyEngine";
import type { SessionView } from "@/lib/random";
import { swatch } from "@/lib/palette";
import { cn } from "@/lib/utils";
import { CountUp } from "./CountUp";
import { Icon } from "./Icon";

interface DistributionBarsProps {
  activeOptions: ActiveOption[];
  view: SessionView;
  highlightIndex: number;
}

export function DistributionBars({
  activeOptions,
  view,
  highlightIndex,
}: DistributionBarsProps) {
  const maxShare = Math.max(...view.stats.map((s) => s.share), 0.0001);

  const ranked = React.useMemo(
    () =>
      activeOptions
        .map((opt, i) => ({ opt, i, stat: view.stats[i] }))
        .sort((a, b) => b.stat.count - a.stat.count),
    [activeOptions, view],
  );

  return (
    <div className="space-y-2">
      {ranked.map(({ opt, i, stat }, rank) => {
        const sw = swatch(opt.originalIndex);
        const isLeader = i === highlightIndex;
        const devPct = stat.deviation * 100;
        const flat = Math.abs(devPct) < 0.5 || view.total === 0;
        return (
          <motion.div
            key={opt.id}
            layout
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className={cn(
              "relative overflow-hidden rounded-md border px-3.5 py-3 transition-colors",
              isLeader
                ? "border-primary/40 bg-primary/[0.07]"
                : "border-border/60 bg-card/40",
            )}
          >
            <div className="mb-2 flex items-center gap-2.5">
              <span className="label-mono w-5 shrink-0 text-center text-muted-foreground">
                {String(rank + 1).padStart(2, "0")}
              </span>
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ background: sw.solid, boxShadow: `0 0 10px ${sw.solid}` }}
              />
              <span className="flex min-w-0 flex-1 items-center gap-1.5">
                <span className="truncate text-sm font-semibold" title={opt.label}>
                  {opt.label}
                </span>
                {isLeader && view.total > 0 && (
                  <Icon icon={CrownIcon} size={14} className="shrink-0 text-primary" />
                )}
              </span>
              <span className="shrink-0 text-right text-sm font-semibold tabular-nums">
                <CountUp value={stat.count} duration={0.6} />
                <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                  {(stat.share * 100).toFixed(1)}%
                </span>
              </span>
            </div>

            <div className="flex items-center gap-3 pl-7">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary/70">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: sw.gradient }}
                  animate={{ width: `${(stat.share / maxShare) * 100}%` }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
              <span
                className={cn(
                  "flex w-16 shrink-0 items-center justify-end gap-0.5 text-[11px] font-medium tabular-nums",
                  flat
                    ? "text-muted-foreground"
                    : devPct > 0
                      ? "text-lavender"
                      : "text-slate",
                )}
                title="Deviation from a perfectly even split"
              >
                <Icon
                  icon={flat ? MinusSignIcon : devPct > 0 ? ArrowUp01Icon : ArrowDown01Icon}
                  size={12}
                />
                {view.total === 0 ? "0.0%" : `${devPct > 0 ? "+" : ""}${devPct.toFixed(1)}%`}
              </span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
