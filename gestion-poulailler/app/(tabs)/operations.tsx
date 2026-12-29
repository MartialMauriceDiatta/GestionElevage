import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Activity } from 'lucide-react-native';
import { AppHeader } from '@/src/ui/AppHeader';
import { colors, spacing } from '@/src/ui/theme';

const operations = [
  ['Mortalités', 'Enregistrer les pertes quotidiennes'],
  ['Alimentation', 'Achats et distributions'],
  ['Santé', 'Vaccinations et traitements'],
  ['Pesées', 'Suivi du poids moyen'],
];

export default function OperationsScreen() {
  return (
    <ScrollView style={styles.page}>
      <AppHeader title="Opérations" subtitle="Journal quotidien de l'élevage" />
      {operations.map(([title, subtitle]) => (
        <View key={title} style={styles.card}>
          <View style={styles.icon}><Activity color={colors.primary} size={22} /></View>
          <View><Text style={styles.title}>{title}</Text><Text style={styles.subtitle}>{subtitle}</Text></View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  card: { marginHorizontal: spacing.lg, marginBottom: spacing.md, padding: spacing.lg, backgroundColor: colors.white, borderRadius: 14, flexDirection: 'row', alignItems: 'center' },
  icon: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.light, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  title: { color: colors.text, fontWeight: '700', fontSize: 16 },
  subtitle: { color: colors.secondary, marginTop: 3 },
});
