import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeaderBar } from '@/components/header-bar';
import { Button, Card, T } from '@/components/ui';
import { FAQ } from '@/lib/legal';
import { usePalette } from '@/lib/theme';

/** Help — common questions, then Contact us */
export default function Help() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      <HeaderBar title="Help" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 32, gap: 16 }}>
        <Card style={{ paddingVertical: 4 }}>
          {FAQ.map(([question, answer], i) => (
            <View key={question} style={{ borderTopWidth: i === 0 ? 0 : 1, borderTopColor: c.rule }}>
              <Pressable
                onPress={() => setOpen(open === i ? null : i)}
                accessibilityRole="button"
                accessibilityState={{ expanded: open === i }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 }}
              >
                <T weight="600" style={{ flex: 1 }}>{question}</T>
                <T tone="soft">{open === i ? '–' : '+'}</T>
              </Pressable>
              {open === i && <T tone="soft" style={{ paddingBottom: 14, lineHeight: 23 }}>{answer}</T>}
            </View>
          ))}
        </Card>
        <T tone="soft" style={{ textAlign: 'center' }}>Didn’t find an answer? We usually reply within 2 business days.</T>
        <Button title="Contact us" onPress={() => router.push('/contact')} />
      </ScrollView>
    </View>
  );
}
