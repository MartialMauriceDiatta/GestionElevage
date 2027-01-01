import { useLocalSearchParams, router } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppHeader } from '@/src/ui/AppHeader';
import { colors, spacing } from '@/src/ui/theme';

export default function MoreDetail() {
  const { section } = useLocalSearchParams<{ section: string }>();
  const title = section ?? 'Outil';
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <AppHeader title={title} subtitle="Outil de gestion" />
      <View style={styles.card}>
        <Text style={styles.title}>Écran non disponible</Text>
        <Text style={styles.text}>Cet outil n’est pas implémenté dans cette version. Aucun formulaire fictif ou exemple de données n’est proposé.</Text>
        <TouchableOpacity style={styles.button} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Retour à l’écran précédent">
          <Text style={styles.buttonText}>Retour</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1 },
  card: { margin: spacing.lg, padding: spacing.lg, backgroundColor: colors.white, borderRadius: 14 },
  title: { color: colors.text, fontSize: 18, fontWeight: '700', marginBottom: spacing.sm },
  text: { color: colors.secondary, lineHeight: 22 },
  button: { backgroundColor: colors.primary, borderRadius: 10, padding: spacing.lg, alignItems: 'center', marginTop: spacing.lg },
  buttonText: { color: colors.white, fontWeight: '700' },
});
