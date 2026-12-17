import React, { createContext, useContext, useState, useEffect } from "react";

type ThemeMode = "dark" | "light";

interface ThemeContextType {
  themeMode: ThemeMode;
  isLightMode: boolean;
  toggleThemeMode: () => void;
  userEmail: string;
  setUserEmail: (email: string) => void;
  termsAccepted: boolean;
  setTermsAccepted: (accepted: boolean) => void;
  storedCount: number;
  refreshStoredCount: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme state: dark default, with support for softer light mode
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem("myopia_theme_mode");
    return saved === "light" ? "light" : "dark";
  });

  // User email state for saving sessions
  const [userEmail, setUserEmailState] = useState<string>(() => {
    return localStorage.getItem("myopia_user_email") || "";
  });

  // User consent / terms state
  const [termsAccepted, setTermsAcceptedState] = useState<boolean>(() => {
    return localStorage.getItem("myopia_terms_accepted") === "true";
  });

  const [storedCount, setStoredCount] = useState<number>(0);

  const setUserEmail = (email: string) => {
    setUserEmailState(email);
    localStorage.setItem("myopia_user_email", email);
  };

  const setTermsAccepted = (accepted: boolean) => {
    setTermsAcceptedState(accepted);
    localStorage.setItem("myopia_terms_accepted", accepted ? "true" : "false");
  };

  const toggleThemeMode = () => {
    setThemeMode((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      localStorage.setItem("myopia_theme_mode", next);
      return next;
    });
  };

  // Sync class on documentElement for global CSS
  useEffect(() => {
    const root = document.documentElement;
    if (themeMode === "light") {
      root.classList.add("light");
      root.classList.remove("dark");
    } else {
      root.classList.add("dark");
      root.classList.remove("light");
    }
  }, [themeMode]);

  // Fetch count of stored sessions whenever email changes
  const refreshStoredCount = async () => {
    if (!userEmail) {
      setStoredCount(0);
      return;
    }
    try {
      const res = await fetch(`/api/sessions?email=${encodeURIComponent(userEmail)}`);
      if (res.ok) {
        const data = await res.json();
        setStoredCount(data.sessions ? data.sessions.length : 0);
      }
    } catch (e) {
      console.warn("Could not fetch user stored sessions count", e);
    }
  };

  useEffect(() => {
    if (userEmail) {
      refreshStoredCount();
    }
  }, [userEmail]);

  return (
    <ThemeContext.Provider
      value={{
        themeMode,
        isLightMode: themeMode === "light",
        toggleThemeMode,
        userEmail,
        setUserEmail,
        termsAccepted,
        setTermsAccepted,
        storedCount,
        refreshStoredCount,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useAppTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useAppTheme must be used within a ThemeProvider");
  }
  return context;
};
