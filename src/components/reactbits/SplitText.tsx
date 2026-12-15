import { motion, useReducedMotion } from 'motion/react';

export interface SplitTextProps {
  lines: string[];
  className?: string;
  delay?: number;
  stagger?: number;
}

/**
 * Adapted from React Bits SplitText pattern using motion/react.
 * Clips each display line inside an overflow mask and slides it smoothly into view.
 */
export function SplitText({
  lines,
  className = '',
  delay = 0.08,
  stagger = 0.09,
}: SplitTextProps) {
  const reduced = Boolean(useReducedMotion());

  return (
    <span className={className}>
      {lines.map((line, i) => (
        <span key={line + i} className="block overflow-hidden pb-[0.14em] -mb-[0.08em]">
          <motion.span
            className="block"
            initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: '105%' }}
            animate={{ opacity: 1, y: '0%' }}
            transition={{
              duration: reduced ? 0.01 : 0.78,
              delay: reduced ? 0 : delay + i * stagger,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
