import { type ReactNode } from "react";
import {
  Eraser01Icon,
  FlashIcon,
  Refresh01Icon,
} from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { OptionsEditor } from "@/components/OptionsEditor";
import { RollControls } from "@/components/RollControls";
import { TargetControl } from "@/components/TargetControl";
import { type DestinyEngine } from "@/hooks/useDestinyEngine";
import { Icon } from "./Icon";

interface ControlDeckProps {
  engine: DestinyEngine;
}

const PRESETS: { label: string; items: string[] }[] = [
  { label: "Yes / No", items: ["Yes", "No"] },
  { label: "Coin flip", items: ["Heads", "Tails"] },
  { label: "What to eat", items: ["Cook at home", "Order in", "Eat out"] },
  { label: "Team picker", items: ["Red", "Blue", "Green", "Yellow"] },
  { label: "Yes / No / Maybe", items: ["Yes", "No", "Ask again later"] },
];

function SectionLabel({ children }: { children: ReactNode }) {
  return <div className="label-mono text-muted-foreground">{children}</div>;
}

export function ControlDeck({ engine }: ControlDeckProps) {
  const { activeOptions, options, loadPreset, clearAll, resetRolls, view } =
    engine;

  return (
    <div className="glass flex flex-col gap-6 rounded-card p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <SectionLabel>The contenders</SectionLabel>
        <div className="flex items-center gap-2">
          <span className="label-mono rounded-full bg-secondary/60 px-2 py-1 text-muted-foreground">
            {activeOptions.length}/{options.length} ready
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 gap-1.5 px-2"
            onClick={clearAll}
          >
            <Icon icon={Eraser01Icon} size={14} />
            Clear
          </Button>
        </div>
      </div>

      <OptionsEditor engine={engine} />

      <div className="space-y-2.5">
        <SectionLabel>Quick starts</SectionLabel>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => loadPreset(p.items)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/40 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-storm hover:text-foreground"
            >
              <Icon icon={FlashIcon} size={12} className="text-primary/80" />
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <Separator />

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <SectionLabel>Cast your rolls</SectionLabel>
          {view.total > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 gap-1.5 px-2"
              onClick={resetRolls}
            >
              <Icon icon={Refresh01Icon} size={14} />
              Reset rolls
            </Button>
          )}
        </div>
        <RollControls engine={engine} />
      </div>

      <Separator />

      <div className="space-y-3">
        <SectionLabel>Target (optional)</SectionLabel>
        <TargetControl engine={engine} />
      </div>
    </div>
  );
}
