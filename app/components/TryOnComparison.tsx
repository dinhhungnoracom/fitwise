"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import styles from "./TryOnComparison.module.css";

type Props = {
  before: string;
  after: string;
  garment: string;
  demo?: boolean;
};

export function TryOnComparison({ before, after, garment, demo = false }: Props) {
  const [split, setSplit] = useState(50);
  const [beforeFailed, setBeforeFailed] = useState(false);
  const [afterFailed, setAfterFailed] = useState(false);
  const failed = beforeFailed || afterFailed;
  const subject = demo ? "Synthetic adult model" : "Your photo";
  const valueText = `${split}% original, ${100 - split}% AI try-on`;

  const drag = useRef<{ id: number; x: number; y: number; horizontal: boolean } | null>(null);

  function move(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    if (!active || active.id !== event.pointerId) return;
    const dx = Math.abs(event.clientX - active.x);
    const dy = Math.abs(event.clientY - active.y);
    if (!active.horizontal) {
      if (dy > dx && dy > 5) {
        drag.current = null;
        return;
      }
      if (event.type !== "pointerup" && dx < 4) return;
      active.horizontal = true;
    }
    const { left, width } = event.currentTarget.getBoundingClientRect();
    setSplit(Math.max(0, Math.min(100, Math.round((event.clientX - left) * 100 / width))));
  }

  function retryImages() {
    setBeforeFailed(false);
    setAfterFailed(false);
  }

  return (
    <div className={styles.comparison} style={{ "--split": `${split}%` } as CSSProperties}>
      <div
        className={styles.stage}
        onPointerDown={(event) => {
          if (failed || !event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false };
          event.currentTarget.querySelector("input")?.focus({ preventScroll: true });
        }}
        onPointerMove={move}
        onPointerUp={move}
        onLostPointerCapture={(event) => {
          if (drag.current?.id === event.pointerId) drag.current = null;
        }}
      >
        {!beforeFailed && (
          <img
            className={styles.original}
            src={before}
            alt={`${subject} before the try-on`}
            width={demo ? 1024 : undefined}
            height={demo ? 1536 : undefined}
            draggable={false}
            onError={() => setBeforeFailed(true)}
          />
        )}
        {!afterFailed && (
          <img
            className={failed ? styles.original : styles.result}
            src={after}
            alt={`AI-generated try-on of the ${garment}`}
            draggable={false}
            onError={() => setAfterFailed(true)}
          />
        )}
        {!failed && (
          <>
            {split >= 30 && <span className={styles.before} aria-hidden="true">Before</span>}
            {split <= 65 && <span className={styles.after} aria-hidden="true">After</span>}
            <span className={styles.divider} aria-hidden="true" />
            <span className={styles.handle} aria-hidden="true" />
            <input
              className={styles.slider}
              type="range"
              min="0"
              max="100"
              value={split}
              aria-label={`Compare before and after trying on the ${garment}`}
              aria-valuetext={valueText}
              onChange={(event) => setSplit(event.currentTarget.valueAsNumber)}
            />
          </>
        )}
      </div>
      {failed && (
        <p className="note" role="status">
          {afterFailed ? "The AI try-on couldn’t load." : "The original couldn’t load. Showing the AI-generated try-on."}
          {" "}<button type="button" onClick={retryImages}>Retry image</button>
        </p>
      )}
    </div>
  );
}
