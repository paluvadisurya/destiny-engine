import { Infinity01Icon } from "@hugeicons/core-free-icons";

import { Input } from "@/components/ui/input";
import {
  LIMIT_PRESETS,
  MAX_LIMIT,
  type DestinyEngine,
} from "@/hooks/useDestinyEngine";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

interface TargetControlProps {
  engine: DestinyEngine;
}

export function TargetControl({ engine }: TargetControlProps) {
  const { limit, setLimit } = engine;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setLimit(null)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
            limit == null
              ? "border-primary/60 bg-primary/12 text-foreground"
              : "border-border bg-secondary/40 text-muted-foreground hover:border-storm hover:text-foreground",
          )}
        >
          <Icon icon={Infinity01Icon} size={14} />
          No limit
        </button>
        {LIMIT_PRESETS.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLimit(l)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium tabular-nums transition-colors",
              limit === l
                ? "border-primary/60 bg-primary/12 text-foreground"
                : "border-border bg-secondary/40 text-muted-foreground hover:border-storm hover:text-foreground",
            )}
          >
            {l.toLocaleString()}
          </button>
        ))}
        <Input
          type="number"
          min={1}
          max={MAX_LIMIT}
          value={limit ?? ""}
          placeholder="custom"
          onChange={(e) =>
            setLimit(e.target.value === "" ? null : Number(e.target.value))
          }
          className="h-9 w-24 text-center text-sm tabular-nums"
          aria-label="Roll limit"
        />
      </div>
      <p className="text-xs text-muted-foreground">
        {limit == null
          ? "No limit. Roll freely and lock in a winner whenever you like."
          : `Destiny crowns a winner automatically at ${limit.toLocaleString()} rolls.`}
      </p>
    </div>
  );
}
