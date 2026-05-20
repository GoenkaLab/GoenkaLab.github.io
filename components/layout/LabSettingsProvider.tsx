"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type NavLayout = "sidebar" | "topbar";

interface LabSettingsContextValue {
  navLayout: NavLayout;
  setNavLayout: (layout: NavLayout) => void;
  layoutControlsVisible: boolean;
}

const STORAGE_KEY = "lab-nav-layout";

function storedNavLayout(): NavLayout | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "topbar" || saved === "sidebar" ? saved : null;
  } catch {
    return null;
  }
}

const LabSettingsContext = createContext<LabSettingsContextValue | undefined>(
  undefined,
);

export function LabSettingsProvider({ children }: { children: ReactNode }) {
  const [navLayout, setNavLayoutState] = useState<NavLayout>("sidebar");
  const [layoutControlsVisible, setLayoutControlsVisible] = useState(false);

  const toggleLayoutControls = useCallback(() => {
    setLayoutControlsVisible((visible) => {
      const nextVisible = !visible;
      setNavLayoutState(nextVisible ? (storedNavLayout() ?? "sidebar") : "sidebar");
      return nextVisible;
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "d") {
        event.preventDefault();
        toggleLayoutControls();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleLayoutControls]);

  const setNavLayout = useCallback((layout: NavLayout) => {
    setNavLayoutState(layout);
    try {
      localStorage.setItem(STORAGE_KEY, layout);
    } catch {
      return;
    }
  }, []);

  return (
    <LabSettingsContext.Provider value={{ navLayout, setNavLayout, layoutControlsVisible }}>
      {children}
    </LabSettingsContext.Provider>
  );
}

export function useLabSettings() {
  const ctx = useContext(LabSettingsContext);
  if (!ctx) {
    throw new Error("useLabSettings must be used within a LabSettingsProvider");
  }
  return ctx;
}
