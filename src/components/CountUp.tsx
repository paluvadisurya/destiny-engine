import * as React from "react";
import { animate } from "framer-motion";

interface CountUpProps {
  value: number;
  duration?: number;
  format?: (n: number) => string;
  className?: string;
}

/** Smoothly tweens a number from its previous value to the next one. */
export function CountUp({
  value,
  duration = 1.4,
  format = (n) => Math.round(n).toLocaleString("en-US"),
  className,
}: CountUpProps) {
  const [display, setDisplay] = React.useState(() => format(value));
  const fromRef = React.useRef(value);

  React.useEffect(() => {
    const controls = animate(fromRef.current, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(format(v)),
    });
    fromRef.current = value;
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration]);

  return <span className={className}>{display}</span>;
}
