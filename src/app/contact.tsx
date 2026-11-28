import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, T } from '@/components/ui';
import { api, errorText } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { radius, usePalette } from '@/lib/theme';

const CATEGORIES = [
  { key: 'question', label: 'Question' },
  { key: 'bug', label: 'Something is broken' },
  { key: 'account', label: 'Account' },
  { key: 'suggestion', label: 'Suggestion' },
  { key: 'other', label: 'Other' },
] as const;

/** Contact us — saved on the server with the app version so we can reply */
export default function Contact() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]['key']>('question');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState(user?.email ?? '');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    setBusy(true);
    setError(null);
    try {
      const version = `${Constants.expoConfig?.version ?? ''} (${Constants.expoConfig?.ios?.buildNumber ?? '-'})`;
      await api('POST', '/inquiries', { category, message, email: email.trim() || undefined, client: `ios ${version}` });
      setSent(true);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  const field = { fontSize: 16, color: c.ink, backgroundColor: c.sheet, borderRadius: radius.md, borderWidth: 1, borderColor: c.rule, paddingHorizontal: 14, paddingVertical: 12 } as const;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.paper }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingTop: insets.top + 4, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', height: insets.top + 48 }}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back" hitSlop={10} style={{ width: 44, height: 44, justifyContent: 'center' }}>
          <T size={28} tone="indigo" style={{ lineHeight: 30 }}>‹</T>
        </Pressable>
        <T size={17} weight="700" style={{ flex: 1, textAlign: 'center', marginRight: 44 }}>Contact us</T>
      </View>

      {sent ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 10 }}>
          <T size={22} weight="800">Message sent</T>
          <T tone="soft" style={{ textAlign: 'center' }}>Thank you. We usually reply within 2 business days{email.trim() ? ` to ${email.trim()}` : ''}.</T>
          <Button title="Done" style={{ alignSelf: 'stretch', marginTop: 16 }} onPress={() => router.back()} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 24, gap: 18 }} keyboardShouldPersistTaps="handled">
          <View style={{ gap: 8 }}>
            <T size={13} weight="600" tone="soft">Topic</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {CATEGORIES.map(item => {
                const selected = item.key === category;
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => setCategory(item.key)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: selected ? c.indigo : c.surface }}
                  >
                    <T size={14} weight="600" tone={selected ? 'white' : 'ink'}>{item.label}</T>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={{ gap: 8 }}>
            <T size={13} weight="600" tone="soft">Message</T>
            <TextInput
              value={message}
              onChangeText={setMessage}
              multiline
              maxLength={3000}
              placeholder="Tell us what happened or what you’d like to see."
              placeholderTextColor={c.inkSoft}
              accessibilityLabel="Message"
              style={[field, { minHeight: 160, textAlignVertical: 'top', lineHeight: 23 }]}
            />
            <T size={12} tone="soft" style={{ textAlign: 'right' }}>{`${message.length}/3000`}</T>
          </View>

          <View style={{ gap: 8 }}>
            <T size={13} weight="600" tone="soft">Email for our reply (optional)</T>
            <TextInput
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="emailAddress"
              placeholder="you@example.com"
              placeholderTextColor={c.inkSoft}
              accessibilityLabel="Email for our reply"
              style={field}
            />
          </View>

          {error && (
            <T size={14} tone="seal" accessibilityRole="alert">
              {error}
            </T>
          )}
          <Button title="Send" onPress={send} busy={busy} disabled={!message.trim() || busy} />
        </ScrollView>
      )}
    </KeyboardAvoidingView>
  );
}
