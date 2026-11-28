import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeaderBar } from '@/components/header-bar';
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
      <HeaderBar title="Blocked users" />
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
