import {
  Delete02Icon,
  Refresh01Icon,
  Time01Icon,
} from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import { type DestinyEngine } from "@/hooks/useDestinyEngine";
import { Icon } from "./Icon";

interface HistoryLedgerProps {
  engine: DestinyEngine;
}

function relativeTime(ts: number): string {
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

export function HistoryLedger({ engine }: HistoryLedgerProps) {
  const { history, clearHistory, loadPreset } = engine;

  if (history.length === 0) return null;

  return (
    <div className="glass rounded-card p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="label-mono flex items-center gap-2 text-muted-foreground">
          <Icon icon={Time01Icon} size={13} />
          Destiny ledger
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 gap-1.5 px-2"
          onClick={clearHistory}
        >
          <Icon icon={Delete02Icon} size={14} />
          Clear
        </Button>
      </div>

      <ul className="space-y-2">
        {history.map((h) => (
          <li
            key={h.id}
            className="group flex items-center gap-3 rounded-md border border-border/60 bg-card/40 px-3.5 py-2.5"
          >
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{h.winnerLabel}</div>
              <div className="truncate text-xs text-muted-foreground">
                {h.optionLabels.join(" · ")}
              </div>
            </div>
            <div className="shrink-0 text-right">
              <div className="label-mono tabular-nums text-muted-foreground">
                {(h.total ?? 0).toLocaleString()} rolls
              </div>
              <div className="label-mono text-muted-foreground/70">
                {relativeTime(h.at)}
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 shrink-0 rounded-sm text-muted-foreground opacity-0 transition-opacity hover:text-primary group-hover:opacity-100"
              onClick={() => loadPreset(h.optionLabels)}
              aria-label="Reload this decision"
              title="Reload this decision"
            >
              <Icon icon={Refresh01Icon} size={15} />
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
