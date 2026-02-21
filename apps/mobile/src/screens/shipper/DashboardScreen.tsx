import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../store/authStore';
import { loadsApi } from '../../api/loads.api';
import { authApi } from '../../api/auth.api';
import { Colors } from '../../constants/colors';

interface Stats {
  myLoads: number;
  activeBids: number;
  assigned: number;
  delivered: number;
}

export function ShipperDashboardScreen() {
  const { user, refreshToken, logout } = useAuthStore();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const { data } = await loadsApi.getStats();
      const s = data.data;
      setStats({
        myLoads:    (s.loadsByStatus?.OPEN ?? 0) + (s.loadsByStatus?.BIDDING ?? 0),
        activeBids: s.loadsByStatus?.BIDDING ?? 0,
        assigned:   s.loadsByStatus?.ASSIGNED ?? 0,
        delivered:  s.loadsByStatus?.DELIVERED ?? 0,
      });
    } catch {
      // silent fail — stats are non-critical
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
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

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good day,</Text>
            <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
            <Text style={styles.role}>Shipper Account</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <Text style={styles.sectionTitle}>Overview</Text>
        {loading ? (
          <ActivityIndicator color={Colors.brand[700]} style={{ marginVertical: 20 }} />
        ) : (
          <View style={styles.statsGrid}>
            {[
              { label: 'Active Loads',  value: stats?.myLoads ?? 0,    color: Colors.brand[700] },
              { label: 'Receiving Bids',value: stats?.activeBids ?? 0,  color: Colors.yellow[600] },
              { label: 'Assigned',      value: stats?.assigned ?? 0,    color: Colors.brand[800] },
              { label: 'Delivered',     value: stats?.delivered ?? 0,   color: Colors.green[600] },
            ].map(({ label, value, color }) => (
              <View key={label} style={styles.statCard}>
                <Text style={[styles.statValue, { color }]}>{value}</Text>
                <Text style={styles.statLabel}>{label}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Quick actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <View style={[styles.actionCard, { backgroundColor: Colors.brand[700] }]}>
            <Text style={styles.actionTitle}>Post a Load</Text>
            <Text style={styles.actionSub}>Go to Loads → Post Load</Text>
          </View>
          <View style={[styles.actionCard, { backgroundColor: Colors.brand[800] }]}>
            <Text style={styles.actionTitle}>View Loads</Text>
            <Text style={styles.actionSub}>Manage your shipments</Text>
          </View>
        </View>

        <View style={styles.tipBox}>
          <Text style={styles.tipTitle}>💡 Tip</Text>
          <Text style={styles.tipText}>
            Post your load with a realistic budget to attract more bids from verified transporters on the Harare–Bulawayo corridor.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: Colors.background },
  scroll:  { flex: 1 },
  content: { padding: 20 },
  header:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  greeting:{ fontSize: 13, color: Colors.gray[500] },
  name:    { fontSize: 20, fontWeight: '800', color: Colors.gray[900] },
  role:    { fontSize: 12, color: Colors.brand[700], fontWeight: '600', marginTop: 2 },
  logoutBtn: { backgroundColor: Colors.gray[100], paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  logoutText: { fontSize: 13, fontWeight: '600', color: Colors.gray[600] },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: Colors.gray[900], marginBottom: 12 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  statCard: {
    backgroundColor: Colors.white, borderRadius: 12, padding: 16,
    width: '47%', elevation: 2,
  },
  statValue: { fontSize: 28, fontWeight: '800' },
  statLabel: { fontSize: 12, color: Colors.gray[500], marginTop: 2 },
  actionsGrid: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  actionCard: { flex: 1, borderRadius: 12, padding: 16 },
  actionTitle: { color: Colors.white, fontSize: 14, fontWeight: '700' },
  actionSub:   { color: 'rgba(255,255,255,0.75)', fontSize: 11, marginTop: 4 },
  tipBox: { backgroundColor: Colors.brand[50], borderRadius: 12, padding: 14, borderWidth: 1, borderColor: Colors.brand[100] },
  tipTitle: { fontSize: 13, fontWeight: '700', color: Colors.brand[800], marginBottom: 4 },
  tipText:  { fontSize: 12, color: Colors.brand[700], lineHeight: 18 },
});
