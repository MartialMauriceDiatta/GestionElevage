import { useEffect, useRef, useState } from 'react';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Platform } from 'react-native';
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

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function generateReference(): string {
  return `BANDE-${Date.now().toString(36).toUpperCase()}`;
}

export default function FlocksScreen() {
  const [flocks, setFlocks] = useState<Flock[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const [name, setName] = useState('');
  const [showOrderedDate, setShowOrderedDate] = useState(false);
  const [showReceivedDate, setShowReceivedDate] = useState(false);
  const [fields, setFields] = useState<FlockFields>({
    breed: '', supplier: '', orderedDate: new Date().toISOString().slice(0, 10),
    receivedDate: new Date().toISOString().slice(0, 10), orderedQuantity: '', receivedQuantity: '',
    deathsOnReceipt: '0', purchasePrice: '0', additionalCost: '0', building: '', observations: '',
  });

  async function load() {
    setLoading(true);
    setLoadingError(null);
    try {
      await initializeDatabase();
      setFlocks(await db.getAllAsync<Flock>('SELECT id, reference, name, initial_living, status FROM flocks ORDER BY id DESC'));
    } catch (error) {
      console.error('Chargement des bandes impossible', error);
      setLoadingError(error instanceof Error ? error.message : 'Impossible d’ouvrir les données locales.');
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load().catch(console.error); }, []);

  async function createFlock() {
    if (savingRef.current) return;
    const orderedQuantity = Number(fields.orderedQuantity);
    const receivedQuantity = Number(fields.receivedQuantity);
    const deathsOnReceipt = Number(fields.deathsOnReceipt);
    const purchasePrice = Number(fields.purchasePrice);
    const additionalCost = Number(fields.additionalCost);
    const initialLiving = receivedQuantity - deathsOnReceipt;

    if (!name.trim()) {
      Alert.alert('Nom requis', 'Renseignez le nom de la bande.');
      return;
    }
    if (!fields.orderedDate || !fields.receivedDate) {
      Alert.alert('Dates requises', 'Choisissez la date de commande et la date de réception.');
      return;
    }
    if (!Number.isInteger(orderedQuantity) || orderedQuantity < 1) {
      Alert.alert('Quantité commandée invalide', 'La quantité commandée doit être un nombre entier supérieur à zéro.');
      return;
    }
    if (!Number.isInteger(receivedQuantity) || receivedQuantity < 0) {
      Alert.alert('Quantité reçue invalide', 'La quantité reçue doit être un nombre entier positif ou nul.');
      return;
    }
    if (!Number.isInteger(deathsOnReceipt) || deathsOnReceipt < 0 || deathsOnReceipt > receivedQuantity) {
      Alert.alert('Morts à réception invalides', 'Les morts à réception doivent être compris entre zéro et la quantité reçue.');
      return;
    }
    if (!Number.isInteger(purchasePrice) || purchasePrice < 0 || !Number.isInteger(additionalCost) || additionalCost < 0) {
      Alert.alert('Montants invalides', 'Les prix et frais doivent être des montants positifs ou nuls.');
      return;
    }

    const normalizedReference = generateReference();
    savingRef.current = true;
    setSaving(true);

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
      savingRef.current = false;
      setSaving(false);
      return;
    }

    savingRef.current = false;
    setSaving(false);
    try {
      setName('');
      setFields(current => ({ ...current, breed: '', supplier: '', orderedQuantity: '', receivedQuantity: '',
        deathsOnReceipt: '0', purchasePrice: '0', additionalCost: '0', building: '', observations: '' }));
      await load();
    } catch (error) {
      console.error('Rechargement des bandes impossible', error);
      Alert.alert('Bande créée', 'La bande a été enregistrée, mais la liste locale doit être relancée.');
    }
  }

  return (
    <ScrollView style={styles.page} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      <AppHeader title="Bandes" subtitle="Créer et consulter les bandes" />
      <View style={styles.form}>
        <Text style={styles.section}>Nouvelle bande</Text>
        <Text style={styles.label}>Nom de la bande *</Text>
        <TextInput style={styles.input} placeholder="Nom de la bande" value={name} onChangeText={setName} accessibilityLabel="Nom de la bande" returnKeyType="next" />
        <Text style={styles.label}>Race</Text>
        <TextInput style={styles.input} placeholder="Race" value={fields.breed} onChangeText={v => setFields({ ...fields, breed: v })} />
        <Text style={styles.label}>Fournisseur</Text>
        <TextInput style={styles.input} placeholder="Fournisseur" value={fields.supplier} onChangeText={v => setFields({ ...fields, supplier: v })} />
        <Text style={styles.label}>Date de commande *</Text>
        <TouchableOpacity style={styles.input} onPress={() => setShowOrderedDate(true)} accessibilityRole="button" accessibilityLabel={`Date de commande, ${fields.orderedDate}`}>
          <Text style={styles.dateText}>{fields.orderedDate}</Text>
        </TouchableOpacity>
        {showOrderedDate && (
          <DateTimePicker
            value={new Date(`${fields.orderedDate}T12:00:00`)}
            mode="date"
            display={Platform.OS === 'android' ? 'calendar' : 'inline'}
            onChange={(_: DateTimePickerEvent, date?: Date) => {
              setShowOrderedDate(false);
              if (date) setFields(current => ({ ...current, orderedDate: toIsoDate(date) }));
            }}
          />
        )}
        <Text style={styles.label}>Date de réception *</Text>
        <TouchableOpacity style={styles.input} onPress={() => setShowReceivedDate(true)} accessibilityRole="button" accessibilityLabel={`Date de réception, ${fields.receivedDate}`}>
          <Text style={styles.dateText}>{fields.receivedDate}</Text>
        </TouchableOpacity>
        {showReceivedDate && (
          <DateTimePicker
            value={new Date(`${fields.receivedDate}T12:00:00`)}
            mode="date"
            display={Platform.OS === 'android' ? 'calendar' : 'inline'}
            onChange={(_: DateTimePickerEvent, date?: Date) => {
              setShowReceivedDate(false);
              if (date) setFields(current => ({ ...current, receivedDate: toIsoDate(date) }));
            }}
          />
        )}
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
        <TouchableOpacity style={[styles.button, saving && styles.buttonDisabled]} onPress={createFlock} disabled={saving} accessibilityRole="button" accessibilityState={{ disabled: saving, busy: saving }}>
          <Text style={styles.buttonText}>{saving ? 'Création en cours…' : 'Créer la bande'}</Text>
        </TouchableOpacity>
      </View>
      {loading && <View style={styles.state} accessibilityRole="progressbar"><ActivityIndicator color={colors.primary} /><Text style={styles.stateText}>Chargement des bandes…</Text></View>}
      {loadingError && !loading && (
        <View style={styles.state} accessibilityRole="alert">
          <Text style={styles.errorTitle}>Chargement impossible</Text>
          <Text style={styles.stateText}>{loadingError}</Text>
          <TouchableOpacity style={styles.retry} onPress={load} accessibilityRole="button"><Text style={styles.retryText}>Réessayer</Text></TouchableOpacity>
        </View>
      )}
      {!loading && !loadingError && flocks.map(flock => (
        <View key={flock.id} style={styles.card}>
          <View><Text style={styles.cardTitle}>{flock.name}</Text><Text style={styles.muted}>{flock.reference}</Text></View>
          <Text style={styles.count}>{flock.initial_living} sujets</Text>
        </View>
      ))}
      {!loading && !loadingError && flocks.length === 0 && <Text style={styles.empty}>Aucune bande enregistrée.</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xxl },
  form: { margin: spacing.lg, padding: spacing.lg, backgroundColor: colors.white, borderRadius: 14 },
  section: { color: colors.text, fontSize: 18, fontWeight: '700', marginBottom: spacing.md },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: spacing.md, marginBottom: spacing.md, color: colors.text },
  dateText: { color: colors.text, fontSize: 16 },
  label: { color: colors.secondary, marginBottom: spacing.xs, fontSize: 13 },
  observations: { minHeight: 90, textAlignVertical: 'top' },
  help: { color: colors.secondary, fontSize: 13, marginBottom: spacing.md },
  button: { backgroundColor: colors.primary, borderRadius: 10, padding: spacing.lg, alignItems: 'center' },
  buttonDisabled: { opacity: 0.65 },
  buttonText: { color: colors.white, fontWeight: '700' },
  state: { margin: spacing.lg, padding: spacing.xl, backgroundColor: colors.white, borderRadius: 14, alignItems: 'center' },
  stateText: { color: colors.secondary, textAlign: 'center', marginTop: spacing.sm },
  errorTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  retry: { marginTop: spacing.md, backgroundColor: colors.primary, borderRadius: 10, paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  retryText: { color: colors.white, fontWeight: '700' },
  card: { marginHorizontal: spacing.lg, marginBottom: spacing.md, padding: spacing.lg, backgroundColor: colors.white, borderRadius: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { color: colors.text, fontWeight: '700', fontSize: 16 },
  muted: { color: colors.secondary, marginTop: 3 },
  count: { color: colors.primary, fontWeight: '700' },
  empty: { color: colors.secondary, textAlign: 'center', marginTop: spacing.xl },
});
