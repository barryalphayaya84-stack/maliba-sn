import React, { createContext, useContext, useEffect, useState } from 'react';
import { fetchPlatformConfig, PlatformConfig } from '../services/platformConfig';

interface PlatformConfigContextValue {
  config: PlatformConfig | null;
  loading: boolean;
  reload: () => void;
}

const PlatformConfigContext = createContext<PlatformConfigContextValue>({
  config: null, loading: true, reload: () => {},
});

export function PlatformConfigProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<PlatformConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    setLoading(true);
    fetchPlatformConfig().then(setConfig).finally(() => setLoading(false));
  }, [tick]);

  return (
    <PlatformConfigContext.Provider value={{ config, loading, reload: () => setTick(t => t + 1) }}>
      {children}
    </PlatformConfigContext.Provider>
  );
}

export function usePlatformConfig() {
  return useContext(PlatformConfigContext);
}
