import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { loadsApi } from '../../api/loads.api';
import { Colors } from '../../constants/colors';
import { ShipperLoadsStackParamList } from '../../navigation/ShipperTabs';

type Props = NativeStackScreenProps<ShipperLoadsStackParamList, 'PostLoad'>;

const ZIM_CITIES = ['Harare', 'Bulawayo', 'Mutare', 'Gweru', 'Kwekwe', 'Kadoma', 'Masvingo', 'Chinhoyi', 'Bindura', 'Victoria Falls', 'Beitbridge'];

export function PostLoadScreen({ navigation }: Props) {
  const [pickupCity, setPickupCity]           = useState('Harare');
  const [deliveryCity, setDeliveryCity]       = useState('Bulawayo');
  const [tonnage, setTonnage]                 = useState('');
  const [cargoType, setCargoType]             = useState('');
  const [description, setDescription]         = useState('');
  const [budget, setBudget]                   = useState('');
  const [pickupDate, setPickupDate]           = useState('');
  const [deliveryDeadline, setDeliveryDeadline] = useState('');
  const [contactPhone, setContactPhone]       = useState('');
  const [loading, setLoading]                 = useState(false);

  const handlePost = async () => {
    if (!tonnage || !cargoType || !description || !budget || !pickupDate || !deliveryDeadline) {
      Alert.alert('Missing Fields', 'Please fill in all required fields.');
      return;
    }
    setLoading(true);
    try {
      await loadsApi.createLoad({
        pickupCity, deliveryCity,
        tonnage: parseFloat(tonnage),
        cargoType, description,
        budget: parseFloat(budget),
        pickupDate: new Date(pickupDate).toISOString(),
        deliveryDeadline: new Date(deliveryDeadline).toISOString(),
        contactPhone,
      });
      Alert.alert('Load Posted!', 'Your load is now live and accepting bids.', [
        { text: 'OK', onPress: () => navigation.navigate('MyLoads') },
      ]);
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? 'Failed to post load. Please try again.';
      Alert.alert('Error', Array.isArray(msg) ? msg.join('\n') : msg);
    } finally {
      setLoading(false);
    }
  };

  const CityPicker = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.cityRow}>
          {ZIM_CITIES.map((city) => (
            <TouchableOpacity
              key={city}
              style={[styles.cityChip, value === city && styles.cityChipActive]}
              onPress={() => onChange(city)}
            >
              <Text style={[styles.cityText, value === city && styles.cityTextActive]}>{city}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <CityPicker label="Pickup City *"   value={pickupCity}   onChange={setPickupCity} />
          <CityPicker label="Delivery City *" value={deliveryCity} onChange={setDeliveryCity} />

          {[
            { label: 'Cargo Type *',      value: cargoType,        onChange: setCargoType,        placeholder: 'e.g. Maize, Construction Materials' },
            { label: 'Tonnage (t) *',     value: tonnage,          onChange: setTonnage,          placeholder: '10', keyboard: 'numeric' as const },
            { label: 'Budget (USD) *',    value: budget,           onChange: setBudget,           placeholder: '1200', keyboard: 'numeric' as const },
            { label: 'Description *',     value: description,      onChange: setDescription,      placeholder: 'Describe the cargo and handling requirements', multi: true },
            { label: 'Pickup Date *',     value: pickupDate,       onChange: setPickupDate,       placeholder: 'YYYY-MM-DD' },
            { label: 'Delivery Deadline *', value: deliveryDeadline, onChange: setDeliveryDeadline, placeholder: 'YYYY-MM-DD' },
            { label: 'Contact Phone',     value: contactPhone,     onChange: setContactPhone,     placeholder: '+263771...' },
          ].map(({ label, value, onChange, placeholder, keyboard, multi }) => (
            <View key={label} style={styles.field}>
              <Text style={styles.label}>{label}</Text>
              <TextInput
                style={[styles.input, multi && styles.inputMulti]}
                placeholder={placeholder}
                placeholderTextColor={Colors.gray[400]}
                value={value}
                onChangeText={onChange}
                keyboardType={keyboard}
                multiline={multi}
                numberOfLines={multi ? 3 : 1}
              />
            </View>
          ))}

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handlePost}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color={Colors.white} />
              : <Text style={styles.buttonText}>Post Load</Text>
            }
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: Colors.background },
  flex:    { flex: 1 },
  content: { padding: 16 },
  field:   { marginBottom: 16 },
  label:   { fontSize: 13, fontWeight: '600', color: Colors.gray[700], marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: Colors.gray[200], borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: Colors.gray[900], backgroundColor: Colors.white,
  },
  inputMulti: { height: 80, textAlignVertical: 'top' },
  cityRow: { flexDirection: 'row', gap: 8 },
  cityChip: {
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20,
    borderWidth: 1, borderColor: Colors.gray[200], backgroundColor: Colors.white,
  },
  cityChipActive: { backgroundColor: Colors.brand[700], borderColor: Colors.brand[700] },
  cityText:       { fontSize: 13, color: Colors.gray[700] },
  cityTextActive: { color: Colors.white, fontWeight: '600' },
  button: { backgroundColor: Colors.brand[700], borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: Colors.white, fontSize: 15, fontWeight: '700' },
});
