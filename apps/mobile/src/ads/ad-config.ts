/** AdMob production banner (Android). iOS still uses test ID until App Store setup. */
export const ADMOB_BANNER_ANDROID =
  process.env.EXPO_PUBLIC_ADMOB_BANNER_ANDROID ?? 'ca-app-pub-3308691980126937/6246686815';
export const ADMOB_BANNER_IOS =
  process.env.EXPO_PUBLIC_ADMOB_BANNER_IOS ?? 'ca-app-pub-3940256099942544/2934735716';

/** Routes where banner ads are allowed (wellbeing-safe zones) */
export const AD_ALLOWED_ROUTES = [
  '/',
  '/(tabs)',
  '/(tabs)/index',
  '/(tabs)/history',
  '/(tabs)/dashboard',
  '/(tabs)/settings',
];

export function isAdAllowedRoute(pathname: string): boolean {
  const normalized = pathname.replace(/\/$/, '') || '/';
  const allowed = new Set(['/', '/index', '/history', '/dashboard', '/settings']);
  return allowed.has(normalized);
}
