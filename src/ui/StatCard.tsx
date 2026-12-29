import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from './theme';

export function StatCard({ label, value, tint = colors.primary }: { label: string; value: string; tint?: string }) {
  return (
    <View style={[styles.card, { borderTopColor: tint }]}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, minWidth: 150, backgroundColor: colors.white, borderRadius: 14, borderTopWidth: 4, padding: spacing.lg, margin: spacing.sm },
  value: { color: colors.text, fontSize: 22, fontWeight: '800' },
  label: { color: colors.secondary, fontSize: 13, marginTop: 4 },
});
