import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, Loading, T } from '@/components/ui';
import { api, errorText, publicApi } from '@/lib/api';
import { BOOK_CHAPTERS, bookName, VERSION } from '@/lib/books';
import { radius, usePalette } from '@/lib/theme';
import { charStates, isTypedMatch } from '@/lib/typing';
import type { ChapterState, Verse } from '@/lib/types';

function neighbour(book: number, chapter: number, step: -1 | 1): { book: number; chapter: number } | null {
  if (step === 1) {
    if (chapter < BOOK_CHAPTERS[book - 1]) return { book, chapter: chapter + 1 };
    return book < 66 ? { book: book + 1, chapter: 1 } : null;
  }
  if (chapter > 1) return { book, chapter: chapter - 1 };
  return book > 1 ? { book: book - 1, chapter: BOOK_CHAPTERS[book - 2] } : null;
}

/** The verse being typed — letters turn blue when right and red when wrong; a matching verse is saved and the next one opens */
function TypingVerse({ verse, onMatch }: { verse: Verse; onMatch: (typed: string, seconds: number) => void }) {
  const c = usePalette();
  const [typed, setTyped] = useState('');
  const started = useRef<number | null>(null);
  const states = charStates(verse.text, typed, false);
  const chars = [...verse.text.normalize('NFC').replace(/\s+/g, ' ').trim()];

  return (
    <View style={{ gap: 10 }}>
      <Text style={{ fontSize: 19, lineHeight: 30 }} accessibilityLabel={verse.text}>
        {chars.map((char, i) => {
          const state = states[i];
          const color = state === 'correct' ? c.indigo : state === 'wrong' ? c.seal : c.inkSoft;
          return (
            <Text key={i} style={{ color, backgroundColor: state === 'wrong' ? c.wrongBg : undefined }}>
              {char}
            </Text>
          );
        })}
      </Text>
      <TextInput
        value={typed}
        autoFocus
        multiline
        autoCorrect={false}
        autoCapitalize="none"
        spellCheck={false}
        autoComplete="off"
        placeholder="Type this verse…"
        placeholderTextColor={c.inkSoft}
        accessibilityLabel={`Type verse ${verse.verse}`}
        style={{ fontSize: 18, lineHeight: 26, color: c.ink, backgroundColor: c.paper, borderRadius: radius.md, borderWidth: 1, borderColor: c.rule, padding: 14, minHeight: 90 }}
        onChangeText={next => {
          if (started.current === null) started.current = Date.now();
          setTyped(next);
          if (isTypedMatch(verse.text, next)) {
            const seconds = Math.max(1, Math.round((Date.now() - (started.current ?? Date.now())) / 1000));
            onMatch(next, seconds);
          }
        }}
      />
    </View>
  );
}

