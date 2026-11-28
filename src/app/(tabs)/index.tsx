import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Screen, T } from '@/components/ui';
import { api, publicApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { bookName, VERSION } from '@/lib/books';
import { dailyVerseRef } from '@/lib/daily-verse';
import { useFocusData } from '@/lib/use-fetch';
import type { Summary, Verse } from '@/lib/types';

const TOTAL_CHAPTERS = 1189;

/** Today — greeting, today's numbers, continue button, verse of the day */
export default function Today() {
  const { user } = useAuth();
  const { data: summary } = useFocusData(() => api<Summary>('GET', '/progress/summary'));
  const [verse, setVerse] = useState<string | null>(null);
  const ref = dailyVerseRef();

  useEffect(() => {
    publicApi<{ verses: Verse[] }>('GET', `/bible/versions/${VERSION}/books/${ref.book}/chapters/${ref.chapter}`)
      .then(r => setVerse(r.verses.find(v => v.verse === ref.verse)?.text ?? null))
      .catch(() => setVerse(null));
  }, [ref.book, ref.chapter, ref.verse]);

  // Local screenshots only: EXPO_PUBLIC_START_ROUTE opens a screen on launch
  useEffect(() => {
    const start = process.env.EXPO_PUBLIC_START_ROUTE;
    if (__DEV__ && start) setTimeout(() => router.push(start as never), 300);
  }, []);

  const kjv = summary?.versions.find(v => v.code === VERSION);
  const last = kjv?.last;
  const percent = kjv && kjv.totalVerses ? Math.floor((kjv.currentRoundVerses / kjv.totalVerses) * 1000) / 10 : 0;

  return (
    <Screen title="Today">
      <T size={17} tone="soft" numberOfLines={1} style={{ marginTop: -8 }}>
        {user ? `Welcome back, ${user.name}` : ''}
      </T>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[
          [summary ? String(summary.streak.current) : '–', 'day streak'],
          [summary ? summary.today.verses.toLocaleString() : '–', 'verses today'],
          [kjv ? `${percent}%` : '–', 'of the Bible'],
        ].map(([value, label]) => (
          <Card key={label} style={{ flex: 1, paddingHorizontal: 14 }}>
            <T size={24} weight="700" numberOfLines={1} adjustsFontSizeToFit>{value}</T>
            <T size={12} tone="soft" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>{label}</T>
          </Card>
        ))}
      </View>

      <Button
        title={last ? `Continue ${bookName(last.book)} ${last.chapter}` : 'Start with Genesis 1'}
        onPress={() => router.push(last ? `/write/${last.book}/${last.chapter}` : '/write/1/1')}
      />
      <T size={13} tone="soft" style={{ marginTop: -6, textAlign: 'center' }}>
        {`3–4 chapters a day finishes all ${TOTAL_CHAPTERS.toLocaleString()} chapters in a year.`}
      </T>

      <Card tone="soft" style={{ marginTop: 8 }}>
        <T size={13} weight="600" tone="indigo">Verse of the day</T>
        <T size={20} weight="500" style={{ marginTop: 10, lineHeight: 31 }}>{verse ?? ' '}</T>
        <T tone="soft" style={{ marginTop: 12 }}>{`${bookName(ref.book)} ${ref.chapter}:${ref.verse}`}</T>
        <Button title="Copy this chapter" style={{ marginTop: 12, paddingVertical: 12 }} onPress={() => router.push(`/write/${ref.book}/${ref.chapter}?v=${ref.verse}`)} />
      </Card>
    </Screen>
  );
}
