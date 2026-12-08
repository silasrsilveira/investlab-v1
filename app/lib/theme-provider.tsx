"use client";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type Theme = "dark" | "light";

const THEME_STORAGE_KEY = "investlab-theme";
const themeListeners = new Set<() => void>();

const ThemeContext = createContext<{
  theme: Theme;
  toggleTheme: () => void;
} | null>(null);

function getThemeFromRoot(): Theme {
  return document.documentElement.classList.contains("theme-light")
    ? "light"
    : "dark";
}

function applyTheme(theme: Theme) {
  const isLight = theme === "light";
  document.documentElement.classList.toggle("theme-light", isLight);
  document.documentElement.style.colorScheme = isLight ? "light" : "dark";
}

function getThemeSnapshot(): Theme {
  return getThemeFromRoot();
}

function getServerThemeSnapshot(): Theme {
  return "dark";
}

function subscribeToTheme(listener: () => void) {
  themeListeners.add(listener);

  function handleStorage(event: StorageEvent) {
    if (event.key !== THEME_STORAGE_KEY && event.key !== null) return;
    const nextTheme: Theme = event.newValue === "light" ? "light" : "dark";
    applyTheme(nextTheme);
    themeListeners.forEach((notify) => notify());
  }

  window.addEventListener("storage", handleStorage);
  return () => {
    themeListeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      applyTheme(savedTheme === "light" ? "light" : "dark");
      themeListeners.forEach((listener) => listener());
    } catch (error) {
      console.error("Não foi possível carregar o tema salvo.", error);
    }
  }, []);

  function toggleTheme() {
    const nextTheme: Theme =
      getThemeFromRoot() === "dark" ? "light" : "dark";
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    applyTheme(nextTheme);
    themeListeners.forEach((listener) => listener());
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
