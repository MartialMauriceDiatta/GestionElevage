import { useLocalSearchParams, router } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppHeader } from '@/src/ui/AppHeader';
import { colors, spacing } from '@/src/ui/theme';

const details: Record<string, string> = {
  Mortalités: 'Ajoutez les pertes quotidiennes, le motif et le commentaire depuis une bande active.',
  Alimentation: 'Enregistrez les achats et les distributions alimentaires associées à une bande.',
  Santé: 'Conservez les vaccinations, traitements, lots, dates d’expiration et délais d’attente.',
  Pesées: 'Enregistrez les pesées et le poids moyen calculé pour suivre la croissance.',
};

export default function OperationDetail() {
  const { section } = useLocalSearchParams<{ section: string }>();
  const title = section ?? 'Opération';
  return (
    <ScrollView style={styles.page}>
      <AppHeader title={title} subtitle="Gestion opérationnelle" />
      <View style={styles.card}>
        <Text style={styles.text}>{details[title] ?? 'Cette opération est disponible dans cette section.'}</Text>
        <TouchableOpacity style={styles.button} onPress={() => router.push('/(tabs)/flocks')}>
          <Text style={styles.buttonText}>Choisir une bande</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  card: { margin: spacing.lg, padding: spacing.lg, backgroundColor: colors.white, borderRadius: 14 },
  text: { color: colors.secondary, lineHeight: 22 },
  button: { backgroundColor: colors.primary, borderRadius: 10, padding: spacing.lg, alignItems: 'center', marginTop: spacing.lg },
  buttonText: { color: colors.white, fontWeight: '700' },
});
