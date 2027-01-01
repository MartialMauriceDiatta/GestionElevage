import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { initializeDatabase } from '@/src/db/database';
import { getActiveFlocks, getFlockMetrics, FlockSummary } from '@/src/repositories/operationRepository';
import { recordFeedDistribution, recordFeedPurchase, recordMortality } from '@/src/services/operationsService';
import { AppHeader } from '@/src/ui/AppHeader';
import { colors, spacing } from '@/src/ui/theme';

type FeedMode = 'distribution' | 'achat';
type Category = 'demarrage' | 'croissance' | 'finition';

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function OperationDetail() {
  const { section } = useLocalSearchParams<{ section: string }>();
  const title = section ?? 'Opération';
  const [flocks, setFlocks] = useState<FlockSummary[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [comment, setComment] = useState('');
  const [occurredOn, setOccurredOn] = useState(today());
  const [feedMode, setFeedMode] = useState<FeedMode>('distribution');
  const [category, setCategory] = useState<Category>('croissance');
  const [bags, setBags] = useState('');
  const [price, setPrice] = useState('');
  const [supplier, setSupplier] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  const selectedFlock = useMemo(() => flocks.find(flock => flock.id === selectedId) ?? null, [flocks, selectedId]);

  async function load() {
    setLoading(true);
    setLoadError(null);
    try {
      await initializeDatabase();
      const data = await getActiveFlocks();
      setFlocks(data);
      if (selectedId === null && data.length > 0) setSelectedId(data[0].id);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Erreur inconnue.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (selectedId === null) {
      setRemaining(null);
      return;
    }
    getFlockMetrics(selectedId)
      .then(metrics => setRemaining(metrics.remaining))
      .catch(error => Alert.alert('Effectif indisponible', error instanceof Error ? error.message : 'Erreur inconnue.'));
  }, [selectedId]);

  async function submitMortality() {
    if (savingRef.current) return;
    if (selectedId === null) return Alert.alert('Bande requise', 'Choisissez une bande active.');
    const parsed = Number(quantity);
    savingRef.current = true;
    setSaving(true);
    try {
      await recordMortality({
        flockId: selectedId,
        occurredOn,
        quantity: parsed,
        reason,
        comment,
      });
      Alert.alert('Mortalité enregistrée', 'La perte a été enregistrée dans la bande.');
      setQuantity('');
      setReason('');
      setComment('');
      const metrics = await getFlockMetrics(selectedId);
      setRemaining(metrics.remaining);
    } catch (error) {
      Alert.alert('Enregistrement impossible', error instanceof Error ? error.message : 'Erreur inconnue.');
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  async function submitFeed() {
    if (savingRef.current) return;
    const parsedQuantity = Number(quantity);
    const parsedBags = Number(bags);
    const parsedPrice = Number(price);
    savingRef.current = true;
    setSaving(true);
    try {
      if (selectedId === null && feedMode === 'distribution') throw new Error('Choisissez une bande active.');
      if (feedMode === 'distribution') {
        await recordFeedDistribution({ flockId: selectedId as number, quantityKg: parsedQuantity, distributedOn: occurredOn });
      } else {
        await recordFeedPurchase({
          category,
          quantityKg: parsedQuantity,
          bags: parsedBags,
          priceXof: parsedPrice,
          supplier,
          purchasedOn: occurredOn,
        });
      }
      Alert.alert('Alimentation enregistrée', feedMode === 'distribution' ? 'Distribution enregistrée.' : 'Achat enregistré.');
      setQuantity('');
      setBags('');
      setPrice('');
      setSupplier('');
    } catch (error) {
      Alert.alert('Enregistrement impossible', error instanceof Error ? error.message : 'Erreur inconnue.');
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <ScrollView style={styles.page} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      <AppHeader title={title} subtitle="Gestion opérationnelle" />
      {loading && <View style={styles.state} accessibilityRole="progressbar"><ActivityIndicator color={colors.primary} /><Text style={styles.muted}>Chargement des bandes…</Text></View>}
      {loadError && !loading && (
        <View style={styles.state} accessibilityRole="alert">
          <Text style={styles.muted}>{loadError}</Text>
          <TouchableOpacity style={styles.button} onPress={load} accessibilityRole="button"><Text style={styles.buttonText}>Réessayer</Text></TouchableOpacity>
        </View>
      )}
      {!loading && !loadError && (title === 'Mortalités' || title === 'Alimentation') && flocks.length === 0 && (
        <View style={styles.card}><Text style={styles.muted}>Aucune bande active disponible. Créez une bande active avant d’enregistrer cette opération.</Text></View>
      )}
      {(title === 'Mortalités' || title === 'Alimentation') && (
        <View style={styles.card}>
          <Text style={styles.section}>Bande</Text>
          {flocks.length === 0 && <Text style={styles.muted}>Aucune bande active disponible.</Text>}
          {flocks.map(flock => (
            <TouchableOpacity
              key={flock.id}
              style={[styles.choice, selectedId === flock.id && styles.choiceActive]}
              onPress={() => setSelectedId(flock.id)}
            >
              <Text style={[styles.choiceText, selectedId === flock.id && styles.choiceTextActive]}>
                {flock.name} · {flock.reference}
              </Text>
            </TouchableOpacity>
          ))}
          {selectedFlock && remaining !== null && <Text style={styles.help}>Effectif disponible : {remaining} sujets</Text>}
          <Text style={styles.label}>Date</Text>
          <TextInput style={styles.input} value={occurredOn} onChangeText={setOccurredOn} placeholder="AAAA-MM-JJ" />

          {title === 'Mortalités' ? (
            <>
              <Text style={styles.label}>Quantité *</Text>
              <TextInput style={styles.input} value={quantity} onChangeText={setQuantity} keyboardType="number-pad" />
              <Text style={styles.label}>Motif *</Text>
              <TextInput style={styles.input} value={reason} onChangeText={setReason} />
              <Text style={styles.label}>Commentaire</Text>
              <TextInput style={[styles.input, styles.multiline]} value={comment} onChangeText={setComment} multiline />
              <TouchableOpacity style={[styles.button, saving && styles.buttonDisabled]} onPress={submitMortality} disabled={saving} accessibilityRole="button" accessibilityState={{ disabled: saving, busy: saving }}>
                <Text style={styles.buttonText}>{saving ? 'Enregistrement…' : 'Enregistrer la mortalité'}</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <View style={styles.tabs}>
                {(['distribution', 'achat'] as FeedMode[]).map(mode => (
                  <TouchableOpacity key={mode} style={[styles.tab, feedMode === mode && styles.tabActive]} onPress={() => setFeedMode(mode)}>
                    <Text style={[styles.tabText, feedMode === mode && styles.tabTextActive]}>
                      {mode === 'distribution' ? 'Distribution' : 'Achat'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              {feedMode === 'achat' && (
                <>
                  <Text style={styles.label}>Catégorie</Text>
                  <View style={styles.tabs}>
                    {(['demarrage', 'croissance', 'finition'] as Category[]).map(value => (
                      <TouchableOpacity key={value} style={[styles.tab, category === value && styles.tabActive]} onPress={() => setCategory(value)}>
                        <Text style={[styles.tabText, category === value && styles.tabTextActive]}>{value}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <Text style={styles.label}>Nombre de sacs</Text>
                  <TextInput style={styles.input} value={bags} onChangeText={setBags} keyboardType="number-pad" />
                  <Text style={styles.label}>Prix total (FCFA)</Text>
                  <TextInput style={styles.input} value={price} onChangeText={setPrice} keyboardType="number-pad" />
                  <Text style={styles.label}>Fournisseur</Text>
                  <TextInput style={styles.input} value={supplier} onChangeText={setSupplier} />
                </>
              )}
              <Text style={styles.label}>Quantité (kg) *</Text>
              <TextInput style={styles.input} value={quantity} onChangeText={setQuantity} keyboardType="number-pad" />
              <TouchableOpacity style={[styles.button, saving && styles.buttonDisabled]} onPress={submitFeed} disabled={saving} accessibilityRole="button" accessibilityState={{ disabled: saving, busy: saving }}>
                <Text style={styles.buttonText}>{saving ? 'Enregistrement…' : 'Enregistrer l’alimentation'}</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}
      {title !== 'Mortalités' && title !== 'Alimentation' && (
        <View style={styles.card}>
          <Text style={styles.muted}>Cette opération est désactivée dans cette version.</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xxl },
  state: { margin: spacing.lg, padding: spacing.xl, backgroundColor: colors.white, borderRadius: 14, alignItems: 'center' },
  card: { margin: spacing.lg, padding: spacing.lg, backgroundColor: colors.white, borderRadius: 14 },
  section: { color: colors.text, fontSize: 18, fontWeight: '700', marginBottom: spacing.md },
  label: { color: colors.secondary, marginBottom: spacing.xs, fontSize: 13, marginTop: spacing.sm },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: spacing.md, color: colors.text, marginBottom: spacing.sm },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  choice: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: spacing.md, marginBottom: spacing.sm },
  choiceActive: { borderColor: colors.primary, backgroundColor: colors.light },
  choiceText: { color: colors.text },
  choiceTextActive: { color: colors.primary, fontWeight: '700' },
  help: { color: colors.secondary, marginBottom: spacing.md },
  muted: { color: colors.secondary, lineHeight: 20 },
  button: { backgroundColor: colors.primary, borderRadius: 10, padding: spacing.lg, alignItems: 'center', marginTop: spacing.md },
  buttonDisabled: { opacity: 0.65 },
  buttonText: { color: colors.white, fontWeight: '700' },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm },
  tab: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  tabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { color: colors.text, textTransform: 'capitalize' },
  tabTextActive: { color: colors.white, fontWeight: '700' },
});
