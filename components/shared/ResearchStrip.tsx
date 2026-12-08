"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

export interface ResearchStripItem {
  id: string;
  name: string;
  summary: string;
  projects: string[];
}

// Pixels per second while the strip rolls on its own.
const ROLL_SPEED = 32;
// After a touch, wait this long before rolling again.
const TOUCH_RESUME_MS = 3000;

function StripCard({ item, hidden }: { item: ResearchStripItem; hidden?: boolean }) {
  return (
    <Link
      href={`/research/#${item.id}`}
      className="research-strip-card base-card"
      tabIndex={hidden ? -1 : undefined}
    >
      <span className="base-card-bar" aria-hidden="true" />
      <span className="research-strip-title">{item.name}</span>
      {item.summary && <span className="research-strip-summary">{item.summary}</span>}
      {item.projects.length > 0 && (
        <span className="research-strip-projects">{item.projects.join(" · ")}</span>
      )}
    </Link>
  );
}

// A horizontal strip of research directions that rolls slowly, pauses on hover, focus or touch,
// and can also be scrolled by hand. The cards are rendered twice so the roll loops without a gap.
export function ResearchStrip({ items }: { items: ResearchStripItem[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let last = performance.now();
    let position = track.scrollLeft;
    let resumeTimer: number | undefined;

    const pause = () => {
      pausedRef.current = true;
      window.clearTimeout(resumeTimer);
    };
    const resume = () => {
      pausedRef.current = false;
      position = track.scrollLeft;
    };
    const resumeLater = () => {
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(resume, TOUCH_RESUME_MS);
    };
    const resumeUnlessFocused = (event: FocusEvent) => {
      if (!track.contains(event.relatedTarget as Node | null)) resume();
    };

    const step = (now: number) => {
      const elapsed = now - last;
      last = now;
      const loopWidth = track.scrollWidth / 2;
      if (pausedRef.current || loopWidth <= track.clientWidth) {
        position = track.scrollLeft;
      } else {
        position += (ROLL_SPEED * elapsed) / 1000;
        if (position >= loopWidth) position -= loopWidth;
        track.scrollLeft = position;
      }
      frame = requestAnimationFrame(step);
    };

    track.addEventListener("pointerenter", pause);
    track.addEventListener("pointerleave", resume);
    track.addEventListener("touchstart", pause, { passive: true });
    track.addEventListener("touchend", resumeLater);
    track.addEventListener("focusin", pause);
    track.addEventListener("focusout", resumeUnlessFocused);
    frame = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(resumeTimer);
      track.removeEventListener("pointerenter", pause);
      track.removeEventListener("pointerleave", resume);
      track.removeEventListener("touchstart", pause);
      track.removeEventListener("touchend", resumeLater);
      track.removeEventListener("focusin", pause);
      track.removeEventListener("focusout", resumeUnlessFocused);
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <div ref={trackRef} className="research-strip" role="region" aria-label="Research directions">
      <div className="research-strip-row">
        {items.map((item) => (
          <StripCard key={item.id} item={item} />
        ))}
      </div>
      <div className="research-strip-row" aria-hidden="true">
        {items.map((item) => (
          <StripCard key={item.id} item={item} hidden />
        ))}
      </div>
    </div>
  );
}
