"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
} from "react";
import { cx } from "./MarkdownText";
import { ResearchAbstractionVisual, RESEARCH_STAGES } from "./ResearchAbstractionVisual";

const AUTO_ROTATE_MS = 4000;
const CLICK_LOCK_MS = 7000;

function Visual({
  activeStageIndex,
  reducedMotion,
}: {
  activeStageIndex: number;
  reducedMotion: boolean;
}) {
  return (
    <div className="narrative-visual-frame">
      <ResearchAbstractionVisual
        activeStageIndex={activeStageIndex}
        reducedMotion={reducedMotion}
      />
    </div>
  );
}

function ListNarrative({ reducedMotion }: { reducedMotion: boolean }) {
  const clickTimeoutRef = useRef<number | null>(null);
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [selectionMode, setSelectionMode] = useState<
    "auto" | "hover" | "click"
  >("auto");
  const stageCount = RESEARCH_STAGES.length;

  const clearClickTimeout = useCallback(() => {
    if (clickTimeoutRef.current === null) return;
    window.clearTimeout(clickTimeoutRef.current);
    clickTimeoutRef.current = null;
  }, []);

  const returnToAuto = useCallback(() => {
    clearClickTimeout();
    setSelectionMode("auto");
  }, [clearClickTimeout]);

  useEffect(() => {
    if (reducedMotion || selectionMode !== "auto") return;
    const interval = window.setInterval(() => {
      setActiveStageIndex((i) => (i + 1) % stageCount);
    }, AUTO_ROTATE_MS);
    return () => window.clearInterval(interval);
  }, [reducedMotion, selectionMode, stageCount]);

  useEffect(() => clearClickTimeout, [clearClickTimeout]);

  const handleListBlur = (event: FocusEvent<HTMLOListElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node)) return;
    if (selectionMode !== "click") returnToAuto();
  };

  return (
    <div className="narrative-list-layout">
      <div className="narrative-list-copy">
        <ol
          className="narrative-stage-list"
          onMouseLeave={() => selectionMode === "hover" && returnToAuto()}
          onBlur={handleListBlur}
        >
          {RESEARCH_STAGES.map((stage, index) => {
            const active = index === activeStageIndex;
            return (
              <li
                key={stage.key}
                className={cx(
                  "narrative-stage-item",
                  active ? "opacity-100" : "opacity-[0.42]",
                )}
              >
                <button
                  type="button"
                  className="narrative-stage-button"
                  aria-current={active ? "step" : undefined}
                  aria-pressed={active}
                  onMouseEnter={() => {
                    clearClickTimeout();
                    setActiveStageIndex(index);
                    setSelectionMode("hover");
                  }}
                  onFocus={() => {
                    clearClickTimeout();
                    setActiveStageIndex(index);
                    setSelectionMode("hover");
                  }}
                  onClick={() => {
                    clearClickTimeout();
                    setActiveStageIndex(index);
                    setSelectionMode("click");
                    clickTimeoutRef.current = window.setTimeout(() => {
                      clickTimeoutRef.current = null;
                      setSelectionMode("auto");
                    }, CLICK_LOCK_MS);
                  }}
                >
                  <span
                    className={cx(
                      "font-mono narrative-stage-index",
                      active ? "text-accent" : "text-muted-foreground",
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={cx(
                      "font-mono narrative-stage-label uppercase tracking-widest",
                      !active && "text-muted-foreground",
                    )}
                  >
                    {stage.label}
                  </span>
                  <span
                    className={cx(
                      "narrative-stage-description",
                      !active && "text-muted-foreground",
                    )}
                  >
                    {stage.description}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="narrative-list-visual">
        <Visual activeStageIndex={activeStageIndex} reducedMotion={reducedMotion} />
      </div>
    </div>
  );
}

function TabsNarrative({ reducedMotion }: { reducedMotion: boolean }) {
  const tabId = useId();
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const stageCount = RESEARCH_STAGES.length;

  const selectStage = (i: number) =>
    setActiveStageIndex((i + stageCount) % stageCount);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, number> = {
      ArrowRight: activeStageIndex + 1,
      ArrowLeft: activeStageIndex - 1,
      Home: 0,
      End: stageCount - 1,
    };
    const next = map[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const wrapped = (next + stageCount) % stageCount;
    selectStage(wrapped);
    const tabs =
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    tabs[wrapped]?.focus();
  };

  return (
    <div className="narrative-tabs-layout">
      <div
        className="narrative-tabs"
        role="tablist"
        aria-label="Research narrative stages"
        onKeyDown={handleKeyDown}
      >
        {RESEARCH_STAGES.map((stage, index) => {
          const selected = index === activeStageIndex;
          return (
            <button
              key={stage.key}
              id={`${tabId}-${stage.key}-tab`}
              className="narrative-tab"
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${tabId}-${stage.key}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => selectStage(index)}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              {stage.label}
            </button>
          );
        })}
      </div>
      {RESEARCH_STAGES.map((stage, index) => (
        <div
          key={stage.key}
          id={`${tabId}-${stage.key}-panel`}
          className="narrative-tab-panel"
          role="tabpanel"
          aria-labelledby={`${tabId}-${stage.key}-tab`}
          hidden={index !== activeStageIndex}
        >
          <h3>{stage.description}</h3>
        </div>
      ))}
      <Visual activeStageIndex={activeStageIndex} reducedMotion={reducedMotion} />
    </div>
  );
}

export function ResearchNarrative() {
  const [isCompact, setIsCompact] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const compactQuery = window.matchMedia("(max-width: 640px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setIsCompact(compactQuery.matches);
      setReducedMotion(motionQuery.matches);
    };
    sync();
    compactQuery.addEventListener("change", sync);
    motionQuery.addEventListener("change", sync);
    return () => {
      compactQuery.removeEventListener("change", sync);
      motionQuery.removeEventListener("change", sync);
    };
  }, []);

  return isCompact || reducedMotion ? (
    <TabsNarrative reducedMotion={reducedMotion} />
  ) : (
    <ListNarrative reducedMotion={reducedMotion} />
  );
}
