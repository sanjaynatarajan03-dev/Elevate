import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const DEMO_MODE_ENABLED = true;
const DEMO_STORAGE_KEY = '@elevate/demo_mode';

interface DemoContextValue {
  isDemoMode: boolean;
  isDemoLoading: boolean;
  enterDemoMode: () => Promise<void>;
  exitDemoMode: () => Promise<void>;
}

const DemoContext = createContext<DemoContextValue | undefined>(undefined);

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(DEMO_MODE_ENABLED);

  useEffect(() => {
    if (!DEMO_MODE_ENABLED) {
      setIsDemoLoading(false);
      return;
    }
    AsyncStorage.getItem(DEMO_STORAGE_KEY)
      .then((val) => {
        if (val === 'true') setIsDemoMode(true);
      })
      .catch(() => {})
      .finally(() => setIsDemoLoading(false));
  }, []);

  const enterDemoMode = async () => {
    if (!DEMO_MODE_ENABLED) return;
    setIsDemoMode(true);
    await AsyncStorage.setItem(DEMO_STORAGE_KEY, 'true').catch(() => {});
  };

  const exitDemoMode = async () => {
    setIsDemoMode(false);
    await AsyncStorage.removeItem(DEMO_STORAGE_KEY).catch(() => {});
  };

  return (
    <DemoContext.Provider
      value={{ isDemoMode, isDemoLoading, enterDemoMode, exitDemoMode }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo(): DemoContextValue {
  const context = useContext(DemoContext);
  if (!context) {
    throw new Error('useDemo must be used within a DemoProvider');
  }
  return context;
}
