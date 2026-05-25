import { useEffect } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '@/contexts/AppContext';
import { COLORS } from '@/lib/theme';

export default function IndexScreen() {
  const { onboarded, ready } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    if (onboarded) {
      router.replace('/(tabs)/home');
    } else {
      router.replace('/(onboarding)/welcome');
    }
  }, [ready, onboarded]);

  return <View style={{ flex: 1, backgroundColor: COLORS.bg }} />;
}
