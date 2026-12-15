import { useEffect, useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

export interface MagnetProps {
  children: ReactNode;
  padding?: number;
  strength?: number;
  className?: string;
}

/**
 * Adapted from React Bits Magnet pattern using motion/react springs (zero React re-renders on mousemove).
 * Disabled automatically on touch devices and prefers-reduced-motion.
 */
export function Magnet({
  children,
  padding = 48,
  strength = 4.5,
  className = '',
}: MagnetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = Boolean(useReducedMotion());
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 220, damping: 22, mass: 0.5 });
  const y = useSpring(rawY, { stiffness: 220, damping: 22, mass: 0.5 });

  useEffect(() => {
    if (reduced) return;
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    const onMove = (e: MouseEvent) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      if (
        Math.abs(dx) < rect.width / 2 + padding &&
        Math.abs(dy) < rect.height / 2 + padding
      ) {
        rawX.set(dx / strength);
        rawY.set(dy / strength);
      } else {
        rawX.set(0);
        rawY.set(0);
      }
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [padding, strength, reduced, rawX, rawY]);

  return (
    <motion.div
      ref={ref}
      style={reduced ? undefined : { x, y }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}
