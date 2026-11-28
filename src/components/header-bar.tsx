import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { T } from '@/components/ui';
import { usePalette } from '@/lib/theme';

/** Back button + centered title for pushed screens */
export function HeaderBar({ title }: { title: string }) {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top, paddingHorizontal: 12, backgroundColor: c.paper, borderBottomWidth: 1, borderBottomColor: c.rule }}>
      <View style={{ height: 48, flexDirection: 'row', alignItems: 'center' }}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back" hitSlop={10} style={{ width: 44, height: 44, justifyContent: 'center' }}>
          <T size={28} tone="indigo" style={{ lineHeight: 30 }}>‹</T>
        </Pressable>
        <T size={17} weight="700" numberOfLines={1} style={{ flex: 1, textAlign: 'center' }}>{title}</T>
        <View style={{ width: 44 }} />
      </View>
    </View>
  );
}
