import * as AppleAuthentication from 'expo-apple-authentication';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, TextInput, View } from 'react-native';
import { Button, Card, Screen, T } from '@/components/ui';
import { api, errorText, writeTokens } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { LINKS, openLink } from '@/lib/links';
import { radius, usePalette } from '@/lib/theme';
import type { User } from '@/lib/types';

const PROVIDERS: Record<string, string> = { apple: 'Apple', google: 'Google', kakao: 'Kakao', naver: 'NAVER' };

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

  /** Apple accounts: ask Apple once more for an authorization code so the server can revoke the app's access (App Store guideline 5.1.1(v)) */
  const deleteNow = async () => {
    try {
      let appleAuthorizationCode: string | undefined;
      if (user?.provider === 'apple') {
        try {
          const credential = await AppleAuthentication.signInAsync();
          appleAuthorizationCode = credential.authorizationCode ?? undefined;
        } catch (e) {
          if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') return;
        }
      }
      await api('DELETE', '/users/me', appleAuthorizationCode ? { appleAuthorizationCode } : undefined);
      await writeTokens(null);
    } catch (e) {
      Alert.alert('Could not delete your account', errorText(e));
    }
  };

  const deleteAccount = () =>
    Alert.alert(
      'Delete your account?',
      `Your profile and all copying records will be deleted right away. This cannot be undone.${user?.provider === 'apple' ? '\n\nYou’ll confirm with Apple once more so we can disconnect your Apple ID.' : ''}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: deleteNow },
      ],
    );

  const row = (label: string, onPress: () => void, options: { danger?: boolean; detail?: string } = {}) => (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, opacity: pressed ? 0.6 : 1 })}
    >
      <T tone={options.danger ? 'seal' : 'ink'} style={{ flex: 1 }}>{label}</T>
      {options.detail && <T size={14} tone="soft" numberOfLines={1} style={{ maxWidth: '55%' }}>{options.detail}</T>}
      {!options.danger && !options.detail && <T tone="soft">›</T>}
    </Pressable>
  );
  const divider = <View style={{ height: 1, backgroundColor: c.rule }} />;

  return (
    <Screen title="Settings">
      <Card style={{ gap: 10 }}>
        <T size={13} weight="600" tone="soft">Display name</T>
        <TextInput
          value={name}
          onChangeText={setName}
          maxLength={30}
          accessibilityLabel="Display name"
          style={{ fontSize: 17, color: c.ink, backgroundColor: c.paper, borderRadius: radius.sm, borderWidth: 1, borderColor: c.rule, paddingHorizontal: 12, paddingVertical: 12 }}
        />
        <T size={12} tone="soft">Shown on the leaderboard. Please keep it respectful.</T>
        <Button title="Save" onPress={save} busy={saving} disabled={!name.trim() || name.trim() === user?.name} />
        {message && <T size={13} tone="soft">{message}</T>}
      </Card>

      <Card style={{ paddingVertical: 4 }}>
        {row('Contact us', () => router.push('/contact'))}
        {divider}
        {row('Blocked users', () => router.push('/blocked'))}
      </Card>

      <Card style={{ paddingVertical: 4 }}>
        {row('Privacy Policy', () => openLink(LINKS.privacy))}
        {divider}
        {row('Terms of Use', () => openLink(LINKS.terms))}
        {divider}
        {row('Support', () => openLink(LINKS.support))}
      </Card>

      <Card style={{ paddingVertical: 4 }}>
        {row('Signed in with', () => undefined, { detail: PROVIDERS[user?.provider ?? ''] ?? user?.provider })}
        {divider}
        {row('Sign out', signOut)}
        {divider}
        {row('Delete account', deleteAccount, { danger: true })}
      </Card>

      <T size={12} tone="soft" style={{ textAlign: 'center' }}>
        {`HOLY365 ${Constants.expoConfig?.version ?? ''} · King James Version (public domain)`}
      </T>
    </Screen>
  );
}
