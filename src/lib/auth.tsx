import { createContext, use, useCallback, useEffect, useMemo, useState } from 'react';
import { api, onTokens, publicApi, readTokens, writeTokens } from '@/lib/api';
import type { Tokens, User } from '@/lib/types';

interface AuthValue {
  user: User | null;
  loading: boolean;
  signIn: (result: LoginResult) => Promise<void>;
  signOut: () => Promise<void>;
  setUser: (user: User) => void;
}

export interface LoginResult {
  user: User;
  tokens: Tokens;
}

const AuthContext = createContext<AuthValue | null>(null);

/** Session — tokens live in the keychain, the user is loaded on launch */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const tokens = await readTokens();
      if (tokens) setUser(await api<User>('GET', '/users/me').catch(() => null));
      setLoading(false);
    })();
    return onTokens(tokens => {
      if (!tokens) setUser(null);
    });
  }, []);

  const signIn = useCallback(async (result: LoginResult) => {
    await writeTokens(result.tokens);
    setUser(result.user);
  }, []);

  const signOut = useCallback(async () => {
    const tokens = await readTokens();
    if (tokens) await publicApi('POST', '/auths/logout', { refreshToken: tokens.refreshToken }).catch(() => undefined);
    await writeTokens(null);
  }, []);

  const value = useMemo(() => ({ user, loading, signIn, signOut, setUser }), [user, loading, signIn, signOut]);
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthValue {
  const value = use(AuthContext);
  if (!value) throw new Error('useAuth outside AuthProvider');
  return value;
}
