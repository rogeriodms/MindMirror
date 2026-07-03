import { Platform, type ViewStyle } from 'react-native';

export function cardShadow(elevated = false): ViewStyle {
  if (Platform.OS === 'android') {
    return { elevation: elevated ? 4 : 2 };
  }
  return {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: elevated ? 4 : 2 },
    shadowOpacity: elevated ? 0.12 : 0.08,
    shadowRadius: elevated ? 8 : 4,
  };
}
