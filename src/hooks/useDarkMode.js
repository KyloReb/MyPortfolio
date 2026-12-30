import { useCallback, useEffect, useState } from 'react';

const getInitialDarkMode = () => {
  if (typeof window === 'undefined') return false;
  try {
    const savedTheme = window.localStorage.getItem('theme');
    if (savedTheme === 'light') return false;
    if (savedTheme === 'dark') return true;
  } catch {
    // localStorage may be unavailable; fall through to system preference
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
};

export const useDarkMode = () => {
  const [darkMode, setDarkMode] = useState(getInitialDarkMode);

  useEffect(() => {
    document.body.classList.toggle('dark-mode', darkMode);
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('theme', next ? 'dark' : 'light');
      } catch {
        // Ignore storage failures (private mode, etc.)
      }
      return next;
    });
  }, []);

  return { darkMode, toggleDarkMode };
};
