"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import lyricsData from "../lyrics.json";

type Line = { t: number; text: string };
const LINES: Line[] = lyricsData as Line[];

export default function LyricsView({ time }: { time: number }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [activeIdx, setActiveIdx] = useState(-1);

  const ends = useMemo(() => {
    return LINES.map((l, i) => (i + 1 < LINES.length ? LINES[i + 1].t : l.t + 6));
  }, []);

  // Find current line via binary search
  useEffect(() => {
    let lo = 0, hi = LINES.length - 1, idx = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (LINES[mid].t <= time) {
        idx = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    if (idx >= 0 && time > ends[idx] + 0.4) idx = -1; // gap (e.g. instrumental)
    setActiveIdx(idx);
  }, [time, ends]);

  // Smooth-scroll active line into the centre
  useEffect(() => {
    if (activeIdx < 0) return;
    const el = lineRefs.current[activeIdx];
    const c = containerRef.current;
    if (!el || !c) return;
    const target = el.offsetTop - c.clientHeight / 2 + el.clientHeight / 2;
    c.scrollTo({ top: target, behavior: "smooth" });
  }, [activeIdx]);

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900/50 backdrop-blur p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm font-semibold tracking-tight text-neutral-200">Lyrics</div>
        <div className="text-[10px] uppercase tracking-[0.2em] text-neutral-500">Synced</div>
      </div>
      <div
        ref={containerRef}
        className="relative h-72 overflow-y-auto pr-2 [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]"
      >
        <div className="py-24 space-y-4">
          {LINES.map((l, i) => {
            const isActive = i === activeIdx;
            const isPast = activeIdx >= 0 && i < activeIdx;
            return (
              <div
                key={i}
                ref={(el) => { lineRefs.current[i] = el; }}
                className={[
                  "px-1 transition-[color,transform,opacity] duration-300 ease-out",
                  isActive
                    ? "text-2xl md:text-[28px] font-semibold text-white scale-[1.02]"
                    : isPast
                      ? "text-lg md:text-xl text-neutral-600"
                      : "text-lg md:text-xl text-neutral-400",
                ].join(" ")}
              >
                {l.text}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
