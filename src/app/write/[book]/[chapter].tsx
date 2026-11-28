import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View, type TextInputInstance } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Loading, T } from '@/components/ui';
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

/** The verse being typed — letters turn blue when right, red when wrong, grey until typed */
function ColoredVerse({ text, typed }: { text: string; typed: string }) {
  const c = usePalette();
  const states = charStates(text, typed, false);
  const chars = [...text.normalize('NFC').replace(/\s+/g, ' ').trim()];
  return (
    <Text style={{ fontSize: 22, lineHeight: 34, letterSpacing: -0.2 }} accessibilityLabel={text}>
      {chars.map((char, i) => {
        const state = states[i];
        const color = state === 'correct' ? c.indigo : state === 'wrong' ? c.seal : c.ink;
        return (
          <Text key={i} style={{ color, opacity: state === 'untyped' ? 0.55 : 1, backgroundColor: state === 'wrong' ? c.wrongBg : undefined }}>
            {char}
          </Text>
        );
      })}
    </Text>
  );
}

/**
 * Copying screen — one verse at a time, fixed in place.
 * The input stays pinned above the keyboard and never remounts, so the keyboard stays up from verse to verse.
 * A matching verse advances immediately; the save happens in the background.
 */
export default function Write() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ book: string; chapter: string; v?: string }>();
  const book = Number(params.book);
  const chapter = Number(params.chapter);
  const [verses, setVerses] = useState<Verse[] | null>(null);
  const [state, setState] = useState<ChapterState | null>(null);
  /** verses typed this session but not yet confirmed by the server — shown as done right away */
  const [pending, setPending] = useState<Set<number>>(new Set());
  const [picked, setPicked] = useState<number | null>(Number(params.v) || null);
  const [typed, setTyped] = useState('');
  const [completed, setCompleted] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [listOpen, setListOpen] = useState(false);
  const input = useRef<TextInputInstance>(null);
  const started = useRef<number | null>(null);

  useEffect(() => {
    publicApi<{ verses: Verse[] }>('GET', `/bible/versions/${VERSION}/books/${book}/chapters/${chapter}`)
      .then(r => setVerses(r.verses))
      .catch(e => setError(errorText(e)));
    api<ChapterState>('GET', `/transcriptions/chapter?version=${VERSION}&book=${book}&chapter=${chapter}`)
      .then(setState)
      .catch(() => setState({ versionCode: VERSION, book, chapter, verseCount: 0, passes: 0, inPass: 0, counts: [] }));
  }, [book, chapter]);

  const countOf = useMemo(() => new Map(state?.counts.map(x => [x.verse, x.count]) ?? []), [state]);
  const passes = state?.passes ?? 0;
  const isDone = (verse: number) => pending.has(verse) || (countOf.get(verse) ?? 0) > passes;
  const firstOpen = verses && state ? (verses.find(v => !isDone(v.verse))?.verse ?? verses[0]?.verse ?? null) : null;
  const current = completed !== null ? null : ((picked && verses?.some(v => v.verse === picked) ? picked : null) ?? firstOpen);
  const index = verses && current !== null ? verses.findIndex(v => v.verse === current) : -1;
  const verse = index >= 0 ? verses![index] : null;
  const prev = index > 0 ? verses![index - 1] : null;
  const next = verses && index >= 0 && index < verses.length - 1 ? verses[index + 1] : null;
  const doneCount = verses ? verses.filter(v => isDone(v.verse)).length : 0;
  const nextChapter = neighbour(book, chapter, 1);
  const title = `${bookName(book)} ${chapter}`;

  const goTo = (target: number | null) => {
    setPicked(target);
    setTyped('');
    started.current = null;
  };

  const save = async (target: Verse, text: string, seconds: number) => {
    try {
      const result = await api<{ counted: boolean; chapter: ChapterState }>('POST', '/transcriptions/verses', {
        versionCode: VERSION,
        book,
        chapter,
        verse: target.verse,
        typed: text,
        seconds,
      });
      setState(result.chapter);
      setPending(p => {
        const n = new Set(p);
        n.delete(target.verse);
        return n;
      });
      if (result.chapter.passes > passes) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setPending(new Set());
        setCompleted(result.chapter.passes);
        input.current?.blur();
      }
    } catch (e) {
      setPending(p => {
        const n = new Set(p);
        n.delete(target.verse);
        return n;
      });
      setError(`Verse ${target.verse} was not saved. ${errorText(e)}`);
      goTo(target.verse);
    }
  };

  const onType = (text: string) => {
    if (!verse) return;
    if (started.current === null) started.current = Date.now();
    setTyped(text);
    if (!isTypedMatch(verse.text, text)) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const seconds = Math.max(1, Math.round((Date.now() - started.current) / 1000));
    setError(null);
    const done = new Set(pending).add(verse.verse);
    setPending(done);
    const remaining = (verses ?? []).filter(v => !done.has(v.verse) && (countOf.get(v.verse) ?? 0) <= passes);
    const after = remaining.find(v => v.verse > verse.verse) ?? remaining[0];
    if (after) goTo(after.verse);
    else setTyped('');
    save(verse, text, seconds);
  };

  if (!verses || !state) {
    return error ? (
      <View style={{ flex: 1, backgroundColor: c.paper, paddingTop: insets.top + 60, paddingHorizontal: 24 }}>
        <T tone="seal">{error}</T>
      </View>
    ) : (
      <Loading />
    );
  }

  const header = (
    <View style={{ paddingTop: insets.top + 4, paddingHorizontal: 12, backgroundColor: c.paper }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', height: 44 }}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back" hitSlop={10} style={{ width: 44, height: 44, justifyContent: 'center' }}>
          <T size={28} weight="400" tone="indigo" style={{ lineHeight: 30 }}>‹</T>
        </Pressable>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <T size={17} weight="700">{title}</T>
          <T size={12} tone="soft">{passes > 0 ? `King James Version · copied ${passes}×` : 'King James Version'}</T>
        </View>
        <Pressable onPress={() => setListOpen(true)} accessibilityRole="button" accessibilityLabel="All verses" hitSlop={10} style={{ minWidth: 44, height: 44, alignItems: 'flex-end', justifyContent: 'center' }}>
          <T size={14} weight="600" tone="indigo">{`${doneCount}/${verses.length}`}</T>
        </Pressable>
      </View>
      <View style={{ height: 3, backgroundColor: c.surface, borderRadius: 2, marginHorizontal: 8, marginBottom: 6 }}>
        <View style={{ height: 3, width: `${(doneCount / verses.length) * 100}%`, backgroundColor: c.indigo, borderRadius: 2 }} />
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      {header}

      {completed !== null ? (
        <Animated.View entering={FadeIn.duration(250)} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, gap: 8 }}>
          <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: c.indigoSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
            <T size={34} weight="800" tone="indigo">{`×${completed}`}</T>
          </View>
          <T size={24} weight="800">{`${title} complete`}</T>
          <T tone="soft" style={{ textAlign: 'center' }}>{`You copied all ${verses.length} verses of this chapter.`}</T>
          <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 24 }}>
            {nextChapter && (
              <Button title={`Next: ${bookName(nextChapter.book)} ${nextChapter.chapter}`} onPress={() => router.replace(`/write/${nextChapter.book}/${nextChapter.chapter}`)} />
            )}
            <Button
              title="Copy this chapter again"
              kind="secondary"
              onPress={() => {
                setCompleted(null);
                goTo(verses[0].verse);
              }}
            />
          </View>
        </Animated.View>
      ) : (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 24, flexGrow: 1 }} keyboardShouldPersistTaps="always">
            {prev && (
              <Pressable onPress={() => goTo(prev.verse)} accessibilityLabel={`Go to verse ${prev.verse}`}>
                <T size={15} tone="soft" numberOfLines={2} style={{ opacity: 0.7 }}>
                  {`${prev.verse}  ${prev.text}`}
                </T>
              </Pressable>
            )}

            {verse && (
              <Animated.View key={`${verse.verse}-${passes}`} entering={FadeIn.duration(220)} exiting={FadeOut.duration(120)} style={{ marginVertical: 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <View style={{ backgroundColor: c.indigoSoft, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 }}>
                    <T size={13} weight="700" tone="indigo">{`Verse ${verse.verse}`}</T>
                  </View>
                  {isDone(verse.verse) && <T size={13} tone="soft">Copied this round · type it again to count it twice</T>}
                </View>
                <ColoredVerse text={verse.text} typed={typed} />
              </Animated.View>
            )}

            {next && (
              <Pressable onPress={() => goTo(next.verse)} accessibilityLabel={`Go to verse ${next.verse}`}>
                <T size={15} tone="soft" numberOfLines={2} style={{ opacity: 0.7 }}>
                  {`${next.verse}  ${next.text}`}
                </T>
              </Pressable>
            )}
          </ScrollView>

          <View style={{ borderTopWidth: 1, borderTopColor: c.rule, backgroundColor: c.paper, paddingHorizontal: 12, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 10) }}>
            {error && (
              <T size={13} tone="seal" accessibilityRole="alert" style={{ marginBottom: 8, paddingHorizontal: 4 }}>
                {error}
              </T>
            )}
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
              <Pressable
                onPress={() => prev && goTo(prev.verse)}
                disabled={!prev}
                accessibilityRole="button"
                accessibilityLabel="Previous verse"
                style={{ width: 40, height: 46, alignItems: 'center', justifyContent: 'center', opacity: prev ? 1 : 0.3 }}
              >
                <T size={26} tone="indigo">‹</T>
              </Pressable>
              <TextInput
                ref={input}
                value={typed}
                onChangeText={onType}
                autoFocus
                multiline
                blurOnSubmit={false}
                autoCorrect={false}
                autoCapitalize="none"
                spellCheck={false}
                autoComplete="off"
                textContentType="none"
                placeholder={verse ? `Type verse ${verse.verse}…` : ''}
                placeholderTextColor={c.inkSoft}
                accessibilityLabel={verse ? `Type verse ${verse.verse}` : 'Type the verse'}
                style={{ flex: 1, minHeight: 46, maxHeight: 120, fontSize: 17, lineHeight: 23, color: c.ink, backgroundColor: c.sheet, borderRadius: radius.md, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 12 }}
              />
              <Pressable
                onPress={() => next && goTo(next.verse)}
                disabled={!next}
                accessibilityRole="button"
                accessibilityLabel="Next verse"
                style={{ width: 40, height: 46, alignItems: 'center', justifyContent: 'center', opacity: next ? 1 : 0.3 }}
              >
                <T size={26} tone="indigo">›</T>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      )}

      <Modal visible={listOpen} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setListOpen(false)}>
        <View style={{ flex: 1, backgroundColor: c.paper }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 }}>
            <T size={20} weight="700">{title}</T>
            <Pressable onPress={() => setListOpen(false)} accessibilityRole="button" hitSlop={12}>
              <T tone="indigo" weight="600">Done</T>
            </Pressable>
          </View>
          <FlatList
            data={verses}
            keyExtractor={v => String(v.verse)}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 24 }}
            renderItem={({ item }) => {
              const done = isDone(item.verse);
              const active = item.verse === current;
              return (
                <Pressable
                  onPress={() => {
                    setListOpen(false);
                    setCompleted(null);
                    goTo(item.verse);
                  }}
                  style={{ flexDirection: 'row', gap: 12, paddingVertical: 10, paddingHorizontal: 10, borderRadius: radius.md, backgroundColor: active ? c.indigoSoft : 'transparent' }}
                >
                  <T size={13} weight="700" tone={done ? 'indigo' : 'soft'} style={{ width: 26, textAlign: 'right', marginTop: 2 }}>
                    {done ? '✓' : String(item.verse)}
                  </T>
                  <T size={16} tone={done && !active ? 'soft' : 'ink'} style={{ flex: 1, lineHeight: 24 }}>{item.text}</T>
                </Pressable>
              );
            }}
          />
        </View>
      </Modal>
    </View>
  );
}
