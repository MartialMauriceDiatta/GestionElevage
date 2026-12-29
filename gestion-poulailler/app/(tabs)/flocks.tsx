import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { db, initializeDatabase } from '@/src/db/database';
import { AppHeader } from '@/src/ui/AppHeader';
import { colors, spacing } from '@/src/ui/theme';

type Flock = { id: number; reference: string; name: string; initial_living: number; status: string };

export default function FlocksScreen() {
  const [flocks, setFlocks] = useState<Flock[]>([]);
  const [reference, setReference] = useState('');
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');

  async function load() {
    await initializeDatabase();
    setFlocks(await db.getAllAsync<Flock>('SELECT id, reference, name, initial_living, status FROM flocks ORDER BY id DESC'));
  }
  useEffect(() => { load().catch(console.error); }, []);

  async function createFlock() {
    const initialLiving = Number(quantity);
    if (!reference.trim() || !name.trim() || !Number.isInteger(initialLiving) || initialLiving < 0) {
      Alert.alert('Informations requises', 'Vérifiez la référence, le nom et la quantité.');
      return;
    }
    try {
      await db.runAsync(
        'INSERT INTO flocks(reference,name,ordered_date,ordered_quantity,received_quantity,initial_living,status) VALUES(?,?,date("now"),?,?,?,?)',
        [reference.trim(), name.trim(), initialLiving, initialLiving, initialLiving, 'active']
      );
      setReference(''); setName(''); setQuantity('');
      await load();
    } catch {
      Alert.alert('Erreur', 'Cette référence est peut-être déjà utilisée.');
    }
  }

  return (
    <ScrollView style={styles.page}>
      <AppHeader title="Bandes" subtitle="Créer et consulter les bandes" />
      <View style={styles.form}>
        <Text style={styles.section}>Nouvelle bande</Text>
        <TextInput style={styles.input} placeholder="Référence unique" value={reference} onChangeText={setReference} />
        <TextInput style={styles.input} placeholder="Nom de la bande" value={name} onChangeText={setName} />
        <TextInput style={styles.input} placeholder="Effectif vivant initial" value={quantity} onChangeText={setQuantity} keyboardType="number-pad" />
        <TouchableOpacity style={styles.button} onPress={createFlock}><Text style={styles.buttonText}>Créer la bande</Text></TouchableOpacity>
      </View>
      {flocks.map(flock => (
        <View key={flock.id} style={styles.card}>
          <View><Text style={styles.cardTitle}>{flock.name}</Text><Text style={styles.muted}>{flock.reference}</Text></View>
          <Text style={styles.count}>{flock.initial_living} sujets</Text>
        </View>
      ))}
      {flocks.length === 0 && <Text style={styles.empty}>Aucune bande enregistrée.</Text>}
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
  card: { marginHorizontal: spacing.lg, marginBottom: spacing.md, padding: spacing.lg, backgroundColor: colors.white, borderRadius: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { color: colors.text, fontWeight: '700', fontSize: 16 },
  muted: { color: colors.secondary, marginTop: 3 },
  count: { color: colors.primary, fontWeight: '700' },
  empty: { color: colors.secondary, textAlign: 'center', marginTop: spacing.xl },
});
