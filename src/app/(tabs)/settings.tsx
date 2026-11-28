import * as Linking from 'expo-linking';
import Constants from 'expo-constants';
import { useState } from 'react';
import { Alert, Pressable, TextInput, View } from 'react-native';
import { Button, Card, Screen, T } from '@/components/ui';
import { api, errorText, writeTokens } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { radius, usePalette } from '@/lib/theme';
import type { User } from '@/lib/types';

const PRIVACY_URL = 'https://holy365-front.vercel.app/privacy';
const TERMS_URL = 'https://holy365-front.vercel.app/terms';

export default function Settings() {
  const c = usePalette();
  const { user, setUser, signOut } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      setUser(await api<User>('PUT', '/users/me', { name: name.trim() }));
      setMessage('Saved.');
    } catch (e) {
      setMessage(errorText(e));
    } finally {
      setSaving(false);
    }
  };

  const deleteAccount = () =>
    Alert.alert('Delete account?', 'Your account, progress and posts will be deleted. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api('DELETE', '/users/me');
            await writeTokens(null);
          } catch (e) {
            Alert.alert('Could not delete', errorText(e));
          }
        },
      },
    ]);

  const row = (label: string, onPress: () => void, danger = false) => (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => ({ paddingVertical: 14, opacity: pressed ? 0.6 : 1 })}>
      <T tone={danger ? 'seal' : 'ink'}>{label}</T>
    </Pressable>
  );

  return (
    <Screen title="Settings">
      <Card style={{ gap: 10 }}>
        <T size={13} weight="600" tone="soft">Display name</T>
        <TextInput
          value={name}
          onChangeText={setName}
          maxLength={30}
          accessibilityLabel="Display name"
          style={{ fontSize: 17, color: c.ink, backgroundColor: c.paper, borderRadius: radius.sm, borderWidth: 1, borderColor: c.rule, padding: 12 }}
        />
        <Button title="Save" onPress={save} busy={saving} disabled={!name.trim() || name.trim() === user?.name} />
        {message && <T size={13} tone="soft">{message}</T>}
      </Card>

      <Card style={{ paddingVertical: 4 }}>
        {row('Privacy Policy', () => Linking.openURL(PRIVACY_URL))}
        <View style={{ height: 1, backgroundColor: c.rule }} />
        {row('Terms of Use', () => Linking.openURL(TERMS_URL))}
      </Card>

      <Card style={{ paddingVertical: 4 }}>
        {row('Sign out', signOut)}
        <View style={{ height: 1, backgroundColor: c.rule }} />
        {row('Delete account', deleteAccount, true)}
      </Card>

      <T size={12} tone="soft" style={{ textAlign: 'center' }}>{`HOLY365 ${Constants.expoConfig?.version ?? ''} · King James Version (public domain)`}</T>
    </Screen>
  );
}
