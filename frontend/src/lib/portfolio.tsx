import { createContext, useContext, type ReactNode } from 'react';
import { api, useAsync } from '../api/client';
import type { Portfolio } from '../api/types';

interface PortfolioState {
  data: Portfolio | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

const Ctx = createContext<PortfolioState>({ data: null, loading: true, error: null, reload: () => undefined });

/** Seluruh konten website publik diambil dari database lewat API (satu request). */
export function PortfolioProvider({ children }: { children: ReactNode }) {
  const state = useAsync<Portfolio>(() => api.get<Portfolio>('/api/public/portfolio'));
  return <Ctx.Provider value={{ data: state.data, loading: state.loading, error: state.error, reload: state.reload }}>{children}</Ctx.Provider>;
}

export const usePortfolio = () => useContext(Ctx);
