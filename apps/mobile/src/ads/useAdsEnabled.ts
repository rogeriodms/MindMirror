import { useApp } from '../providers/AppProvider';

export function useAdsEnabled(): boolean {
  return true;
}

export function useAdsPersonalized(): boolean {
  const { settings } = useApp();
  return settings?.adsPersonalized === true;
}
