import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { loadsApi } from '../../api/loads.api';
import { StatusBadge } from '../../components/StatusBadge';
import { Colors } from '../../constants/colors';
import { ShipperLoadsStackParamList } from '../../navigation/ShipperTabs';
import type { Load } from '../../types';

type Props = NativeStackScreenProps<ShipperLoadsStackParamList, 'LoadDetail'>;

export function LoadDetailScreen({ route, navigation }: Props) {
  const { loadId } = route.params;
  const [load, setLoad]     = useState<Load | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchLoad(); }, []);

  const fetchLoad = async () => {
    try {
      const { data } = await loadsApi.getLoad(loadId);
      setLoad(data.data);
    } catch {
      Alert.alert('Error', 'Could not load details.');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptBid = (bidId: string, price: number) => {
    Alert.alert(
      'Accept Bid',
      `Accept bid of $${price.toLocaleString()}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: async () => {
            try {
              await loadsApi.acceptBid(loadId, bidId);
              await fetchLoad();
              Alert.alert('Success', 'Bid accepted! The transporter has been notified.');
            } catch {
              Alert.alert('Error', 'Failed to accept bid.');
            }
          },
        },
      ],
    );
  };

  if (loading) return <View style={styles.center}><ActivityIndicator color={Colors.brand[700]} size="large" /></View>;
  if (!load)   return null;

  const pendingBids = load.bids?.filter((b) => b.status === 'PENDING') ?? [];

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Route header */}
        <View style={styles.card}>
          <View style={styles.routeRow}>
            <Text style={styles.city}>{load.pickupCity}</Text>
            <Text style={styles.arrow}>→</Text>
            <Text style={styles.city}>{load.deliveryCity}</Text>
          </View>
          <StatusBadge status={load.status} />

          <View style={styles.details}>
            {[
              ['Cargo Type',  load.cargoType],
              ['Tonnage',     `${load.tonnage}t`],
              ['Budget',      `$${load.budget.toLocaleString()}`],
              ['Pickup Date', new Date(load.pickupDate).toDateString()],
              ['Deadline',    new Date(load.deliveryDeadline).toDateString()],
            ].map(([label, value]) => (
              <View key={label} style={styles.detailRow}>
                <Text style={styles.detailLabel}>{label}</Text>
                <Text style={styles.detailValue}>{value}</Text>
              </View>
            ))}
          </View>

          {load.description ? (
            <View style={styles.descBox}>
              <Text style={styles.descLabel}>Description</Text>
              <Text style={styles.descText}>{load.description}</Text>
            </View>
          ) : null}
        </View>

        {/* Bids */}
        {load.status === 'BIDDING' || load.status === 'OPEN' ? (
          <View>
            <Text style={styles.sectionTitle}>
              Bids ({pendingBids.length})
            </Text>
            {pendingBids.length === 0 ? (
              <Text style={styles.noBids}>No bids yet. Check back soon.</Text>
            ) : (
              pendingBids.map((bid) => (
                <View key={bid.id} style={styles.bidCard}>
                  <View style={styles.bidHeader}>
                    <Text style={styles.bidName}>
                      {bid.transporter.firstName} {bid.transporter.lastName}
                    </Text>
                    <Text style={styles.bidPrice}>${bid.proposedPrice.toLocaleString()}</Text>
                  </View>
                  {bid.transporter.transporterProfile ? (
                    <Text style={styles.bidMeta}>
                      {bid.transporter.transporterProfile.companyName} ·{' '}
                      ⭐ {bid.transporter.transporterProfile.rating.toFixed(1)} ·{' '}
                      {bid.transporter.transporterProfile.totalDeliveries} deliveries
                    </Text>
                  ) : null}
                  {bid.note ? <Text style={styles.bidNote}>{bid.note}</Text> : null}
                  <TouchableOpacity
                    style={styles.acceptBtn}
                    onPress={() => handleAcceptBid(bid.id, bid.proposedPrice)}
                  >
                    <Text style={styles.acceptBtnText}>Accept Bid</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:     { flex: 1, backgroundColor: Colors.background },
  center:   { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content:  { padding: 16 },
  card:     { backgroundColor: Colors.white, borderRadius: 14, padding: 18, marginBottom: 16, elevation: 2 },
  routeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  city:     { fontSize: 20, fontWeight: '800', color: Colors.gray[900] },
  arrow:    { fontSize: 18, color: Colors.gray[400] },
  details:  { marginTop: 14 },
  detailRow:{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: Colors.gray[100] },
  detailLabel: { fontSize: 13, color: Colors.gray[500] },
  detailValue: { fontSize: 13, fontWeight: '600', color: Colors.gray[800] },
  descBox:  { marginTop: 14, backgroundColor: Colors.gray[50], borderRadius: 8, padding: 12 },
  descLabel:{ fontSize: 12, fontWeight: '700', color: Colors.gray[600], marginBottom: 4 },
  descText: { fontSize: 13, color: Colors.gray[700], lineHeight: 18 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: Colors.gray[900], marginBottom: 10 },
  noBids:   { color: Colors.gray[500], fontSize: 13 },
  bidCard:  { backgroundColor: Colors.white, borderRadius: 12, padding: 14, marginBottom: 10, elevation: 2 },
  bidHeader:{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  bidName:  { fontSize: 14, fontWeight: '700', color: Colors.gray[900] },
  bidPrice: { fontSize: 16, fontWeight: '800', color: Colors.brand[700] },
  bidMeta:  { fontSize: 12, color: Colors.gray[500], marginBottom: 6 },
  bidNote:  { fontSize: 13, color: Colors.gray[600], fontStyle: 'italic', marginBottom: 10 },
  acceptBtn:{ backgroundColor: Colors.green[600], borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
  acceptBtnText: { color: Colors.white, fontWeight: '700', fontSize: 13 },
});
