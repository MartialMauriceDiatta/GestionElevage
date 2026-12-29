import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { initializeDatabase, db } from '@/src/db/database';
import { AppHeader } from '@/src/ui/AppHeader';
import { StatCard } from '@/src/ui/StatCard';
import { colors, spacing } from '@/src/ui/theme';

export default function Dashboard() {
  const [stats, setStats] = useState({ flocks: 0, living: 0, mortality: 0, expenses: 0, sales: 0 });

  useEffect(() => {
    initializeDatabase().then(async () => {
      const result = await db.getFirstAsync<{ flocks: number; living: number; mortality: number }>(
        'SELECT COUNT(*) AS flocks, COALESCE(SUM(initial_living),0) AS living, 0 AS mortality FROM flocks'
      );
      const expenses = await db.getFirstAsync<{ total: number }>('SELECT COALESCE(SUM(amount_xof),0) AS total FROM expenses');
      const sales = await db.getFirstAsync<{ total: number }>('SELECT COALESCE(SUM(total_xof),0) AS total FROM sales');
      setStats({
        flocks: result?.flocks ?? 0,
        living: result?.living ?? 0,
        mortality: result?.mortality ?? 0,
        expenses: expenses?.total ?? 0,
        sales: sales?.total ?? 0,
      });
    }).catch(console.error);
  }, []);

  return (
    <ScrollView style={styles.page}>
      <AppHeader title="Gestion Poulailler" subtitle="Vue générale de votre élevage" />
      <View style={styles.grid}>
        <StatCard label="Bandes actives" value={String(stats.flocks)} />
        <StatCard label="Poulets vivants" value={String(stats.living)} tint={colors.blue} />
        <StatCard label="Mortalités" value={String(stats.mortality)} tint={colors.red} />
        <StatCard label="Dépenses" value={`${stats.expenses.toLocaleString('fr-FR')} FCFA`} tint={colors.orange} />
        <StatCard label="Ventes" value={`${stats.sales.toLocaleString('fr-FR')} FCFA`} tint={colors.primary} />
        <StatCard label="Résultat estimé" value={`${(stats.sales - stats.expenses).toLocaleString('fr-FR')} FCFA`} tint={colors.forest} />
      </View>
      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Données locales uniquement</Text>
        <Text style={styles.noticeText}>Les indicateurs sont calculés hors ligne à partir de la base SQLite du téléphone.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.sm },
  notice: { margin: spacing.lg, padding: spacing.lg, backgroundColor: colors.light, borderRadius: 14 },
  noticeTitle: { color: colors.forest, fontWeight: '700', fontSize: 16 },
  noticeText: { color: colors.secondary, marginTop: spacing.sm, lineHeight: 20 },
});
