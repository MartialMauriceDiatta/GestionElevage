import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Package } from 'lucide-react-native';
import { db, initializeDatabase } from '@/src/db/database';
import { AppHeader } from '@/src/ui/AppHeader';
import { colors, spacing } from '@/src/ui/theme';

export default function StocksScreen() {
  const [product, setProduct] = useState('');
  const [quantity, setQuantity] = useState('');
  const [saving, setSaving] = useState(false);
  const [movements, setMovements] = useState<Array<{ id: number; product_name: string; quantity: number; movement_type: string }>>([]);

  async function load() {
    try {
      await initializeDatabase();
      setMovements(await db.getAllAsync('SELECT id, product_name, quantity, movement_type FROM stock_movements ORDER BY id DESC'));
    } catch (error) {
      console.error('Chargement des stocks impossible', error);
      Alert.alert('Base de données indisponible', error instanceof Error ? error.message : 'Impossible d’ouvrir les stocks.');
    }
  }
  useEffect(() => { load().catch(console.error); }, []);

  async function addEntry() {
    const amount = Number(quantity);
    if (!product.trim()) {
      Alert.alert('Produit requis', 'Indiquez le nom du produit.');
      return;
    }
    if (!Number.isInteger(amount) || amount <= 0) {
      Alert.alert('Quantité invalide', 'Indiquez une quantité entière supérieure à zéro.');
      return;
    }
    setSaving(true);
    try {
      await initializeDatabase();
      await db.runAsync(
        "INSERT INTO stock_movements(product_name,category,movement_type,quantity,unit,occurred_on) VALUES(?,'aliment','entree',?,'kg',date('now'))",
        [product.trim(), amount]
      );
      setProduct('');
      setQuantity('');
      await load();
      Alert.alert('Stock ajouté', `${amount} unité(s) de ${product.trim()} ont été enregistrées.`);
    } catch (error) {
      console.error('Ajout au stock impossible', error);
      Alert.alert('Erreur d’enregistrement', error instanceof Error ? error.message : 'Impossible d’ajouter le mouvement.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView style={styles.page}>
      <AppHeader title="Stocks" subtitle="Aliments, médicaments et fournitures" />
      <View style={styles.form}>
        <Text style={styles.section}>Nouvelle entrée</Text>
        <Text style={styles.label}>Produit *</Text>
        <TextInput style={styles.input} placeholder="Exemple : aliment démarrage" value={product} onChangeText={setProduct} />
        <Text style={styles.label}>Quantité *</Text>
        <TextInput style={styles.input} placeholder="Exemple : 50" value={quantity} onChangeText={setQuantity} keyboardType="number-pad" />
        <TouchableOpacity style={[styles.button, saving && styles.buttonDisabled]} onPress={addEntry} disabled={saving}>
          <Text style={styles.buttonText}>{saving ? 'Ajout en cours…' : 'Ajouter au stock'}</Text>
        </TouchableOpacity>
      </View>
      {movements.map(item => (
        <View key={item.id} style={styles.row}>
          <View><Text style={styles.title}>{item.product_name}</Text><Text style={styles.text}>{item.movement_type}</Text></View>
          <Text style={styles.amount}>+{item.quantity}</Text>
        </View>
      ))}
      {movements.length === 0 && (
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
  title: { color: colors.text, fontSize: 18, fontWeight: '700', marginTop: spacing.lg },
  text: { color: colors.secondary, textAlign: 'center', lineHeight: 20, marginTop: spacing.sm },
});
