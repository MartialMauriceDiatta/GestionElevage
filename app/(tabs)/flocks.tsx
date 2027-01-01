import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { db, initializeDatabase } from '@/src/db/database';
import { AppHeader } from '@/src/ui/AppHeader';
import { colors, spacing } from '@/src/ui/theme';

type Flock = { id: number; reference: string; name: string; initial_living: number; status: string };
type FlockFields = {
  breed: string;
  supplier: string;
  orderedDate: string;
  receivedDate: string;
  orderedQuantity: string;
  receivedQuantity: string;
  deathsOnReceipt: string;
  purchasePrice: string;
  additionalCost: string;
  building: string;
  observations: string;
};

export default function FlocksScreen() {
  const [flocks, setFlocks] = useState<Flock[]>([]);
  const [reference, setReference] = useState('');
  const [name, setName] = useState('');
  const [fields, setFields] = useState<FlockFields>({
    breed: '', supplier: '', orderedDate: new Date().toISOString().slice(0, 10),
    receivedDate: new Date().toISOString().slice(0, 10), orderedQuantity: '', receivedQuantity: '',
    deathsOnReceipt: '0', purchasePrice: '0', additionalCost: '0', building: '', observations: '',
  });

  async function load() {
    await initializeDatabase();
    setFlocks(await db.getAllAsync<Flock>('SELECT id, reference, name, initial_living, status FROM flocks ORDER BY id DESC'));
  }
  useEffect(() => { load().catch(console.error); }, []);

  async function createFlock() {
    const normalizedReference = reference.trim();
    const initialLiving = Number(fields.receivedQuantity) - Number(fields.deathsOnReceipt);
    if (!normalizedReference || !name.trim() || !fields.orderedDate || !fields.receivedDate
      || !Number.isInteger(Number(fields.orderedQuantity)) || Number(fields.orderedQuantity) < 1
      || !Number.isInteger(Number(fields.receivedQuantity)) || Number(fields.receivedQuantity) < 0
      || initialLiving < 0) {
      Alert.alert('Informations requises', 'Complétez les dates, les quantités et vérifiez que les morts à réception ne dépassent pas les poussins reçus.');
      return;
    }

    const existing = await db.getFirstAsync<{ id: number }>(
      'SELECT id FROM flocks WHERE reference = ? LIMIT 1',
      [normalizedReference]
    );
    if (existing) {
      Alert.alert('Référence déjà utilisée', `La référence ${normalizedReference} existe déjà. Choisissez une autre référence.`);
      return;
    }

    try {
      await db.runAsync(
        `INSERT INTO flocks(reference,name,breed,supplier,ordered_date,received_date,ordered_quantity,
          received_quantity,deaths_on_receipt,initial_living,purchase_price_xof,additional_cost_xof,
          building,observations,status)
         VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [normalizedReference, name.trim(), fields.breed.trim(), fields.supplier.trim(), fields.orderedDate,
          fields.receivedDate, Number(fields.orderedQuantity), Number(fields.receivedQuantity),
          Number(fields.deathsOnReceipt), initialLiving, Number(fields.purchasePrice),
          Number(fields.additionalCost), fields.building.trim(), fields.observations.trim(), 'active']
      );
    } catch (error) {
      console.error('Création de bande impossible', error);
      Alert.alert('Erreur de création', error instanceof Error ? error.message : 'Impossible d’enregistrer la bande.');
      return;
    }

    try {
      setReference(''); setName('');
      setFields(current => ({ ...current, breed: '', supplier: '', orderedQuantity: '', receivedQuantity: '',
        deathsOnReceipt: '0', purchasePrice: '0', additionalCost: '0', building: '', observations: '' }));
      await load();
    } catch (error) {
      console.error('Rechargement des bandes impossible', error);
      Alert.alert('Bande créée', 'La bande a été enregistrée, mais la liste locale doit être relancée.');
    }
  }

  return (
    <ScrollView style={styles.page}>
      <AppHeader title="Bandes" subtitle="Créer et consulter les bandes" />
      <View style={styles.form}>
        <Text style={styles.section}>Nouvelle bande</Text>
        <Text style={styles.label}>Référence unique *</Text>
        <TextInput style={styles.input} placeholder="Référence unique" value={reference} onChangeText={setReference} />
        <Text style={styles.label}>Nom de la bande *</Text>
        <TextInput style={styles.input} placeholder="Nom de la bande" value={name} onChangeText={setName} />
        <Text style={styles.label}>Race</Text>
        <TextInput style={styles.input} placeholder="Race" value={fields.breed} onChangeText={v => setFields({ ...fields, breed: v })} />
        <Text style={styles.label}>Fournisseur</Text>
        <TextInput style={styles.input} placeholder="Fournisseur" value={fields.supplier} onChangeText={v => setFields({ ...fields, supplier: v })} />
        <Text style={styles.label}>Date de commande (AAAA-MM-JJ)</Text>
        <TextInput style={styles.input} value={fields.orderedDate} onChangeText={v => setFields({ ...fields, orderedDate: v })} />
        <Text style={styles.label}>Date de réception (AAAA-MM-JJ) *</Text>
        <TextInput style={styles.input} value={fields.receivedDate} onChangeText={v => setFields({ ...fields, receivedDate: v })} />
        <Text style={styles.label}>Quantité commandée *</Text>
        <TextInput style={styles.input} placeholder="Quantité commandée" value={fields.orderedQuantity} onChangeText={v => setFields({ ...fields, orderedQuantity: v })} keyboardType="number-pad" />
        <Text style={styles.label}>Quantité reçue *</Text>
        <TextInput style={styles.input} placeholder="Quantité reçue" value={fields.receivedQuantity} onChangeText={v => setFields({ ...fields, receivedQuantity: v })} keyboardType="number-pad" />
        <Text style={styles.label}>Morts à réception</Text>
        <TextInput style={styles.input} placeholder="Morts à réception" value={fields.deathsOnReceipt} onChangeText={v => setFields({ ...fields, deathsOnReceipt: v })} keyboardType="number-pad" />
        <Text style={styles.label}>Prix d’achat (FCFA)</Text>
        <TextInput style={styles.input} placeholder="Prix d'achat (FCFA)" value={fields.purchasePrice} onChangeText={v => setFields({ ...fields, purchasePrice: v })} keyboardType="number-pad" />
        <Text style={styles.label}>Frais supplémentaires (FCFA)</Text>
        <TextInput style={styles.input} placeholder="Frais supplémentaires (FCFA)" value={fields.additionalCost} onChangeText={v => setFields({ ...fields, additionalCost: v })} keyboardType="number-pad" />
        <Text style={styles.label}>Bâtiment</Text>
        <TextInput style={styles.input} placeholder="Bâtiment" value={fields.building} onChangeText={v => setFields({ ...fields, building: v })} />
        <Text style={styles.label}>Observations</Text>
        <TextInput style={[styles.input, styles.observations]} placeholder="Observations" value={fields.observations} onChangeText={v => setFields({ ...fields, observations: v })} multiline />
        <Text style={styles.help}>Effectif vivant initial = quantité reçue - morts à réception.</Text>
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
  label: { color: colors.secondary, marginBottom: spacing.xs, fontSize: 13 },
  observations: { minHeight: 90, textAlignVertical: 'top' },
  help: { color: colors.secondary, fontSize: 13, marginBottom: spacing.md },
  button: { backgroundColor: colors.primary, borderRadius: 10, padding: spacing.lg, alignItems: 'center' },
  buttonText: { color: colors.white, fontWeight: '700' },
  card: { marginHorizontal: spacing.lg, marginBottom: spacing.md, padding: spacing.lg, backgroundColor: colors.white, borderRadius: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { color: colors.text, fontWeight: '700', fontSize: 16 },
  muted: { color: colors.secondary, marginTop: 3 },
  count: { color: colors.primary, fontWeight: '700' },
  empty: { color: colors.secondary, textAlign: 'center', marginTop: spacing.xl },
});
