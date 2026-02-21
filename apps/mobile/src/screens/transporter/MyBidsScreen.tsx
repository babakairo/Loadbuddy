import { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { bidsApi } from '../../api/bids.api';
import { StatusBadge } from '../../components/StatusBadge';
import { Colors } from '../../constants/colors';
import type { Bid } from '../../types';

export function MyBidsScreen() {
  const [bids, setBids]           = useState<Bid[]>([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchBids = useCallback(async () => {
    try {
      const { data } = await bidsApi.getMyBids();
      setBids(data.data.bids ?? []);
    } catch {
      // silent
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchBids(); }, [fetchBids]);
  const onRefresh = () => { setRefreshing(true); fetchBids(); };

  const handleWithdraw = (bidId: string) => {
    Alert.alert('Withdraw Bid', 'Are you sure you want to withdraw this bid?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Withdraw', style: 'destructive',
        onPress: async () => {
          try {
            await bidsApi.withdrawBid(bidId);
            await fetchBids();
          } catch {
            Alert.alert('Error', 'Could not withdraw bid.');
          }
        },
      },
    ]);
  };

  if (loading) return <View style={styles.center}><ActivityIndicator color={Colors.brand[700]} size="large" /></View>;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <FlatList
        data={bids}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.bidCard}>
            <View style={styles.bidHeader}>
              <Text style={styles.route}>
                {item.load?.pickupCity ?? '—'} → {item.load?.deliveryCity ?? '—'}
              </Text>
              <StatusBadge status={item.status} />
            </View>
            <View style={styles.bidDetails}>
              <Text style={styles.price}>${item.proposedPrice.toLocaleString()}</Text>
              <Text style={styles.meta}>{item.load?.tonnage}t · {item.load?.cargoType}</Text>
            </View>
            {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
            <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</Text>
            {item.status === 'PENDING' && (
              <TouchableOpacity style={styles.withdrawBtn} onPress={() => handleWithdraw(item.id)}>
                <Text style={styles.withdrawBtnText}>Withdraw</Text>
              </TouchableOpacity>
            )}
            {item.status === 'ACCEPTED' && (
              <View style={styles.acceptedBanner}>
                <Text style={styles.acceptedText}>✓ Bid Accepted — Contact shipper to confirm pickup</Text>
              </View>
            )}
          </View>
        )}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.brand[700]} />}
        ListHeaderComponent={<Text style={styles.pageTitle}>My Bids ({bids.length})</Text>}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No bids yet</Text>
            <Text style={styles.emptySub}>Browse loads and place your first bid.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: Colors.background },
  center:     { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list:       { padding: 14, flexGrow: 1 },
  pageTitle:  { fontSize: 17, fontWeight: '800', color: Colors.gray[900], marginBottom: 12 },
  bidCard:    { backgroundColor: Colors.white, borderRadius: 12, padding: 14, marginBottom: 10, elevation: 2 },
  bidHeader:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  route:      { fontSize: 15, fontWeight: '700', color: Colors.gray[900] },
  bidDetails: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  price:      { fontSize: 16, fontWeight: '800', color: Colors.brand[700] },
  meta:       { fontSize: 13, color: Colors.gray[500] },
  note:       { fontSize: 12, color: Colors.gray[600], fontStyle: 'italic', marginBottom: 6 },
  date:       { fontSize: 11, color: Colors.gray[400] },
  withdrawBtn: { marginTop: 10, borderWidth: 1, borderColor: Colors.red[600], borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  withdrawBtnText: { color: Colors.red[600], fontWeight: '600', fontSize: 13 },
  acceptedBanner: { marginTop: 10, backgroundColor: Colors.green[100], borderRadius: 8, padding: 10 },
  acceptedText: { color: Colors.green[700], fontSize: 12, fontWeight: '600' },
  empty:      { flex: 1, alignItems: 'center', paddingTop: 80 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.gray[700] },
  emptySub:   { fontSize: 13, color: Colors.gray[500], marginTop: 4 },
});
