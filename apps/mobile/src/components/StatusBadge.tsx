import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';
import type { LoadStatus, BidStatus } from '../types';

type Status = LoadStatus | BidStatus;

const CONFIG: Record<Status, { label: string; bg: string; text: string }> = {
  OPEN:        { label: 'Open',        bg: Colors.brand[100],  text: Colors.brand[700] },
  BIDDING:     { label: 'Bidding',     bg: Colors.yellow[100], text: Colors.yellow[700] },
  ASSIGNED:    { label: 'Assigned',    bg: Colors.brand[100],  text: Colors.brand[800] },
  IN_TRANSIT:  { label: 'In Transit',  bg: Colors.yellow[100], text: Colors.yellow[700] },
  DELIVERED:   { label: 'Delivered',   bg: Colors.green[100],  text: Colors.green[700] },
  CANCELLED:   { label: 'Cancelled',   bg: '#f3f4f6',          text: Colors.gray[600]  },
  PENDING:     { label: 'Pending',     bg: Colors.yellow[100], text: Colors.yellow[700] },
  ACCEPTED:    { label: 'Accepted',    bg: Colors.green[100],  text: Colors.green[700] },
  REJECTED:    { label: 'Rejected',    bg: Colors.red[100],    text: Colors.red[700]   },
  WITHDRAWN:   { label: 'Withdrawn',   bg: '#f3f4f6',          text: Colors.gray[600]  },
};

export function StatusBadge({ status }: { status: Status }) {
  const c = CONFIG[status] ?? { label: status, bg: Colors.gray[100], text: Colors.gray[600] };
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <Text style={[styles.text, { color: c.text }]}>{c.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, alignSelf: 'flex-start' },
  text:  { fontSize: 11, fontWeight: '700' },
});
