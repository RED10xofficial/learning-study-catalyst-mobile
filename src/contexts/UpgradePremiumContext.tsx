import { createContext, useContext } from 'react';
import type { useUpgradePremium } from '@/hooks/useUpgradePremium';

type PremiumContext = ReturnType<typeof useUpgradePremium>;

export const UpgradePremiumContext = createContext<PremiumContext | null>(null);

export function useUpgradePremiumContext() {
  const ctx = useContext(UpgradePremiumContext);
  if (!ctx) throw new Error('UpgradePremiumContext missing');
  return ctx;
}
