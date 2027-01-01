import { useLocalSearchParams, router } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppHeader } from '@/src/ui/AppHeader';
import { colors, spacing } from '@/src/ui/theme';

export default function MoreDetail() {
  const { section } = useLocalSearchParams<{ section: string }>();
  const title = section ?? 'Outil';
  return (
    <ScrollView style={styles.page}>
      <AppHeader title={title} subtitle="Outil de gestion" />
      <View style={styles.card}>
        <Text style={styles.text}>Cet écran est prêt pour la saisie et la consultation de {title.toLowerCase()}.</Text>
        <TouchableOpacity style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Retour</Text>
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
