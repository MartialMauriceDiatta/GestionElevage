import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Package } from 'lucide-react-native';
import { db, initializeDatabase } from '@/src/db/database';
import { AppHeader } from '@/src/ui/AppHeader';
import { colors, spacing } from '@/src/ui/theme';

export default function StocksScreen() {
  const [product, setProduct] = useState('');
  const [quantity, setQuantity] = useState('');
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [movements, setMovements] = useState<Array<{ id: number; product_name: string; quantity: number; movement_type: string }>>([]);

  async function load() {
    setLoading(true);
    setLoadingError(null);
    try {
      await initializeDatabase();
      setMovements(await db.getAllAsync('SELECT id, product_name, quantity, movement_type FROM stock_movements ORDER BY id DESC'));
    } catch (error) {
      console.error('Chargement des stocks impossible', error);
      setLoadingError(error instanceof Error ? error.message : 'Impossible d’ouvrir les stocks.');
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load().catch(console.error); }, []);

  async function addEntry() {
    if (savingRef.current) return;
    const amount = Number(quantity);
    if (!product.trim()) {
      Alert.alert('Produit requis', 'Indiquez le nom du produit.');
      return;
    }
    if (!Number.isInteger(amount) || amount <= 0) {
      Alert.alert('Quantité invalide', 'Indiquez une quantité entière supérieure à zéro.');
      return;
    }
    savingRef.current = true;
    setSaving(true);
    const savedProduct = product.trim();
    try {
      await initializeDatabase();
      await db.runAsync(
        "INSERT INTO stock_movements(product_name,category,movement_type,quantity,unit,occurred_on) VALUES(?,'aliment','entree',?,'kg',date('now'))",
        [savedProduct, amount]
      );
      setProduct('');
      setQuantity('');
      await load();
      Alert.alert('Stock ajouté', `${amount} unité(s) de ${savedProduct} ont été enregistrées.`);
    } catch (error) {
      console.error('Ajout au stock impossible', error);
      Alert.alert('Erreur d’enregistrement', error instanceof Error ? error.message : 'Impossible d’ajouter le mouvement.');
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <ScrollView style={styles.page} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      <AppHeader title="Stocks" subtitle="Aliments, médicaments et fournitures" />
      <View style={styles.form}>
        <Text style={styles.section}>Nouvelle entrée</Text>
        <Text style={styles.label}>Produit *</Text>
        <TextInput style={styles.input} placeholder="Exemple : aliment démarrage" value={product} onChangeText={setProduct} accessibilityLabel="Nom du produit" returnKeyType="next" />
        <Text style={styles.label}>Quantité *</Text>
        <TextInput style={styles.input} placeholder="Exemple : 50" value={quantity} onChangeText={setQuantity} keyboardType="number-pad" accessibilityLabel="Quantité" returnKeyType="done" onSubmitEditing={addEntry} />
        <TouchableOpacity style={[styles.button, saving && styles.buttonDisabled]} onPress={addEntry} disabled={saving} accessibilityRole="button" accessibilityState={{ disabled: saving, busy: saving }}>
          <Text style={styles.buttonText}>{saving ? 'Ajout en cours…' : 'Ajouter au stock'}</Text>
        </TouchableOpacity>
      </View>
      {loading && <View style={styles.empty} accessibilityRole="progressbar"><ActivityIndicator color={colors.primary} /><Text style={styles.text}>Chargement des mouvements…</Text></View>}
      {loadingError && !loading && (
        <View style={styles.empty} accessibilityRole="alert">
          <Text style={styles.title}>Chargement impossible</Text>
          <Text style={styles.text}>{loadingError}</Text>
          <TouchableOpacity style={styles.retry} onPress={load} accessibilityRole="button"><Text style={styles.buttonText}>Réessayer</Text></TouchableOpacity>
        </View>
      )}
      {!loading && !loadingError && movements.map(item => (
        <View key={item.id} style={styles.row}>
          <View><Text style={styles.title}>{item.product_name}</Text><Text style={styles.text}>{item.movement_type}</Text></View>
          <Text style={styles.amount}>+{item.quantity}</Text>
        </View>
      ))}
      {!loading && !loadingError && movements.length === 0 && (
      <View style={styles.empty}>
        <Package color={colors.primary} size={44} />
        <Text style={styles.title}>Aucun mouvement enregistré</Text>
        <Text style={styles.text}>Les entrées, sorties et ajustements apparaîtront ici après leur saisie.</Text>
      </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xxl },
  form: { margin: spacing.lg, padding: spacing.lg, backgroundColor: colors.white, borderRadius: 14 },
  section: { color: colors.text, fontSize: 18, fontWeight: '700', marginBottom: spacing.md },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: spacing.md, marginBottom: spacing.md, color: colors.text },
  label: { color: colors.secondary, marginBottom: spacing.xs, fontSize: 13 },
  button: { backgroundColor: colors.primary, borderRadius: 10, padding: spacing.lg, alignItems: 'center' },
  buttonDisabled: { opacity: 0.65 },
  buttonText: { color: colors.white, fontWeight: '700' },
  row: { marginHorizontal: spacing.lg, marginBottom: spacing.sm, padding: spacing.lg, backgroundColor: colors.white, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between' },
  amount: { color: colors.primary, fontWeight: '800', fontSize: 18 },
  empty: { margin: spacing.lg, padding: spacing.xxl, backgroundColor: colors.white, borderRadius: 14, alignItems: 'center' },
  retry: { marginTop: spacing.lg, backgroundColor: colors.primary, borderRadius: 10, paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  title: { color: colors.text, fontSize: 18, fontWeight: '700', marginTop: spacing.lg },
  text: { color: colors.secondary, textAlign: 'center', lineHeight: 20, marginTop: spacing.sm },
});
