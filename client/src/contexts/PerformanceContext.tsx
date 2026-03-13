import { createContext, useContext, useState, ReactNode } from "react";

export type PerformanceMode = "normal" | "lite";

interface PerformanceContextValue {
  mode: PerformanceMode;
  setMode: (mode: PerformanceMode) => void;
  isLite: boolean;
}

const PerformanceContext = createContext<PerformanceContextValue>({
  mode: "normal",
  setMode: () => {},
  isLite: false,
});

export function PerformanceProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<PerformanceMode>("normal");
  return (
    <PerformanceContext.Provider value={{ mode, setMode, isLite: mode === "lite" }}>
      {children}
    </PerformanceContext.Provider>
  );
}

export function usePerformance() {
  return useContext(PerformanceContext);
}
