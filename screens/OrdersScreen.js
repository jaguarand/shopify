import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useShop } from '../context/ShopContext';
import { formatCurrency } from '../utils/currency';

export default function OrdersScreen() {
  const { orders } = useShop();

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Orders</Text>
      {orders.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.emptyText}>Confirmed checkout orders will appear here.</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.orderId}>Order #{item.id.slice(-6)}</Text>
                <Text style={styles.status}>{item.status}</Text>
              </View>
              <Text style={styles.date}>{item.createdAt}</Text>
              <Text style={styles.total}>{formatCurrency(item.total)}</Text>
              {item.paymentMethod ? <Text style={styles.payment}>Paid with {item.paymentMethod}</Text> : null}
              <Text style={styles.items}>{item.items.length} item groups</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    paddingTop: 54,
    backgroundColor: '#ffffff'
  },
  header: {
    fontSize: 30,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 18
  },
  empty: {
    backgroundColor: '#f3f6f5',
    borderRadius: 8,
    padding: 20
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827'
  },
  emptyText: {
    color: '#52606d',
    marginTop: 8
  },
  card: {
    backgroundColor: '#f7f9f8',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12
  },
  orderId: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827'
  },
  status: {
    color: '#0b7a53',
    fontWeight: '800'
  },
  date: {
    marginTop: 8,
    color: '#52606d'
  },
  total: {
    marginTop: 12,
    fontSize: 22,
    fontWeight: '900',
    color: '#0b7a53'
  },
  items: {
    marginTop: 4,
    color: '#52606d'
  },
  payment: {
    marginTop: 4,
    color: '#111827',
    fontWeight: '700'
  }
});
