import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../store/authStore';
import { bidsApi } from '../../api/bids.api';
import { authApi } from '../../api/auth.api';
import { Colors } from '../../constants/colors';
import { StatusBadge } from '../../components/StatusBadge';
import type { Bid } from '../../types';

export function TransporterDashboardScreen() {
  const { user, refreshToken, logout } = useAuthStore();
  const [recentBids, setRecentBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchBids(); }, []);

  const fetchBids = async () => {
    try {
      const { data } = await bidsApi.getMyBids({ limit: 5 });
      setRecentBids(data.data.bids ?? []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert('Sign Out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out', style: 'destructive',
        onPress: async () => {
          try { if (refreshToken) await authApi.logout(refreshToken); } catch {}
          await logout();
        },
      },
    ]);
  };

  const profile = user?.transporterProfile;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good day,</Text>
            <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
            <Text style={styles.role}>Transporter Account</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        {/* Profile card */}
        {profile ? (
          <View style={styles.profileCard}>
            <View style={styles.profileRow}>
              <View>
                <Text style={styles.companyName}>{profile.companyName ?? 'Your Company'}</Text>
                <Text style={styles.vehicleInfo}>{profile.vehicleType} · {profile.vehicleCapacity}t capacity</Text>
              </View>
              {profile.isVerified ? (
                <View style={styles.verifiedBadge}><Text style={styles.verifiedText}>✓ Verified</Text></View>
              ) : (
                <View style={styles.pendingBadge}><Text style={styles.pendingText}>Pending</Text></View>
              )}
            </View>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statNum}>{profile.rating.toFixed(1)}</Text>
                <Text style={styles.statLbl}>Rating</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNum}>{profile.ratingCount}</Text>
                <Text style={styles.statLbl}>Reviews</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNum}>{profile.totalDeliveries}</Text>
                <Text style={styles.statLbl}>Deliveries</Text>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.noProfileCard}>
            <Text style={styles.noProfileTitle}>Complete your profile</Text>
            <Text style={styles.noProfileSub}>Add your vehicle details to start receiving bids</Text>
          </View>
        )}

        {/* Recent bids */}
        <Text style={styles.sectionTitle}>Recent Bids</Text>
        {loading ? (
          <ActivityIndicator color={Colors.brand[700]} />
        ) : recentBids.length === 0 ? (
          <Text style={styles.emptyText}>No bids yet. Browse loads to place your first bid.</Text>
        ) : (
          recentBids.map((bid) => (
            <View key={bid.id} style={styles.bidCard}>
              <View style={styles.bidRow}>
                <Text style={styles.bidRoute}>
                  {bid.load?.pickupCity} → {bid.load?.deliveryCity}
                </Text>
                <StatusBadge status={bid.status} />
              </View>
              <View style={styles.bidMeta}>
                <Text style={styles.bidPrice}>${bid.proposedPrice.toLocaleString()}</Text>
                <Text style={styles.bidDate}>{new Date(bid.createdAt).toLocaleDateString()}</Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: Colors.background },
  content:     { padding: 20 },
  header:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  greeting:    { fontSize: 13, color: Colors.gray[500] },
  name:        { fontSize: 20, fontWeight: '800', color: Colors.gray[900] },
  role:        { fontSize: 12, color: Colors.green[600], fontWeight: '600', marginTop: 2 },
  logoutBtn:   { backgroundColor: Colors.gray[100], paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  logoutText:  { fontSize: 13, fontWeight: '600', color: Colors.gray[600] },
  profileCard: { backgroundColor: Colors.brand[700], borderRadius: 14, padding: 18, marginBottom: 20 },
  profileRow:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  companyName: { fontSize: 16, fontWeight: '800', color: Colors.white },
  vehicleInfo: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  verifiedBadge: { backgroundColor: Colors.green[100], paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  verifiedText:  { fontSize: 11, color: Colors.green[700], fontWeight: '700' },
  pendingBadge:  { backgroundColor: Colors.yellow[100], paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  pendingText:   { fontSize: 11, color: Colors.yellow[700], fontWeight: '700' },
  statsRow:   { flexDirection: 'row', justifyContent: 'space-around' },
  statItem:   { alignItems: 'center' },
  statNum:    { fontSize: 22, fontWeight: '800', color: Colors.white },
  statLbl:    { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  noProfileCard: { backgroundColor: Colors.yellow[100], borderRadius: 12, padding: 16, marginBottom: 20 },
  noProfileTitle: { fontSize: 14, fontWeight: '700', color: Colors.yellow[700] },
  noProfileSub:   { fontSize: 12, color: Colors.yellow[600], marginTop: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: Colors.gray[900], marginBottom: 10 },
  emptyText:    { fontSize: 13, color: Colors.gray[500] },
  bidCard:  { backgroundColor: Colors.white, borderRadius: 12, padding: 14, marginBottom: 10, elevation: 2 },
  bidRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  bidRoute: { fontSize: 14, fontWeight: '700', color: Colors.gray[900] },
  bidMeta:  { flexDirection: 'row', justifyContent: 'space-between' },
  bidPrice: { fontSize: 15, fontWeight: '700', color: Colors.brand[700] },
  bidDate:  { fontSize: 12, color: Colors.gray[400] },
});
