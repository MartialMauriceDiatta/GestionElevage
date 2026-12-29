import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { AppHeader } from '@/src/ui/AppHeader';
import { colors, spacing } from '@/src/ui/theme';

const items = ['Ventes', 'Dépenses', 'Fournisseurs', 'Clients', 'Rapports', 'Paramètres', 'Sauvegarde et restauration'];

export default function MoreScreen() {
  return (
    <ScrollView style={styles.page}>
      <AppHeader title="Plus" subtitle="Gestion et outils" />
      {items.map(item => (
        <View key={item} style={styles.row}>
          <Text style={styles.text}>{item}</Text>
          <ChevronRight color={colors.secondary} size={20} />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  row: { marginHorizontal: spacing.lg, marginBottom: spacing.sm, padding: spacing.lg, backgroundColor: colors.white, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  text: { color: colors.text, fontSize: 16, fontWeight: '600' },
});
