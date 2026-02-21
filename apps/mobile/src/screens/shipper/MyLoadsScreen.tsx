import { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { loadsApi } from '../../api/loads.api';
import { LoadCard } from '../../components/LoadCard';
import { Colors } from '../../constants/colors';
import { ShipperLoadsStackParamList } from '../../navigation/ShipperTabs';
import type { Load } from '../../types';

type Props = NativeStackScreenProps<ShipperLoadsStackParamList, 'MyLoads'>;

export function MyLoadsScreen({ navigation }: Props) {
  const [loads, setLoads]       = useState<Load[]>([]);
  const [loading, setLoading]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLoads = useCallback(async () => {
    try {
      const { data } = await loadsApi.getMyLoads();
      setLoads(data.data.loads ?? []);
    } catch {
      // handle error
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchLoads(); }, [fetchLoads]);

  const onRefresh = () => { setRefreshing(true); fetchLoads(); };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.brand[700]} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <FlatList
        data={loads}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <LoadCard
            load={item}
            onPress={() => navigation.navigate('LoadDetail', { loadId: item.id })}
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.brand[700]} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No loads yet</Text>
            <Text style={styles.emptySub}>Post your first load to start receiving bids.</Text>
            <TouchableOpacity style={styles.postBtn} onPress={() => navigation.navigate('PostLoad')}>
              <Text style={styles.postBtnText}>Post a Load</Text>
            </TouchableOpacity>
          </View>
        }
        ListHeaderComponent={
          loads.length > 0 ? (
            <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('PostLoad')}>
              <Text style={styles.fabText}>+ Post New Load</Text>
            </TouchableOpacity>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list:   { padding: 16, flexGrow: 1 },
  fab: {
    backgroundColor: Colors.brand[700], borderRadius: 10,
    paddingVertical: 12, alignItems: 'center', marginBottom: 14,
  },
  fabText: { color: Colors.white, fontWeight: '700', fontSize: 14 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: Colors.gray[800], marginBottom: 6 },
  emptySub:   { fontSize: 13, color: Colors.gray[500], textAlign: 'center', marginBottom: 20 },
  postBtn: { backgroundColor: Colors.brand[700], borderRadius: 10, paddingHorizontal: 24, paddingVertical: 12 },
  postBtnText: { color: Colors.white, fontWeight: '700', fontSize: 14 },
});
