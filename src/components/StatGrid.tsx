import type { ReactNode } from "react";
import type { IconSvgElement } from "@hugeicons/react";
import {
  Atom01Icon,
  Award01Icon,
  ChartIncreaseIcon,
  DiceFaces05Icon,
  Exchange01Icon,
  JusticeScale01Icon,
} from "@hugeicons/core-free-icons";

import type { SessionView } from "@/lib/random";
import { cn } from "@/lib/utils";
import { CountUp } from "./CountUp";
import { Icon } from "./Icon";

interface StatGridProps {
  view: SessionView;
  highlightIndex: number;
}

interface Tile {
  icon: IconSvgElement;
  label: string;
  value: ReactNode;
  hint: string;
  tone?: "primary" | "accent" | "default";
}

export function StatGrid({ view, highlightIndex }: StatGridProps) {
  const shares = view.stats.map((s) => s.share).sort((a, b) => b - a);
  const topShare = view.stats[highlightIndex]?.share ?? 0;
  const runnerUp = shares[1] ?? 0;
  const marginPts = (topShare - runnerUp) * 100;
  const topStreak = view.stats[highlightIndex]?.longestStreak ?? 0;

  const tiles: Tile[] = [
    {
      icon: DiceFaces05Icon,
      label: "Rolls cast",
      value: <CountUp value={view.total} duration={0.6} />,
      hint: "Independent crypto draws",
    },
    {
      icon: Award01Icon,
      label: "Top share",
      value: (
        <>
          <CountUp value={topShare * 100} duration={0.6} format={(v) => v.toFixed(1)} />%
        </>
      ),
      hint: "Held by the leader",
      tone: "primary",
    },
    {
      icon: ChartIncreaseIcon,
      label: "Margin",
      value: (
        <>
          +<CountUp value={marginPts} duration={0.6} format={(v) => v.toFixed(1)} />
          <span className="ml-0.5 text-base font-medium text-muted-foreground">
            pts
          </span>
        </>
      ),
      hint: "Lead over runner-up",
    },
    {
      icon: JusticeScale01Icon,
      label: "Fairness",
      value: (
        <>
          <CountUp value={view.fairness * 100} duration={0.6} format={(v) => v.toFixed(0)} />%
        </>
      ),
      hint: "Closeness to a perfect split",
      tone: "accent",
    },
    {
      icon: Atom01Icon,
      label: "Entropy balance",
      value: <CountUp value={view.meanValue} duration={0.6} format={(v) => v.toFixed(3)} />,
      hint: "Mean reading, ideal 0.500",
    },
    {
      icon: Exchange01Icon,
      label: "Lead changes",
      value: <CountUp value={view.leadChanges} duration={0.6} />,
      hint: `Longest streak x${topStreak}`,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {tiles.map((tile) => (
        <div key={tile.label} className="glass relative overflow-hidden rounded-card p-4">
          <div
            className={cn(
              "mb-3 inline-flex size-9 items-center justify-center rounded-sm",
              tile.tone === "primary"
                ? "bg-primary/15 text-primary"
                : tile.tone === "accent"
                  ? "bg-accent text-accent-foreground"
                  : "bg-secondary text-muted-foreground",
            )}
          >
            <Icon icon={tile.icon} size={18} />
          </div>
          <div className="text-2xl font-bold tabular-nums tracking-tight">
            {tile.value}
          </div>
          <div className="mt-0.5 text-xs font-medium text-foreground/80">
            {tile.label}
          </div>
          <div className="label-mono mt-1 text-muted-foreground">{tile.hint}</div>
        </div>
      ))}
    </div>
  );
}
