import { useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeaderBar } from '@/components/header-bar';
import { T } from '@/components/ui';
import { PRIVACY, TERMS } from '@/lib/legal';
import { usePalette } from '@/lib/theme';

/** Privacy Policy / Terms of Use — bundled in the app, readable offline */
export default function LegalScreen() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { doc: key } = useLocalSearchParams<{ doc: string }>();
  const doc = key === 'terms' ? TERMS : PRIVACY;

  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      <HeaderBar title={doc.title} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 20, paddingBottom: insets.bottom + 32 }}>
        <T size={13} tone="soft">{doc.updated}</T>
        <T size={16} style={{ marginTop: 14, lineHeight: 26 }}>{doc.intro}</T>
        {doc.sections.map(section => (
          <View key={section.title} style={{ marginTop: 26, gap: 8 }}>
            <T size={17} weight="700">{section.title}</T>
            {section.body.map(line => (
              <View key={line} style={{ flexDirection: 'row', gap: 8 }}>
                <T size={15} tone="soft" style={{ lineHeight: 24 }}>•</T>
                <T size={15} style={{ flex: 1, lineHeight: 24 }}>{line}</T>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
