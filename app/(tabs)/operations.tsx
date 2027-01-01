import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Activity } from 'lucide-react-native';
import { router } from 'expo-router';
import { Pressable } from 'react-native';
import { AppHeader } from '@/src/ui/AppHeader';
import { colors, spacing } from '@/src/ui/theme';

const operations: Array<{ title: string; subtitle: string; enabled: boolean }> = [
  { title: 'Mortalités', subtitle: 'Enregistrer les pertes quotidiennes', enabled: true },
  { title: 'Alimentation', subtitle: 'Achats et distributions', enabled: true },
  { title: 'Santé', subtitle: 'Vaccinations et traitements', enabled: false },
  { title: 'Pesées', subtitle: 'Suivi du poids moyen', enabled: false },
];

export default function OperationsScreen() {
  return (
    <ScrollView style={styles.page}>
      <AppHeader title="Opérations" subtitle="Journal quotidien de l'élevage" />
      {operations.map(({ title, subtitle, enabled }) => (
        <Pressable
          key={title}
          disabled={!enabled}
          style={[styles.card, !enabled && styles.disabled]}
          onPress={() => router.push({ pathname: '/operation/[section]', params: { section: title } })}
        >
          <View style={styles.icon}><Activity color={colors.primary} size={22} /></View>
          <View style={styles.copy}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
            {!enabled && <Text style={styles.unavailable}>Bientôt disponible</Text>}
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  card: { marginHorizontal: spacing.lg, marginBottom: spacing.md, padding: spacing.lg, backgroundColor: colors.white, borderRadius: 14, flexDirection: 'row', alignItems: 'center' },
  disabled: { opacity: 0.55 },
  icon: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.light, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  copy: { flex: 1 },
  title: { color: colors.text, fontWeight: '700', fontSize: 16 },
  subtitle: { color: colors.secondary, marginTop: 3 },
  unavailable: { color: colors.secondary, fontSize: 12, marginTop: 4 },
});
