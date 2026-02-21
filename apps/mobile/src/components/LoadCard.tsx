import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';
import { StatusBadge } from './StatusBadge';
import type { Load } from '../types';

interface Props {
  load: Load;
  onPress: () => void;
}

export function LoadCard({ load, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.row}>
        <View style={styles.routeBox}>
          <Text style={styles.route}>{load.pickupCity}</Text>
          <Text style={styles.arrow}>→</Text>
          <Text style={styles.route}>{load.deliveryCity}</Text>
        </View>
        <StatusBadge status={load.status} />
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.meta}>{load.tonnage}t · {load.cargoType}</Text>
        <Text style={styles.budget}>${load.budget.toLocaleString()}</Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          {load._count.bids} bid{load._count.bids !== 1 ? 's' : ''}
        </Text>
        <Text style={styles.footerText}>
          Pickup: {new Date(load.pickupDate).toLocaleDateString()}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white, borderRadius: 12, padding: 16,
    marginBottom: 10, elevation: 2,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07, shadowRadius: 3,
  },
  row:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  routeBox: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  route:    { fontSize: 15, fontWeight: '700', color: Colors.gray[900] },
  arrow:    { fontSize: 14, color: Colors.gray[400] },
  metaRow:  { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  meta:     { fontSize: 13, color: Colors.gray[500] },
  budget:   { fontSize: 15, fontWeight: '700', color: Colors.brand[700] },
  footer:   { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: Colors.gray[100], paddingTop: 8 },
  footerText: { fontSize: 12, color: Colors.gray[400] },
});
