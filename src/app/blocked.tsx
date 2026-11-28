import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, T } from '@/components/ui';
import { api } from '@/lib/api';
import { usePalette } from '@/lib/theme';
import { useFocusData } from '@/lib/use-fetch';

/** People you blocked — they are hidden from your leaderboard */
export default function Blocked() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { data, reload } = useFocusData(() => api<{ users: { id: string; name: string }[] }>('GET', '/users/me/blocks'));

  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      <View style={{ paddingTop: insets.top + 4, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', height: insets.top + 48 }}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back" hitSlop={10} style={{ width: 44, height: 44, justifyContent: 'center' }}>
          <T size={28} tone="indigo" style={{ lineHeight: 30 }}>‹</T>
        </Pressable>
        <T size={17} weight="700" style={{ flex: 1, textAlign: 'center', marginRight: 44 }}>Blocked users</T>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 24, gap: 12 }}>
        {data && data.users.length === 0 && (
          <Card>
            <T tone="soft" style={{ textAlign: 'center' }}>You haven’t blocked anyone.</T>
          </Card>
        )}
        {data?.users.map(u => (
          <View key={u.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.rule }}>
            <T size={16} weight="500" numberOfLines={1} style={{ flex: 1 }}>{u.name}</T>
            <Pressable onPress={() => api('DELETE', `/users/${u.id}/block`).then(reload)} accessibilityRole="button" accessibilityLabel={`Unblock ${u.name}`} hitSlop={8}>
              <T weight="600" tone="indigo">Unblock</T>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
