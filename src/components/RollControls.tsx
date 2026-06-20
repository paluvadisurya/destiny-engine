import {
  DiceFaces05Icon,
  Layers01Icon,
} from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BATCH_PRESETS,
  MAX_BATCH,
  type DestinyEngine,
} from "@/hooks/useDestinyEngine";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

interface RollControlsProps {
  engine: DestinyEngine;
}

export function RollControls({ engine }: RollControlsProps) {
  const { rollOnce, rollBatch, batchSize, setBatchSize, canRoll, atLimit } =
    engine;

  return (
    <div className="space-y-3">
      <Button
        type="button"
        size="lg"
        disabled={!canRoll}
        onClick={rollOnce}
        className={cn(
          "group relative h-14 w-full overflow-hidden rounded-full border border-primary/70 bg-background",
          "board text-sm text-foreground glow-iris",
          "hover:shadow-[0_0_46px_-4px_hsl(var(--ring)/0.85)]",
          canRoll && "shimmer",
        )}
      >
        <Icon icon={DiceFaces05Icon} size={20} className="text-primary" />
        roll once
      </Button>

      <div className="flex items-stretch gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={!canRoll}
          onClick={rollBatch}
          className="board h-11 flex-1 text-xs"
        >
          <Icon icon={Layers01Icon} size={16} />
          roll x{batchSize.toLocaleString()}
        </Button>
        <Input
          type="number"
          min={1}
          max={MAX_BATCH}
          value={batchSize}
          onChange={(e) => setBatchSize(Number(e.target.value))}
          className="h-11 w-20 text-center text-sm tabular-nums"
          aria-label="Batch size"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {BATCH_PRESETS.map((b) => (
          <button
            key={b}
            type="button"
            onClick={() => setBatchSize(b)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium tabular-nums transition-colors",
              batchSize === b
                ? "border-primary/60 bg-primary/12 text-foreground"
                : "border-border bg-secondary/40 text-muted-foreground hover:border-storm hover:text-foreground",
            )}
          >
            x{b.toLocaleString()}
          </button>
        ))}
      </div>

      {atLimit && (
        <p className="label-mono text-muted-foreground">
          target reached. keep rolling or reset to continue.
        </p>
      )}
    </div>
  );
}
