import { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, RefreshControl,
  ActivityIndicator, TextInput, Alert, Modal,
  TouchableOpacity, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { loadsApi } from '../../api/loads.api';
import { bidsApi } from '../../api/bids.api';
import { LoadCard } from '../../components/LoadCard';
import { Colors } from '../../constants/colors';
import type { Load } from '../../types';

export function BrowseLoadsScreen() {
  const [loads, setLoads]         = useState<Load[]>([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch]       = useState('');
  const [bidModalLoad, setBidModalLoad] = useState<Load | null>(null);
  const [bidPrice, setBidPrice]   = useState('');
  const [bidNote, setBidNote]     = useState('');
  const [bidPickupDate, setBidPickupDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchLoads = useCallback(async () => {
    try {
      const params: any = { status: 'OPEN,BIDDING' };
      if (search) { params.pickupCity = search; }
      const { data } = await loadsApi.getLoads(params);
      setLoads(data.data.loads ?? []);
    } catch {
      // silent
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search]);

  useEffect(() => { fetchLoads(); }, [fetchLoads]);
  const onRefresh = () => { setRefreshing(true); fetchLoads(); };

  const handleSubmitBid = async () => {
    if (!bidModalLoad || !bidPrice || !bidPickupDate) {
      Alert.alert('Missing Fields', 'Please enter your price and proposed pickup date.');
      return;
    }
    setSubmitting(true);
    try {
      await bidsApi.submitBid(bidModalLoad.id, {
        proposedPrice: parseFloat(bidPrice),
        proposedPickupDate: new Date(bidPickupDate).toISOString(),
        note: bidNote,
      });
      setBidModalLoad(null);
      setBidPrice(''); setBidNote(''); setBidPickupDate('');
      Alert.alert('Bid Submitted!', 'Your bid has been placed. The shipper will review it shortly.');
      await fetchLoads();
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? 'Failed to submit bid.';
      Alert.alert('Error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator color={Colors.brand[700]} size="large" /></View>;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.searchBox}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by city (e.g. Harare)"
          placeholderTextColor={Colors.gray[400]}
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={fetchLoads}
          returnKeyType="search"
        />
      </View>

      <FlatList
        data={loads}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <LoadCard load={item} onPress={() => setBidModalLoad(item)} />
        )}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.brand[700]} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No loads available</Text>
            <Text style={styles.emptySub}>Pull to refresh or try a different city.</Text>
          </View>
        }
      />

      {/* Bid modal */}
      <Modal visible={!!bidModalLoad} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Place a Bid</Text>
            {bidModalLoad && (
              <Text style={styles.modalRoute}>
                {bidModalLoad.pickupCity} → {bidModalLoad.deliveryCity} · {bidModalLoad.tonnage}t
              </Text>
            )}
            <Text style={styles.modalBudget}>
              Shipper budget: ${bidModalLoad?.budget.toLocaleString()}
            </Text>

            <ScrollView>
              {[
                { label: 'Your Price (USD) *', value: bidPrice, onChange: setBidPrice, placeholder: '1100', keyboard: 'numeric' as const },
                { label: 'Proposed Pickup Date *', value: bidPickupDate, onChange: setBidPickupDate, placeholder: 'YYYY-MM-DD' },
                { label: 'Note (optional)', value: bidNote, onChange: setBidNote, placeholder: 'e.g. Available immediately, will use flatbed', multi: true },
              ].map(({ label, value, onChange, placeholder, keyboard, multi }) => (
                <View key={label} style={styles.field}>
                  <Text style={styles.fieldLabel}>{label}</Text>
                  <TextInput
                    style={[styles.input, multi && styles.inputMulti]}
                    placeholder={placeholder}
                    placeholderTextColor={Colors.gray[400]}
                    value={value}
                    onChangeText={onChange}
                    keyboardType={keyboard}
                    multiline={multi}
                  />
                </View>
              ))}
            </ScrollView>

            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setBidModalLoad(null)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.submitBtn, submitting && styles.btnDisabled]}
                onPress={handleSubmitBid}
                disabled={submitting}
              >
                {submitting
                  ? <ActivityIndicator color={Colors.white} />
                  : <Text style={styles.submitBtnText}>Submit Bid</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: Colors.background },
  center:     { flex: 1, alignItems: 'center', justifyContent: 'center' },
  searchBox:  { padding: 12, backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.gray[100] },
  searchInput:{ backgroundColor: Colors.gray[100], borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: Colors.gray[900] },
  list:       { padding: 14, flexGrow: 1 },
  empty:      { flex: 1, alignItems: 'center', paddingTop: 80 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.gray[700] },
  emptySub:   { fontSize: 13, color: Colors.gray[500], marginTop: 4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard:  { backgroundColor: Colors.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, maxHeight: '80%' },
  modalTitle: { fontSize: 18, fontWeight: '800', color: Colors.gray[900], marginBottom: 6 },
  modalRoute: { fontSize: 15, fontWeight: '600', color: Colors.gray[700], marginBottom: 4 },
  modalBudget:{ fontSize: 13, color: Colors.gray[500], marginBottom: 16 },
  field:      { marginBottom: 14 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: Colors.gray[700], marginBottom: 6 },
  input:      { borderWidth: 1, borderColor: Colors.gray[200], borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: Colors.gray[900] },
  inputMulti: { height: 70, textAlignVertical: 'top' },
  modalBtns:  { flexDirection: 'row', gap: 10, marginTop: 6 },
  cancelBtn:  { flex: 1, borderWidth: 1, borderColor: Colors.gray[200], borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  cancelBtnText: { fontSize: 14, fontWeight: '600', color: Colors.gray[600] },
  submitBtn:  { flex: 2, backgroundColor: Colors.brand[700], borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  submitBtnText: { color: Colors.white, fontWeight: '700', fontSize: 14 },
  btnDisabled:{ opacity: 0.6 },
});
