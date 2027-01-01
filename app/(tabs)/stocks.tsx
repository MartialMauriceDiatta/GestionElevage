import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Package } from 'lucide-react-native';
import { db, initializeDatabase } from '@/src/db/database';
import { AppHeader } from '@/src/ui/AppHeader';
import { colors, spacing } from '@/src/ui/theme';

export default function StocksScreen() {
  const [product, setProduct] = useState('');
  const [quantity, setQuantity] = useState('');
  const [movements, setMovements] = useState<Array<{ id: number; product_name: string; quantity: number; movement_type: string }>>([]);

  async function load() {
    await initializeDatabase();
    setMovements(await db.getAllAsync('SELECT id, product_name, quantity, movement_type FROM stock_movements ORDER BY id DESC'));
  }
  useEffect(() => { load().catch(console.error); }, []);

  async function addEntry() {
    const amount = Number(quantity);
    if (!product.trim() || !Number.isInteger(amount) || amount <= 0) {
      Alert.alert('Informations requises', 'Indiquez le produit et une quantité positive.');
      return;
    }
    await db.runAsync(
      "INSERT INTO stock_movements(product_name,category,movement_type,quantity,unit,occurred_on) VALUES(?,'aliment','entree',?,'kg',date('now'))",
      [product.trim(), amount]
    );
    setProduct(''); setQuantity('');
    await load();
  }

  return (
    <ScrollView style={styles.page}>
      <AppHeader title="Stocks" subtitle="Aliments, médicaments et fournitures" />
      <View style={styles.form}>
        <Text style={styles.section}>Nouvelle entrée</Text>
        <TextInput style={styles.input} placeholder="Produit" value={product} onChangeText={setProduct} />
        <TextInput style={styles.input} placeholder="Quantité" value={quantity} onChangeText={setQuantity} keyboardType="number-pad" />
        <TouchableOpacity style={styles.button} onPress={addEntry}><Text style={styles.buttonText}>Ajouter au stock</Text></TouchableOpacity>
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
  button: { backgroundColor: colors.primary, borderRadius: 10, padding: spacing.lg, alignItems: 'center' },
  buttonText: { color: colors.white, fontWeight: '700' },
  row: { marginHorizontal: spacing.lg, marginBottom: spacing.sm, padding: spacing.lg, backgroundColor: colors.white, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between' },
  amount: { color: colors.primary, fontWeight: '800', fontSize: 18 },
  empty: { margin: spacing.lg, padding: spacing.xxl, backgroundColor: colors.white, borderRadius: 14, alignItems: 'center' },
  title: { color: colors.text, fontSize: 18, fontWeight: '700', marginTop: spacing.lg },
  text: { color: colors.secondary, textAlign: 'center', lineHeight: 20, marginTop: spacing.sm },
});
