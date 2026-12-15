import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·';

export interface DecryptedTextProps {
  text: string;
  className?: string;
}

/**
 * Adapted from React Bits DecryptedText pattern — triggers a restrained scramble on hover.
 */
export function DecryptedText({ text, className = '' }: DecryptedTextProps) {
  const reduced = Boolean(useReducedMotion());
  const [display, setDisplay] = useState(text);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  const runScramble = () => {
    if (reduced) return;
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    let step = 0;
    const totalSteps = text.length + 4;
    timerRef.current = window.setInterval(() => {
      step += 1;
      const revealed = Math.floor((step / totalSteps) * text.length);
      let next = '';
      for (let i = 0; i < text.length; i++) {
        if (text[i] === ' ' || i < revealed) {
          next += text[i];
        } else {
          next += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }
      setDisplay(next);
      if (step >= totalSteps) {
        setDisplay(text);
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
      }
    }, 28);
  };

  return (
    <span onMouseEnter={runScramble} className={className}>
      {display}
    </span>
  );
}
