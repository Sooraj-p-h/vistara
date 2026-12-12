import { useEffect, useState } from 'react';
import './TypewriterText.css';

/**
 * Renders text with a smooth, real-time typewriter reveal and a blinking cursor.
 * Reserves the full multi-line layout upfront to prevent layout shift.
 */
export function TypewriterText({
  text,
  speed = 42,
  startDelay = 160,
  cursorFadeDelay = 1400,
}) {
  const [visibleCount, setVisibleCount] = useState(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return text.length;
    }
    return 0;
  });
  const [isCursorHidden, setIsCursorHidden] = useState(false);

  const isComplete = visibleCount >= text.length;

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisibleCount(text.length);
      setIsCursorHidden(true);
      return;
    }

    setVisibleCount(0);
    setIsCursorHidden(false);

    let timeoutId;
    let currentIndex = 0;

    const typeNextChar = () => {
      currentIndex += 1;
      setVisibleCount(currentIndex);

      if (currentIndex < text.length) {
        const nextChar = text[currentIndex];
        // Slightly faster on spaces and subtle natural cadence on characters
        const jitter = nextChar === ' ' ? -10 : (currentIndex % 3) * 4 - 4;
        timeoutId = window.setTimeout(typeNextChar, Math.max(20, speed + jitter));
      }
    };

    timeoutId = window.setTimeout(typeNextChar, startDelay);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [text, speed, startDelay]);

  useEffect(() => {
    if (!isComplete) {
      return;
    }

    const fadeTimer = window.setTimeout(() => {
      setIsCursorHidden(true);
    }, cursorFadeDelay);

    return () => {
      window.clearTimeout(fadeTimer);
    };
  }, [isComplete, cursorFadeDelay]);

  return (
    <span className="typewriter-wrapper">
      <span className="sr-only">{text}</span>
      <span className="typewriter-placeholder" aria-hidden="true">
        {text}
      </span>
      <span className="typewriter-live" aria-hidden="true">
        {text.slice(0, visibleCount)}
        <span
          className={`typewriter-cursor${isComplete ? ' is-complete' : ''}${
            isCursorHidden ? ' is-hidden' : ''
          }`}
        />
      </span>
    </span>
  );
}
