import { useApp } from '../providers/AppProvider';

export function useAdsEnabled(): boolean {
  const { settings } = useApp();
  return settings?.adsEnabled !== false;
}

export function useAdsPersonalized(): boolean {
  const { settings } = useApp();
  return settings?.adsPersonalized === true;
}
