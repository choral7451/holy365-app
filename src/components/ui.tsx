import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View, type PressableProps, type ScrollViewProps, type TextProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, usePalette } from '@/lib/theme';

/** Tab screen — large title, scrolls under the status bar, padded for the tab bar */
export function Screen({ title, children, ...rest }: ScrollViewProps & { title?: string; children: React.ReactNode }) {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ backgroundColor: c.paper }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 96, paddingHorizontal: 20, gap: 16 }}
      {...rest}
    >
      {title && (
        <Text maxFontSizeMultiplier={1.2} numberOfLines={1} adjustsFontSizeToFit style={[styles.largeTitle, { color: c.ink }]}>
          {title}
        </Text>
      )}
      {children}
    </ScrollView>
  );
}

export function Card({ children, style, tone = 'sheet' }: { children: React.ReactNode; style?: ViewStyle; tone?: 'sheet' | 'soft' | 'outline' }) {
  const c = usePalette();
  const toneStyle =
    tone === 'soft' ? { backgroundColor: c.indigoSoft } : tone === 'outline' ? { borderWidth: 1, borderColor: c.rule, backgroundColor: c.paper } : { backgroundColor: c.sheet };
  return <View style={[{ borderRadius: radius.lg, padding: 18 }, toneStyle, style]}>{children}</View>;
}

export function T({ style, tone = 'ink', size = 15, weight = '400', ...rest }: TextProps & { tone?: 'ink' | 'soft' | 'indigo' | 'seal' | 'white'; size?: number; weight?: '400' | '500' | '600' | '700' | '800' }) {
  const c = usePalette();
  const color = { ink: c.ink, soft: c.inkSoft, indigo: c.indigo, seal: c.seal, white: '#fff' }[tone];
  // Dynamic Type grows text up to 1.35× — enough for readability without breaking fixed layouts
  return <Text maxFontSizeMultiplier={1.35} style={[{ color, fontSize: size, fontWeight: weight, lineHeight: Math.round(size * 1.45) }, style]} {...rest} />;
}

export function Button({ title, kind = 'primary', busy, style, ...rest }: PressableProps & { title: string; kind?: 'primary' | 'secondary' | 'danger'; busy?: boolean; style?: ViewStyle }) {
  const c = usePalette();
  const bg = kind === 'primary' ? c.indigo : c.surface;
  const fg = kind === 'primary' ? c.onIndigo : kind === 'danger' ? c.seal : c.ink;
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [{ backgroundColor: bg, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center', opacity: pressed || rest.disabled ? 0.7 : 1 }, style]}
      {...rest}
    >
      {busy ? (
        <ActivityIndicator color={fg} />
      ) : (
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} maxFontSizeMultiplier={1.25} style={{ color: fg, fontSize: 16, fontWeight: '600', paddingHorizontal: 12 }}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

export function Loading() {
  const c = usePalette();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.paper }}>
      <ActivityIndicator color={c.indigo} />
    </View>
  );
}

const styles = StyleSheet.create({
  largeTitle: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5, marginBottom: 4 },
});
