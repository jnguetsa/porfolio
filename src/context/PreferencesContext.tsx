import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export type ThemeMode = 'dark' | 'light';
export type Language = 'fr' | 'en';

interface PreferencesContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  lang: Language;
  setLang: (lang: Language) => void;
  langVersion: number;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function getInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem('portfolio-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage access issues
  }
  return 'dark';
}

function getInitialLang(): Language {
  try {
    const saved = window.localStorage.getItem('portfolio-lang');
    if (saved === 'fr' || saved === 'en') return saved;
  } catch {
    // ignore storage access issues
  }
  return 'fr';
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);
  const [lang, setLangState] = useState<Language>(getInitialLang);
  const [langVersion, setLangVersion] = useState(0);
  const themeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    try {
      window.localStorage.setItem('portfolio-theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem('portfolio-lang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    return () => {
      if (themeTimerRef.current !== null) {
        window.clearTimeout(themeTimerRef.current);
      }
    };
  }, []);

  const triggerThemeTransition = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.documentElement;
    root.classList.add('theme-switching');
    if (themeTimerRef.current !== null) {
      window.clearTimeout(themeTimerRef.current);
    }
    themeTimerRef.current = window.setTimeout(() => {
      root.classList.remove('theme-switching');
      themeTimerRef.current = null;
    }, 340);
  };

  const setTheme = (nextTheme: ThemeMode) => {
    if (nextTheme === theme) return;
    triggerThemeTransition();
    setThemeState(nextTheme);
  };

  const toggleTheme = () => {
    triggerThemeTransition();
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const setLang = (nextLang: Language) => {
    if (nextLang === lang) return;
    setLangState(nextLang);
    setLangVersion((v) => v + 1);
  };

  return (
    <PreferencesContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        lang,
        setLang,
        langVersion,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return ctx;
}
