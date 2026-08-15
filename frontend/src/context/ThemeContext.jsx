import { createContext, useContext, useEffect, useState } from 'react';

/**
 * Light/dark theme, applied by setting data-theme="dark" on <html>.
 * All colors in styles/index.css are CSS custom properties, so the whole
 * app re-themes just by overriding those variables under
 * :root[data-theme='dark'] — no per-component dark-mode classes needed.
 * Preference is persisted in localStorage and falls back to the OS/browser
 * preference (prefers-color-scheme) on first visit.
 */
const ThemeContext = createContext(null);
const STORAGE_KEY = 'task-manager:theme';

function getInitialTheme() {
  const saved = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
  if (saved === 'light' || saved === 'dark') return saved;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
