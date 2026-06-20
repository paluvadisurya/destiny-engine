import * as React from "react";
import confetti from "canvas-confetti";
import { Analytics } from "@vercel/analytics/react";
import {
  ArrowUpRight01Icon,
  Orbit01Icon,
  SecurityCheckIcon,
  VolumeHighIcon,
  VolumeMuteIcon,
} from "@hugeicons/core-free-icons";

import { Arena } from "@/components/Arena";
import { ControlDeck } from "@/components/ControlDeck";
import { HistoryLedger } from "@/components/HistoryLedger";
import { Icon } from "@/components/Icon";
import { Button } from "@/components/ui/button";
import { useDestinyEngine } from "@/hooks/useDestinyEngine";
import { swatch } from "@/lib/palette";
import { Sound } from "@/lib/sound";

function fireConfetti(color: string) {
  const base = {
    spread: 78,
    ticks: 220,
    gravity: 0.9,
    scalar: 1.1,
    disableForReducedMotion: true,
    colors: [color, "#e1bdff", "#af50ff", "#7f56d9", "#c4408f"],
  };
  confetti({ ...base, particleCount: 90, origin: { y: 0.35 } });
  window.setTimeout(
    () => confetti({ ...base, particleCount: 50, angle: 60, origin: { x: 0, y: 0.55 } }),
    140,
  );
  window.setTimeout(
    () => confetti({ ...base, particleCount: 50, angle: 120, origin: { x: 1, y: 0.55 } }),
    140,
  );
}

export default function App() {
  const engine = useDestinyEngine();
  const { phase, finalWinner, activeOptions, muted, setMuted } = engine;
  const celebrated = React.useRef(false);

  React.useEffect(() => {
    if (phase === "complete" && finalWinner != null) {
      if (!celebrated.current) {
        celebrated.current = true;
        const winner = activeOptions[finalWinner];
        fireConfetti(swatch(winner?.originalIndex ?? 0).solid);
        Sound.win(muted);
      }
    } else {
      celebrated.current = false;
    }
  }, [phase, finalWinner, activeOptions, muted]);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1280px] flex-col px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-9 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative grid size-11 shrink-0 place-items-center rounded-sm border border-primary/40 bg-background glow-iris">
            <Icon icon={Orbit01Icon} size={22} className="text-primary" />
          </div>
          <div>
            <h1 className="board text-sm leading-none sm:text-base">
              Destiny <span className="iris-text">Engine</span>
            </h1>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Leave the impossible choice to pure chance.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="label-mono hidden items-center gap-1.5 rounded-full border border-border/70 bg-secondary/40 px-3 py-2 text-muted-foreground sm:inline-flex">
            <Icon icon={SecurityCheckIcon} size={14} className="text-primary" />
            bias-free csprng
          </span>
          <Button
            variant="outline"
            size="icon"
            className="size-10"
            onClick={() => setMuted(!muted)}
            aria-label={muted ? "Unmute sound" : "Mute sound"}
            title={muted ? "Unmute sound" : "Mute sound"}
          >
            <Icon icon={muted ? VolumeMuteIcon : VolumeHighIcon} size={18} />
          </Button>
        </div>
      </header>

      <main className="grid flex-1 items-start gap-5 lg:grid-cols-[minmax(0,400px)_1fr]">
        <div className="flex flex-col gap-5">
          <ControlDeck engine={engine} />
          <HistoryLedger engine={engine} />
        </div>
        <Arena engine={engine} />
      </main>

      <footer className="mt-12 border-t border-border/60 pt-5">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-xs text-muted-foreground">
            Every draw comes from{" "}
            <code className="rounded-sm bg-secondary/60 px-1.5 py-0.5 font-mono text-[11px] text-foreground/80">
              crypto.getRandomValues
            </code>{" "}
            with rejection sampling. Provably unbiased, never seeded.
          </p>
          <a
            href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues"
            target="_blank"
            rel="noreferrer"
            className="label-mono inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
          >
            how the randomness works
            <Icon icon={ArrowUpRight01Icon} size={13} />
          </a>
        </div>
        <div className="label-mono mt-4 flex items-center justify-between text-slate">
          <span>+ leave it to destiny</span>
          <span className="tabular-nums">37.3861° N, 122.0839° W</span>
        </div>
      </footer>
      <Analytics />
    </div>
  );
}
