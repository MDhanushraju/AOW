"use client";

import type React from "react";
import { createContext, useCallback, useContext, useState } from "react";

interface DemoAuthContextValue {
  isSignedIn: boolean;
  signIn: () => void;
  signOut: () => void;
}

const DemoAuthContext = createContext<DemoAuthContextValue | null>(null);

export function DemoAuthProvider({ children }: { children: React.ReactNode }) {
  const [isSignedIn, setIsSignedIn] = useState(false);

  const signIn = useCallback(() => {
    setIsSignedIn(true);
  }, []);

  const signOut = useCallback(() => {
    setIsSignedIn(false);
  }, []);

  return (
    <DemoAuthContext.Provider value={{ isSignedIn, signIn, signOut }}>
      {children}
    </DemoAuthContext.Provider>
  );
}

export function useDemoAuth(): DemoAuthContextValue {
  const ctx = useContext(DemoAuthContext);
  if (!ctx) {
    return {
      isSignedIn: false,
      signIn: () => {},
      signOut: () => {},
    };
  }
  return ctx;
}
