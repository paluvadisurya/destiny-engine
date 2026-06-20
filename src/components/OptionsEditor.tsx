import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Add01Icon,
  Cancel01Icon,
  DragDropVerticalIcon,
} from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  MAX_OPTIONS,
  MIN_OPTIONS,
  type DestinyEngine,
} from "@/hooks/useDestinyEngine";
import { swatch } from "@/lib/palette";
import { Icon } from "./Icon";

interface OptionsEditorProps {
  engine: DestinyEngine;
}

export function OptionsEditor({ engine }: OptionsEditorProps) {
  const { options, addOption, removeOption, updateOption } = engine;
  const inputs = React.useRef(new Map<string, HTMLInputElement>());
  const prevLen = React.useRef(options.length);

  React.useEffect(() => {
    if (options.length > prevLen.current) {
      const last = options[options.length - 1];
      inputs.current.get(last.id)?.focus();
    }
    prevLen.current = options.length;
  }, [options]);

  const handleKey = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number,
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (index === options.length - 1) {
        if (options.length < MAX_OPTIONS) addOption();
      } else {
        const next = options[index + 1];
        inputs.current.get(next.id)?.focus();
      }
    }
    if (
      e.key === "Backspace" &&
      e.currentTarget.value === "" &&
      options.length > MIN_OPTIONS
    ) {
      e.preventDefault();
      const prev = options[index - 1];
      removeOption(options[index].id);
      if (prev) inputs.current.get(prev.id)?.focus();
    }
  };

  return (
    <div className="space-y-2">
      <AnimatePresence initial={false}>
        {options.map((opt, index) => {
          const sw = swatch(index);
          const filled = opt.label.trim().length > 0;
          return (
            <motion.div
              key={opt.id}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="group flex items-center gap-1.5"
            >
              <Icon
                icon={DragDropVerticalIcon}
                size={16}
                className="shrink-0 text-muted-foreground/30"
              />
              <div className="relative flex-1">
                <span
                  className="absolute left-3.5 top-1/2 size-2.5 -translate-y-1/2 rounded-full transition-all"
                  style={{
                    background: filled ? sw.solid : "hsl(260 9% 26%)",
                    boxShadow: filled ? `0 0 10px ${sw.solid}` : "none",
                  }}
                />
                <Input
                  ref={(el) => {
                    if (el) inputs.current.set(opt.id, el);
                    else inputs.current.delete(opt.id);
                  }}
                  value={opt.label}
                  onChange={(e) => updateOption(opt.id, e.target.value)}
                  onKeyDown={(e) => handleKey(e, index)}
                  placeholder={`Option ${index + 1}`}
                  maxLength={40}
                  className="pl-8"
                  aria-label={`Option ${index + 1}`}
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-9 shrink-0 rounded-sm text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100 disabled:hidden"
                onClick={() => removeOption(opt.id)}
                disabled={options.length <= MIN_OPTIONS}
                aria-label="Remove option"
              >
                <Icon icon={Cancel01Icon} size={16} />
              </Button>
            </motion.div>
          );
        })}
      </AnimatePresence>

      <Button
        type="button"
        variant="outline"
        className="w-full rounded-sm border-dashed text-sm"
        onClick={addOption}
        disabled={options.length >= MAX_OPTIONS}
      >
        <Icon icon={Add01Icon} size={16} />
        {options.length >= MAX_OPTIONS
          ? `Maximum ${MAX_OPTIONS} options`
          : "Add option"}
      </Button>
    </div>
  );
}