export default function Write() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ book: string; chapter: string; v?: string }>();
  const book = Number(params.book);
  const chapter = Number(params.chapter);
  const [verses, setVerses] = useState<Verse[] | null>(null);
  const [state, setState] = useState<ChapterState | null>(null);
  const [picked, setPicked] = useState<number | null>(Number(params.v) || null);
  const [completed, setCompleted] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const scroller = useRef<ScrollViewInstance>(null);
  const positions = useRef(new Map<number, number>());

  useEffect(() => {
    publicApi<{ verses: Verse[] }>('GET', `/bible/versions/${VERSION}/books/${book}/chapters/${chapter}`)
      .then(r => setVerses(r.verses))
      .catch(e => setError(errorText(e)));
    api<ChapterState>('GET', `/transcriptions/chapter?version=${VERSION}&book=${book}&chapter=${chapter}`)
      .then(setState)
      .catch(() => setState(null));
  }, [book, chapter]);

  const countOf = useMemo(() => new Map(state?.counts.map(x => [x.verse, x.count]) ?? []), [state]);
  const passes = state?.passes ?? 0;
  const isDone = (verse: number) => (countOf.get(verse) ?? 0) > passes;
  const firstOpen = verses && state ? (verses.find(v => !isDone(v.verse))?.verse ?? verses[0]?.verse ?? null) : null;
  const current = completed !== null ? null : ((picked && verses?.some(v => v.verse === picked) ? picked : null) ?? firstOpen);
  const doneCount = verses ? verses.filter(v => isDone(v.verse)).length : 0;

  useEffect(() => {
    if (current === null) return;
    const y = positions.current.get(current);
    if (y !== undefined) scroller.current?.scrollTo({ y: Math.max(0, y - 120), animated: true });
  }, [current]);

  const submit = async (verse: number, typed: string, seconds: number) => {
    if (!verses) return;
    setError(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const result = await api<{ counted: boolean; chapter: ChapterState }>('POST', '/transcriptions/verses', { versionCode: VERSION, book, chapter, verse, typed, seconds });
      const next = result.chapter;
      setState(next);
      if (next.passes > passes) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setCompleted(next.passes);
        scroller.current?.scrollTo({ y: 0, animated: true });
        return;
      }
      const doneNow = new Set(next.counts.filter(x => x.count > next.passes).map(x => x.verse));
      const after = verses.find(v => v.verse > verse && !doneNow.has(v.verse)) ?? verses.find(v => !doneNow.has(v.verse));
      setPicked(after?.verse ?? null);
    } catch (e) {
      setError(`${errorText(e)} Your typing was not saved.`);
    }
  };

  const nextChapter = neighbour(book, chapter, 1);
  const title = `${bookName(book)} ${chapter}`;

  if (!verses) return error ? <T tone="seal" style={{ padding: 24 }}>{error}</T> : <Loading />;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.paper }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <Stack.Screen options={{ title, headerRight: () => <T size={14} tone="soft">{`${doneCount}/${verses.length}`}</T> }} />
      <View style={{ height: 3, backgroundColor: c.surface }}>
        <View style={{ height: 3, width: `${(doneCount / verses.length) * 100}%`, backgroundColor: c.indigo }} />
      </View>
      <ScrollView ref={scroller} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 200, gap: 6 }}>
        <T size={13} tone="soft" style={{ marginBottom: 8 }}>
          {passes > 0 ? `Copied ${passes} ${passes === 1 ? 'time' : 'times'} · King James Version` : 'King James Version'}
        </T>

        {completed !== null && (
          <Card tone="soft" style={{ alignItems: 'center', gap: 6, marginBottom: 16 }}>
            <T size={40} weight="800" tone="indigo">{`×${completed}`}</T>
            <T size={20} weight="700">{`${title} complete`}</T>
            <T tone="soft">You copied every verse in this chapter.</T>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 10, alignSelf: 'stretch' }}>
              <Button title="Copy again" kind="secondary" style={{ flex: 1 }} onPress={() => setCompleted(null)} />
              {nextChapter && (
                <Button title={`${bookName(nextChapter.book)} ${nextChapter.chapter}`} style={{ flex: 1 }} onPress={() => router.replace(`/write/${nextChapter.book}/${nextChapter.chapter}`)} />
              )}
            </View>
          </Card>
        )}

        {error && (
          <T tone="seal" size={14} accessibilityRole="alert">
            {error}
          </T>
        )}

        {verses.map(v => {
          const active = v.verse === current;
          const done = isDone(v.verse);
          return (
            <View key={v.verse} onLayout={e => positions.current.set(v.verse, e.nativeEvent.layout.y)}>
              {active ? (
                <View style={{ backgroundColor: c.sheet, borderRadius: radius.lg, padding: 16, marginVertical: 6, gap: 6 }}>
                  <T size={13} weight="700" tone="indigo">{`Verse ${v.verse}`}</T>
                  <TypingVerse key={`${v.verse}-${passes}`} verse={v} onMatch={(typed, seconds) => submit(v.verse, typed, seconds)} />
                </View>
              ) : (
                <Pressable onPress={() => setPicked(v.verse)} accessibilityLabel={`Verse ${v.verse}${done ? ', copied' : ''}`} style={{ flexDirection: 'row', gap: 10, paddingVertical: 8 }}>
                  <T size={13} weight="600" tone={done ? 'indigo' : 'soft'} style={{ width: 26, textAlign: 'right', marginTop: 3 }}>
                    {done ? '✓' : String(v.verse)}
                  </T>
                  <T size={17} tone={done ? 'soft' : 'ink'} style={{ flex: 1, lineHeight: 27 }}>{v.text}</T>
                </Pressable>
              )}
            </View>
          );
        })}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
