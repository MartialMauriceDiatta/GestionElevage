import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { Href, router } from 'expo-router';
import { AppHeader } from '@/src/ui/AppHeader';
import { colors, spacing } from '@/src/ui/theme';

const items: Array<{ label: string; route: Href }> = [
  { label: 'Bandes', route: '/(tabs)/flocks' },
  { label: 'Stocks', route: '/(tabs)/stocks' },
];

export default function MoreScreen() {
  return (
    <ScrollView style={styles.page}>
      <AppHeader title="Plus" subtitle="Gestion et outils" />
      <Text style={styles.caption}>Écrans disponibles</Text>
      {items.map(item => (
        <Pressable
          key={item.label}
          style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
          onPress={() => router.push(item.route)}
          accessibilityRole="button"
          accessibilityLabel={`Ouvrir ${item.label}`}
        >
          <Text style={styles.text}>{item.label}</Text>
          <ChevronRight color={colors.secondary} size={20} />
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  caption: { marginHorizontal: spacing.lg, marginBottom: spacing.sm, color: colors.secondary, fontSize: 13, fontWeight: '600', textTransform: 'uppercase' },
  row: { marginHorizontal: spacing.lg, marginBottom: spacing.sm, padding: spacing.lg, backgroundColor: colors.white, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowPressed: { opacity: 0.7 },
  text: { color: colors.text, fontSize: 16, fontWeight: '600' },
});
