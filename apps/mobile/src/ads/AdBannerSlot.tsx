import { useEffect, useState } from 'react';
import { Platform, View, StyleSheet } from 'react-native';
import { usePathname } from 'expo-router';
import { ADMOB_BANNER_ANDROID, ADMOB_BANNER_IOS, isAdAllowedRoute } from './ad-config';
import { useAdsEnabled } from './useAdsEnabled';
import { useTheme } from '../theme';
import { spacing } from '../theme/spacing';

let adsModule: typeof import('react-native-google-mobile-ads') | null = null;
let adsInitAttempted = false;

function loadAdsModule() {
  if (adsModule !== null || adsInitAttempted) return adsModule;
  adsInitAttempted = true;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    adsModule = require('react-native-google-mobile-ads');
  } catch {
    adsModule = null;
  }
  return adsModule;
}

export async function initializeAds(): Promise<void> {
  const mod = loadAdsModule();
  if (!mod) return;
  try {
    await mod.MobileAds().initialize();
  } catch {
    // Expo Go / web — native module unavailable
  }
}

export function AdBannerSlot() {
  const pathname = usePathname();
  const adsEnabled = useAdsEnabled();
  const { colors } = useTheme();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(loadAdsModule()?.BannerAd != null);
  }, []);

  const mod = loadAdsModule();
  if (!adsEnabled || !isAdAllowedRoute(pathname) || !ready || !mod?.BannerAd) return null;

  const { BannerAd, BannerAdSize } = mod;
  const unitId = Platform.OS === 'ios' ? ADMOB_BANNER_IOS : ADMOB_BANNER_ANDROID;

  return (
    <View style={[styles.wrap, { borderTopColor: colors.border }]}>
      <BannerAd unitId={unitId} size={BannerAdSize.BANNER} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
  },
});
