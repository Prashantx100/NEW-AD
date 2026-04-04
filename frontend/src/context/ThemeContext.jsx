import React, { useState, createContext, useContext, useEffect } from "react";

// Theme configuration as used in components
import { THEME_CONFIG } from "../utils/themeConstants";

const THEME_STORAGE_KEY = "ams_theme_mode";

// Theme context and theme provider
const ThemeContext = createContext({
  themeColors: THEME_CONFIG.light,
  toggleTheme: () => { },
  themeMode: "light",
});

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeProvider({ children }) {
  const [themeMode, setThemeMode] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  const themeColors = THEME_CONFIG[themeMode];

  const toggleTheme = () => {
    setThemeMode((prevMode) => {
      const next = prevMode === "light" ? "dark" : "light";
      try { localStorage.setItem(THEME_STORAGE_KEY, next); } catch { }
      return next;
    });
  };

  // Apply global theme styles to body and html
  useEffect(() => {
    document.documentElement.style.backgroundColor = themeColors.BASE_BG;
    document.documentElement.style.color = themeColors.DARK_TEXT;
    document.body.style.backgroundColor = themeColors.BASE_BG;
    document.body.style.color = themeColors.DARK_TEXT;
    document.body.style.margin = '0';
    document.body.style.padding = '0';

    if (themeMode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [themeColors, themeMode]);

  const contextValue = { themeColors, toggleTheme, themeMode };

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}
