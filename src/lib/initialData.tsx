import { createContext, useContext, useState } from 'react';
import { useLocation } from 'react-router-dom';
import type { ServiceRow } from '../data/services';
import type { Project } from './projects';

/** Data that was already in the page's HTML when it was generated at build time. */
export interface InitialData {
  path?: string;
  services?: ServiceRow[];
  projects?: Project[];
}

const InitialDataContext = createContext<InitialData>({});
export const InitialDataProvider = InitialDataContext.Provider;

/** Returns the prerendered data only on the page it was generated for. */
export function useInitialData(): InitialData {
  const data = useContext(InitialDataContext);
  const { pathname } = useLocation();
  const [value] = useState<InitialData>(() => (data.path === pathname ? data : {}));
  return value;
}

export function readInitialData(): InitialData {
  return (window as unknown as { __INITIAL_DATA__?: InitialData }).__INITIAL_DATA__ || {};
}
