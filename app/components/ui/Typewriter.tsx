'use client';

import { useState, useEffect, useRef, memo } from 'react';

interface TypewriterProps {
  text: string;
  speed?: number;
  onComplete?: () => void;
  className?: string;
  renderContent?: (text: string) => React.ReactNode;
}

export const Typewriter = memo(function Typewriter({ text, speed = 8, onComplete, className, renderContent }: TypewriterProps) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);
  const idxRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    idxRef.current = 0;
    setDisplayed('');
    setDone(false);

    const tick = () => {
      if (idxRef.current < text.length) {
        const chunk = text.slice(idxRef.current, idxRef.current + 3);
        idxRef.current += chunk.length;
        setDisplayed(text.slice(0, idxRef.current));
        timerRef.current = setTimeout(tick, speed);
      } else {
        setDone(true);
        onComplete?.();
      }
    };
    timerRef.current = setTimeout(tick, speed);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [text, speed, onComplete]);

  const content = done ? text : displayed;
  return (
    <div className={className}>
      {renderContent ? renderContent(content) : <span>{content}</span>}
    </div>
  );
});
