import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Package } from 'lucide-react-native';
import { AppHeader } from '@/src/ui/AppHeader';
import { colors, spacing } from '@/src/ui/theme';

export default function StocksScreen() {
  return (
    <ScrollView style={styles.page}>
      <AppHeader title="Stocks" subtitle="Aliments, médicaments et fournitures" />
      <View style={styles.empty}>
        <Package color={colors.primary} size={44} />
        <Text style={styles.title}>Aucun mouvement enregistré</Text>
        <Text style={styles.text}>Les entrées, sorties et ajustements apparaîtront ici après leur saisie.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  empty: { margin: spacing.lg, padding: spacing.xxl, backgroundColor: colors.white, borderRadius: 14, alignItems: 'center' },
  title: { color: colors.text, fontSize: 18, fontWeight: '700', marginTop: spacing.lg },
  text: { color: colors.secondary, textAlign: 'center', lineHeight: 20, marginTop: spacing.sm },
});
