import { useState } from 'react';
import { Pressable, RefreshControl, View } from 'react-native';
import { Card, Screen, T } from '@/components/ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { radius, usePalette } from '@/lib/theme';
import { useFocusData } from '@/lib/use-fetch';

type Period = 'day' | 'week' | 'month' | 'year';

interface Ranking {
  rows: { rank: number; userId: string; name: string; verses: number }[];
  me: { rank: number; verses: number } | null;
}

const PERIODS: { key: Period; label: string; title: string }[] = [
  { key: 'day', label: 'Today', title: 'today' },
  { key: 'week', label: 'Week', title: 'this week' },
  { key: 'month', label: 'Month', title: 'this month' },
  { key: 'year', label: 'Year', title: 'this year' },
];

/** Leaderboard — verses copied by English app users, by day / week (from Monday) / month / year */
export default function RankingScreen() {
  const c = usePalette();
  const { user } = useAuth();
  const [period, setPeriod] = useState<Period>('week');
  const { data, error, reload } = useFocusData(() => api<Ranking>('GET', `/community/rankings?period=${period}&limit=50&lang=en`), period);
  const current = PERIODS.find(p => p.key === period)!;

  return (
    <Screen title="Leaderboard" refreshControl={<RefreshControl refreshing={false} onRefresh={reload} tintColor={c.indigo} />}>
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: c.surface, borderRadius: radius.sm, padding: 3 }}>
        {PERIODS.map(p => {
          const selected = p.key === period;
          return (
            <Pressable
              key={p.key}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={() => setPeriod(p.key)}
              style={{ flex: 1, paddingVertical: 8, borderRadius: radius.sm - 3, alignItems: 'center', backgroundColor: selected ? c.paper : 'transparent' }}
            >
              <T size={14} weight={selected ? '700' : '500'} tone={selected ? 'ink' : 'soft'}>{p.label}</T>
            </Pressable>
          );
        })}
      </View>

      <Card tone="soft" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View>
          <T size={13} weight="600" tone="indigo">{`Your rank ${current.title}`}</T>
          <T size={26} weight="800" style={{ marginTop: 4 }}>{data?.me ? `#${data.me.rank}` : '–'}</T>
        </View>
        <T tone="soft">{data?.me ? `${data.me.verses.toLocaleString()} verses` : 'No verses yet'}</T>
      </Card>

      {error ? (
        <T tone="seal">Could not load the leaderboard. Pull down to try again.</T>
      ) : !data ? (
        <View style={{ gap: 8 }}>
          {Array.from({ length: 6 }, (_, i) => (
            <View key={i} style={{ height: 52, borderRadius: radius.md, backgroundColor: c.sheet }} />
          ))}
        </View>
      ) : data.rows.length === 0 ? (
        <Card>
          <T tone="soft" style={{ textAlign: 'center', paddingVertical: 16 }}>{`No one has copied a verse ${current.title} yet. Be the first.`}</T>
        </Card>
      ) : (
        <View style={{ backgroundColor: c.sheet, borderRadius: radius.lg, paddingVertical: 4 }}>
          {data.rows.map((row, i) => {
            const mine = row.userId === user?.id;
            const top = row.rank <= 3;
            return (
              <View
                key={row.userId}
                accessibilityLabel={`Rank ${row.rank}, ${row.name}, ${row.verses} verses`}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: c.rule }}
              >
                <T size={15} weight="800" tone={top ? 'indigo' : 'soft'} style={{ width: 28, textAlign: 'center' }}>{String(row.rank)}</T>
                <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: top ? c.indigo : c.indigoSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <T size={14} weight="700" tone={top ? 'white' : 'indigo'}>{row.name.slice(0, 1).toUpperCase()}</T>
                </View>
                <T size={16} weight={mine ? '700' : '500'} numberOfLines={1} style={{ flex: 1 }}>
                  {mine ? `${row.name} (you)` : row.name}
                </T>
                <T size={14} tone="soft">{`${row.verses.toLocaleString()}`}</T>
              </View>
            );
          })}
        </View>
      )}
      <T size={12} tone="soft" style={{ textAlign: 'center' }}>Verses copied · weeks start on Monday (Korea time)</T>
    </Screen>
  );
}
