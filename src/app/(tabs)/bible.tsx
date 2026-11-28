import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Screen, T } from '@/components/ui';
import { api } from '@/lib/api';
import { BOOK_CHAPTERS, bookName, OLD_TESTAMENT_BOOKS, VERSION } from '@/lib/books';
import { radius, usePalette } from '@/lib/theme';
import { useFocusData } from '@/lib/use-fetch';
import type { BookProgress } from '@/lib/types';

/** Bible — 66 books with this round's progress; tap a book to pick a chapter */
export default function Bible() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { data } = useFocusData(() => api<{ books: BookProgress[] }>('GET', `/progress/books?version=${VERSION}`));
  const [open, setOpen] = useState<number | null>(null);
  const byBook = useMemo(() => new Map(data?.books.map(b => [b.book, b]) ?? []), [data]);

  const section = (title: string, from: number, to: number) => (
    <View style={{ gap: 8 }}>
      <T size={13} weight="600" tone="soft">{title}</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {Array.from({ length: to - from + 1 }, (_, i) => from + i).map(book => {
          const progress = byBook.get(book);
          const ratio = progress && progress.verseCount ? progress.doneForRound / progress.verseCount : 0;
          return (
            <Pressable
              key={book}
              onPress={() => setOpen(book)}
              accessibilityLabel={`${bookName(book)}, ${Math.round(ratio * 100)} percent`}
              style={({ pressed }) => ({ width: '48.6%', backgroundColor: c.sheet, borderRadius: radius.md, padding: 14, overflow: 'hidden', opacity: pressed ? 0.7 : 1 })}
            >
              <T weight="600" numberOfLines={1}>{bookName(book)}</T>
              <T size={12} tone="soft">{`${BOOK_CHAPTERS[book - 1]} chapters${progress?.passes ? ` · ×${progress.passes}` : ''}`}</T>
              <View style={{ height: 3, backgroundColor: c.surface, borderRadius: 2, marginTop: 10 }}>
                <View style={{ height: 3, width: `${ratio * 100}%`, backgroundColor: c.indigo, borderRadius: 2 }} />
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  const chapters = open ? byBook.get(open)?.chapters : undefined;

  return (
    <Screen title="Bible">
      {section('Old Testament', 1, OLD_TESTAMENT_BOOKS)}
      {section('New Testament', OLD_TESTAMENT_BOOKS + 1, 66)}

      <Modal visible={open !== null} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setOpen(null)}>
        <View style={{ flex: 1, backgroundColor: c.paper }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 }}>
            <T size={22} weight="700">{open ? bookName(open) : ''}</T>
            <Pressable onPress={() => setOpen(null)} accessibilityRole="button" hitSlop={12}>
              <T tone="indigo" weight="600">Done</T>
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 20, paddingBottom: insets.bottom + 24 }}>
            {open &&
              Array.from({ length: BOOK_CHAPTERS[open - 1] }, (_, i) => i + 1).map(chapter => {
                const p = chapters?.find(ch => ch.chapter === chapter);
                const done = p ? p.inPass >= p.verseCount : false;
                const partial = p ? p.inPass > 0 && !done : false;
                return (
                  <Pressable
                    key={chapter}
                    onPress={() => {
                      const book = open;
                      setOpen(null);
                      router.push(`/write/${book}/${chapter}`);
                    }}
                    accessibilityLabel={`Chapter ${chapter}${done ? ', done' : ''}`}
                    style={({ pressed }) => ({
                      width: '18.4%',
                      aspectRatio: 1,
                      borderRadius: radius.sm,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: done ? c.indigo : partial ? c.indigoSoft : c.sheet,
                      opacity: pressed ? 0.7 : 1,
                    })}
                  >
                    <T weight="600" tone={done ? 'white' : partial ? 'indigo' : 'ink'}>{chapter}</T>
                    {p?.passes ? <T size={10} tone={done ? 'white' : 'soft'}>{`×${p.passes}`}</T> : null}
                  </Pressable>
                );
              })}
          </ScrollView>
        </View>
      </Modal>
    </Screen>
  );
}
