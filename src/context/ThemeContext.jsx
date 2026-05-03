import React, { createContext, useState, useEffect } from "react";

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [dark, setDark] = useState(false);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark") setDark(true);
  }, []);

  // Save + apply to body
  useEffect(() => {
    localStorage.setItem("theme", dark ? "dark" : "light");
    document.body.className = dark ? "dark" : "light";
  }, [dark]);

  const toggleTheme = () => {
    setDark(!dark);
  };

  const theme = {
    dark,
    setDark,
    toggleTheme,
    colors: {
      background: dark ? "#0f172a" : "#f8fafc",
      surface: dark ? "#1e293b" : "#ffffff",
      card: dark ? "#1e293b" : "#ffffff",
      border: dark ? "#334155" : "#e5e7eb",
      text: {
        primary: dark ? "#f1f5f9" : "#1f2937",
        secondary: dark ? "#cbd5e1" : "#6b7280",
        muted: dark ? "#94a3b8" : "#9ca3af"
      },
      primary: dark ? "#818cf8" : "#6366f1",
      secondary: dark ? "#a78bfa" : "#8b5cf6"
    }
  };

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};