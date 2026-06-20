import type { IconSvgElement } from "@hugeicons/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight01Icon,
  Atom01Icon,
  CheckmarkBadge01Icon,
  Eraser01Icon,
  FlashIcon,
  Refresh01Icon,
  Settings01Icon,
  Task01Icon,
} from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import { Reactor } from "@/components/Reactor";
import { LiveFeed } from "@/components/LiveFeed";
import { Progress } from "@/components/Progress";
import { WinnerBanner } from "@/components/WinnerBanner";
import { StatGrid } from "@/components/StatGrid";
import { DistributionBars } from "@/components/DistributionBars";
import { type DestinyEngine } from "@/hooks/useDestinyEngine";
import { Icon } from "./Icon";

interface ArenaProps {
  engine: DestinyEngine;
}

const HOW_IT_WORKS: { icon: IconSvgElement; title: string; body: string }[] = [
  {
    icon: Task01Icon,
    title: "Name the contenders",
    body: "Add two or more choices you are torn between.",
  },
  {
    icon: Settings01Icon,
    title: "Roll your way",
    body: "Tap once and again, or fire a bulk batch. No limit unless you set one.",
  },
  {
    icon: Atom01Icon,
    title: "Let destiny decide",
    body: "Cryptographic entropy, no seed, no bias, crowns a winner.",
  },
];

export function Arena({ engine }: ArenaProps) {
  const {
    phase,
    activeOptions,
    view,
    finalWinner,
    spin,
    muted,
    canRoll,
    limit,
    progress,
    remaining,
    rollingKind,
    lockIn,
    resetRolls,
    keepRolling,
    clearAll,
  } = engine;

  const total = view.total;
  const isComplete = finalWinner != null;
  const hasRolls = total > 0;
  const highlightIndex = isComplete ? finalWinner : view.leaderIndex;

  return (
    <div className="flex flex-col gap-5">
      <div className="glass relative overflow-hidden rounded-card p-6 pb-7 sm:p-8">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent" />
        <Reactor
          phase={phase}
          activeOptions={activeOptions}
          view={view}
          winnerIndex={finalWinner}
          spin={spin}
          muted={muted}
          canRoll={canRoll}
        />
      </div>

      <AnimatePresence mode="wait">
        {hasRolls ? (
          <motion.div
            key="session"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col gap-5"
          >
            {isComplete && (
              <>
                <WinnerBanner
                  activeOptions={activeOptions}
                  view={view}
                  winnerIndex={finalWinner}
                  tieBroken={view.isTie}
                />
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button
                    size="lg"
                    variant="primary"
                    className="board h-12 flex-1 text-xs"
                    onClick={keepRolling}
                  >
                    <Icon icon={ArrowRight01Icon} size={18} className="text-primary" />
                    keep rolling
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="board h-12 flex-1 text-xs"
                    onClick={resetRolls}
                  >
                    <Icon icon={Refresh01Icon} size={18} />
                    reset rolls
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="board h-12 flex-1 text-xs"
                    onClick={clearAll}
                  >
                    <Icon icon={Eraser01Icon} size={18} />
                    new decision
                  </Button>
                </div>
              </>
            )}

            <Progress
              total={total}
              limit={limit}
              progress={progress}
              remaining={remaining}
            />

            {!isComplete && (
              <Button
                size="lg"
                variant="primary"
                className="board h-12 w-full text-xs"
                onClick={lockIn}
              >
                <Icon icon={CheckmarkBadge01Icon} size={18} className="text-primary" />
                lock in the leader
              </Button>
            )}

            <StatGrid view={view} highlightIndex={highlightIndex} />
            <DistributionBars
              activeOptions={activeOptions}
              view={view}
              highlightIndex={highlightIndex}
            />
            <LiveFeed
              activeOptions={activeOptions}
              view={view}
              scrambling={rollingKind === "batch"}
            />
          </motion.div>
        ) : (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-5"
          >
            {phase === "rolling" && (
              <div className="board flex items-center justify-center gap-2 text-xs text-primary">
                <Icon icon={FlashIcon} size={15} className="animate-pulse" />
                harvesting entropy
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-3">
              {HOW_IT_WORKS.map((step, i) => (
                <div key={step.title} className="glass rounded-card p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="inline-flex size-9 items-center justify-center rounded-sm bg-primary/12 text-primary">
                      <Icon icon={step.icon} size={18} />
                    </span>
                    <span className="serif stencil text-4xl leading-none">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="text-sm font-semibold">{step.title}</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {step.body}
                  </div>
                </div>
              ))}
            </div>
            <LiveFeed activeOptions={activeOptions} view={view} scrambling={false} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
