import { useCallback } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

export function useConfirmBack(hasUnsavedChanges: boolean, onBackOverride?: () => void) {
  const router = useRouter();
  const { t } = useTranslation('common');

  return useCallback(() => {
    const goBack = () => {
      if (onBackOverride) {
        onBackOverride();
        return;
      }
      if (router.canGoBack()) router.back();
    };

    if (!hasUnsavedChanges) {
      goBack();
      return;
    }

    Alert.alert(t('discardTitle'), t('discardMessage'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('discard'), style: 'destructive', onPress: goBack },
    ]);
  }, [hasUnsavedChanges, onBackOverride, router, t]);
}
