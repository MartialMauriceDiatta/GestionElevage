import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { initializeDatabase, db } from '@/src/db/database';
import { calculateEstimatedResult } from '@/src/domain/calculations';
import { getFlockMetrics } from '@/src/repositories/operationRepository';
import { AppHeader } from '@/src/ui/AppHeader';
import { StatCard } from '@/src/ui/StatCard';
import { colors, spacing } from '@/src/ui/theme';

export default function Dashboard() {
  const [stats, setStats] = useState({ flocks: 0, living: 0, mortality: 0, expenses: 0, sales: 0 });
  const [currentFlock, setCurrentFlock] = useState<{ name: string; reference: string; initial_living: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await initializeDatabase();
      const flockRows = await db.getAllAsync<{ id: number }>("SELECT id FROM flocks WHERE status = 'active'");
      const metrics = await Promise.all(flockRows.map(flock => getFlockMetrics(flock.id)));
      const living = metrics.reduce((total, item) => total + item.remaining, 0);
      const mortality = metrics.reduce((total, item) => total + item.mortality, 0);
      const expenses = await db.getFirstAsync<{ total: number }>('SELECT COALESCE(SUM(amount_xof),0) AS total FROM expenses');
      const sales = await db.getFirstAsync<{ total: number }>('SELECT COALESCE(SUM(total_xof),0) AS total FROM sales');
      const activeFlock = await db.getFirstAsync<{ name: string; reference: string; initial_living: number }>(
        "SELECT name, reference, initial_living FROM flocks WHERE status = 'active' ORDER BY id DESC LIMIT 1"
      );
      setCurrentFlock(activeFlock ?? null);
      setStats({
        flocks: flockRows.length,
        living,
        mortality,
        expenses: expenses?.total ?? 0,
        sales: sales?.total ?? 0,
      });
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Impossible de lire les données locales.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <AppHeader title="Gestion Poulailler" subtitle="Vue générale de votre élevage" />
      {loading && (
        <View style={styles.state} accessibilityRole="progressbar" accessibilityLabel="Chargement des indicateurs">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.stateText}>Chargement des indicateurs…</Text>
        </View>
      )}
      {error && !loading && (
        <View style={styles.state} accessibilityRole="alert">
          <Text style={styles.errorTitle}>Données indisponibles</Text>
          <Text style={styles.stateText}>{error}</Text>
          <Pressable onPress={load} style={styles.retry} accessibilityRole="button" accessibilityLabel="Réessayer le chargement">
            <Text style={styles.retryText}>Réessayer</Text>
          </Pressable>
        </View>
      )}
      {!loading && !error && !stats.flocks && stats.expenses === 0 && stats.sales === 0 && (
        <View style={styles.state}>
          <Text style={styles.errorTitle}>Aucune donnée enregistrée</Text>
          <Text style={styles.stateText}>Créez une bande pour commencer à suivre votre élevage.</Text>
        </View>
      )}
      {!loading && !error && (
        <>
      {currentFlock && (
        <View style={styles.current}>
          <Text style={styles.currentLabel}>Bande en cours</Text>
          <Text style={styles.currentTitle}>{currentFlock.name}</Text>
          <Text style={styles.currentMeta}>{currentFlock.reference} · {currentFlock.initial_living} poussins initiaux</Text>
        </View>
      )}
      <View style={styles.grid}>
        <StatCard label="Bandes actives" value={String(stats.flocks)} />
        <StatCard label="Poulets vivants" value={String(stats.living)} tint={colors.blue} />
        <StatCard label="Mortalités" value={String(stats.mortality)} tint={colors.red} />
        <StatCard label="Dépenses" value={`${stats.expenses.toLocaleString('fr-FR')} FCFA`} tint={colors.orange} />
        <StatCard label="Ventes" value={`${stats.sales.toLocaleString('fr-FR')} FCFA`} tint={colors.primary} />
        <StatCard label="Résultat estimé" value={`${calculateEstimatedResult(stats.sales, stats.expenses).toLocaleString('fr-FR')} FCFA`} tint={colors.forest} />
      </View>
      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Données locales uniquement</Text>
        <Text style={styles.noticeText}>Les indicateurs sont calculés hors ligne à partir de la base SQLite du téléphone.</Text>
      </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xxl },
  state: { margin: spacing.lg, padding: spacing.xxl, backgroundColor: colors.white, borderRadius: 14, alignItems: 'center' },
  stateText: { color: colors.secondary, textAlign: 'center', marginTop: spacing.sm, lineHeight: 20 },
  errorTitle: { color: colors.text, fontSize: 18, fontWeight: '700' },
  retry: { marginTop: spacing.lg, backgroundColor: colors.primary, borderRadius: 10, paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  retryText: { color: colors.white, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.sm },
  current: { marginHorizontal: spacing.lg, marginBottom: spacing.md, padding: spacing.lg, backgroundColor: colors.forest, borderRadius: 14 },
  currentLabel: { color: colors.light, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  currentTitle: { color: colors.white, fontSize: 20, fontWeight: '800', marginTop: 4 },
  currentMeta: { color: colors.light, marginTop: 4 },
  notice: { margin: spacing.lg, padding: spacing.lg, backgroundColor: colors.light, borderRadius: 14 },
  noticeTitle: { color: colors.forest, fontWeight: '700', fontSize: 16 },
  noticeText: { color: colors.secondary, marginTop: spacing.sm, lineHeight: 20 },
});
