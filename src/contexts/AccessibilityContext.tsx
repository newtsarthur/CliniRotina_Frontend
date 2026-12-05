"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type FontSize = 100 | 112 | 125;

interface AccessibilityContextType {
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
  highContrast: boolean;
  toggleHighContrast: () => void;
  speaking: boolean;
  toggleSpeak: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

const STORAGE_KEY = "clinirotina-a11y";

function loadSettings(): { fontSize: FontSize; highContrast: boolean } {
  if (typeof window === "undefined") return { fontSize: 100, highContrast: false };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { fontSize: 100, highContrast: false };
}

function saveSettings(fontSize: FontSize, highContrast: boolean) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ fontSize, highContrast }));
  } catch {
    // ignore
  }
}

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [fontSize, setFontSizeState] = useState<FontSize>(100);
  const [highContrast, setHighContrastState] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [utterance, setUtterance] = useState<SpeechSynthesisUtterance | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const { fontSize: savedFontSize, highContrast: savedHighContrast } = loadSettings();
    setFontSizeState(savedFontSize);
    setHighContrastState(savedHighContrast);
    applyFontSize(savedFontSize);
    applyHighContrast(savedHighContrast);
  }, []);

  const applyFontSize = (size: FontSize) => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.remove("font-size-100", "font-size-112", "font-size-125");
      document.documentElement.classList.add(`font-size-${size}`);
    }
  };

  const applyHighContrast = (enabled: boolean) => {
    if (typeof document !== "undefined") {
      if (enabled) document.documentElement.classList.add("high-contrast");
      else document.documentElement.classList.remove("high-contrast");
    }
  };

  const setFontSize = (size: FontSize) => {
    setFontSizeState(size);
    applyFontSize(size);
    saveSettings(size, highContrast);
  };

  const toggleHighContrast = () => {
    const next = !highContrast;
    setHighContrastState(next);
    applyHighContrast(next);
    saveSettings(fontSize, next);
  };

  const toggleSpeak = () => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const mainContent = document.querySelector("main");
    const text = mainContent?.textContent?.trim();

    if (!text) return;

    const synth = window.speechSynthesis;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "pt-BR";
    u.rate = 1;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);

    setUtterance(u);
    setSpeaking(true);
    synth.speak(u);
  };

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <AccessibilityContext.Provider
      value={{
        fontSize,
        setFontSize,
        highContrast,
        toggleHighContrast,
        speaking,
        toggleSpeak,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error("useAccessibility must be used within an AccessibilityProvider");
  }
  return context;
}