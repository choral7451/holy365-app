import { useMemo } from 'react';
import { View } from 'react-native';
import { Card, Screen, T } from '@/components/ui';
import { api } from '@/lib/api';
import { VERSION } from '@/lib/books';
import { usePalette } from '@/lib/theme';
import { useFocusData } from '@/lib/use-fetch';
import type { CalendarDay, Summary } from '@/lib/types';

const WEEKS = 18;

/** Daily calendar — one square per day, darker blue for more verses */
function Calendar({ days }: { days: CalendarDay[] }) {
  const c = usePalette();
  const byDay = useMemo(() => new Map(days.map(d => [d.day, d.verses])), [days]);
  const max = Math.max(1, ...days.map(d => d.verses));
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - (WEEKS * 7 - 1) - ((today.getDay() + 6) % 7 === 6 ? 0 : 0));
  const cells = Array.from({ length: WEEKS * 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { key, verses: byDay.get(key) ?? 0, future: d > today };
  });
  const shade = (n: number) => {
    if (n === 0) return c.surface;
    const level = n / max;
    return level > 0.66 ? c.indigo : level > 0.33 ? '#5c9dff' : '#b3d1ff';
  };

  return (
    <View style={{ flexDirection: 'row', gap: 3 }}>
      {Array.from({ length: WEEKS }, (_, w) => (
        <View key={w} style={{ flex: 1, gap: 3 }}>
          {cells.slice(w * 7, w * 7 + 7).map(cell => (
            <View key={cell.key} accessibilityLabel={`${cell.key}: ${cell.verses} verses`} style={{ aspectRatio: 1, borderRadius: 3, backgroundColor: cell.future ? 'transparent' : shade(cell.verses) }} />
          ))}
        </View>
      ))}
    </View>
  );
}

export default function Progress() {
  const { data: summary } = useFocusData(() => api<Summary>('GET', '/progress/summary'));
  const { data: daily } = useFocusData(() => api<{ days: CalendarDay[] }>('GET', `/progress/daily?days=${WEEKS * 7}`));
  const kjv = summary?.versions.find(v => v.code === VERSION);
  const minutes = summary ? Math.round(summary.totals.seconds / 60) : 0;

  const stat = (value: string, label: string) => (
    <Card style={{ flex: 1 }}>
      <T size={24} weight="700">{value}</T>
      <T size={13} tone="soft">{label}</T>
    </Card>
  );

  return (
    <Screen title="Progress">
      <Card tone="soft">
        <T size={13} weight="600" tone="indigo">{kjv && kjv.completedRounds > 0 ? `Round ${kjv.completedRounds + 1}` : 'Through the whole Bible'}</T>
        <T size={30} weight="800" style={{ marginTop: 6 }}>
          {kjv ? `${((kjv.currentRoundVerses / Math.max(1, kjv.totalVerses)) * 100).toFixed(1)}%` : '–'}
        </T>
        <T tone="soft">{kjv ? `${kjv.currentRoundVerses.toLocaleString()} of ${kjv.totalVerses.toLocaleString()} verses` : ' '}</T>
      </Card>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        {stat(summary ? `${summary.streak.current}` : '–', 'day streak')}
        {stat(summary ? `${summary.streak.longest}` : '–', 'longest streak')}
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {stat(summary ? summary.totals.verses.toLocaleString() : '–', 'verses copied')}
        {stat(summary ? `${minutes.toLocaleString()}` : '–', 'minutes')}
      </View>

      <Card>
        <T weight="700" style={{ marginBottom: 12 }}>{`Last ${WEEKS} weeks`}</T>
        {daily ? <Calendar days={daily.days} /> : <View style={{ height: 120 }} />}
        <T size={12} tone="soft" style={{ marginTop: 10 }}>
          {summary ? `${summary.totals.activeDays} active days` : ' '}
        </T>
      </Card>
    </Screen>
  );
}
