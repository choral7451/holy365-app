import * as AppleAuthentication from 'expo-apple-authentication';
import Constants from 'expo-constants';
import { Image } from 'expo-image';
import { GoogleSignin, isCancelledResponse, isSuccessResponse } from '@react-native-google-signin/google-signin';
import { useEffect, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, T } from '@/components/ui';
import { errorText, publicApi } from '@/lib/api';
import { useAuth, type LoginResult } from '@/lib/auth';
import { usePalette } from '@/lib/theme';

GoogleSignin.configure({ iosClientId: Constants.expoConfig?.extra?.googleIosClientId });

/** Sign in with Apple or Google — the first sign-in creates the account */
export default function Login() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { signIn } = useAuth();
  const [available, setAvailable] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (Platform.OS === 'ios') AppleAuthentication.isAvailableAsync().then(setAvailable);
  }, []);

  // Local screenshots only: EXPO_PUBLIC_AUTO_DEV_LOGIN=1 signs in with the dev account on launch
  useEffect(() => {
    if (__DEV__ && process.env.EXPO_PUBLIC_AUTO_DEV_LOGIN === '1') publicApi<LoginResult>('POST', '/auths/dev', { locale: 'en' }).then(signIn).catch(() => undefined);
  }, [signIn]);

  const apple = async () => {
    setError(null);
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
      });
      if (!credential.identityToken) throw new Error('no token');
      setBusy(true);
      const result = await publicApi<LoginResult>('POST', '/auths/apple', {
        identityToken: credential.identityToken,
        givenName: credential.fullName?.givenName ?? undefined,
        familyName: credential.fullName?.familyName ?? undefined,
        locale: 'en',
      });
      await signIn(result);
    } catch (e) {
      if ((e as { code?: string }).code !== 'ERR_REQUEST_CANCELED') setError(errorText(e));
      setBusy(false);
    }
  };

  const google = async () => {
    setError(null);
    try {
      const response = await GoogleSignin.signIn();
      if (isCancelledResponse(response)) return;
      if (!isSuccessResponse(response) || !response.data.idToken) throw new Error('no token');
      setBusy(true);
      await signIn(await publicApi<LoginResult>('POST', '/auths/google/native', { idToken: response.data.idToken, locale: 'en' }));
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };

  // Simulator / local server only — the server accepts this only when HOLY365_DEV_LOGIN=true
  const dev = async () => {
    setBusy(true);
    try {
      await signIn(await publicApi<LoginResult>('POST', '/auths/dev', { locale: 'en' }));
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.paper, paddingHorizontal: 28, paddingTop: insets.top + 80, paddingBottom: insets.bottom + 32, justifyContent: 'space-between' }}>
      <View>
        <Image source={require('@/assets/images/logo-wordmark.png')} accessibilityLabel="holy365" style={{ width: 170, height: 66 }} contentFit="contain" />
        <T size={28} weight="700" style={{ marginTop: 28, letterSpacing: -0.4 }}>
          Copy the King James Bible, verse by verse.
        </T>
        <T tone="soft" size={16} style={{ marginTop: 12 }}>
          Type each verse as you read it. Every verse you copy is saved, so you can pick up where you left off.
        </T>
      </View>

      <View style={{ gap: 12 }}>
        {error && (
          <T tone="seal" size={14} accessibilityRole="alert">
            {error}
          </T>
        )}
        {available && (
          <AppleAuthentication.AppleAuthenticationButton
            buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
            buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
            cornerRadius={14}
            style={{ height: 52, width: '100%', opacity: busy ? 0.6 : 1 }}
            onPress={busy ? () => undefined : apple}
          />
        )}
        <Pressable
          onPress={busy ? undefined : google}
          accessibilityRole="button"
          accessibilityLabel="Continue with Google"
          style={({ pressed }) => ({ height: 52, borderRadius: 14, borderWidth: 1, borderColor: c.rule, backgroundColor: c.paper, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: pressed || busy ? 0.6 : 1 })}
        >
          <T size={20} weight="700" style={{ color: '#4285F4' }}>G</T>
          <T size={17} weight="600">Continue with Google</T>
        </Pressable>
        {__DEV__ && <Button title="Dev sign in (local server)" kind="secondary" onPress={dev} busy={busy && !available} />}
        <T tone="soft" size={12} style={{ textAlign: 'center' }}>
          By continuing you agree to the Terms of Use and Privacy Policy.
        </T>
      </View>
    </View>
  );
}
