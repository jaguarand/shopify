import React from 'react';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useShop } from '../context/ShopContext';
import { actionFeedback, selectionFeedback } from '../services/haptics';
import { formatCurrency } from '../utils/currency';

export default function CartScreen({ navigation }) {
  const { cart, cartTotal, removeFromCart, updateQuantity } = useShop();

  function handleQuantity(productId, direction) {
    selectionFeedback();
    updateQuantity(productId, direction);
  }

  function handleRemove(productId) {
    actionFeedback();
    removeFromCart(productId);
  }

  function handleCheckout() {
    actionFeedback();
    navigation.navigate('Checkout');
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>My Cart</Text>
      {cart.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptyText}>Add products from Home or scan a product code.</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={cart}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Image source={{ uri: item.image }} style={styles.image} />
                <View style={styles.info}>
                  <Text style={styles.title}>{item.name}</Text>
                  <Text style={styles.price}>{formatCurrency(item.price)}</Text>
                  <View style={styles.qtyRow}>
                    <TouchableOpacity style={styles.qtyButton} onPress={() => handleQuantity(item.id, -1)}>
                      <Text style={styles.qtyText}>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.qty}>{item.quantity}</Text>
                    <TouchableOpacity style={styles.qtyButton} onPress={() => handleQuantity(item.id, 1)}>
                      <Text style={styles.qtyText}>+</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleRemove(item.id)}>
                      <Text style={styles.remove}>Remove</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
          />
          <View style={styles.summary}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.total}>{formatCurrency(cartTotal)}</Text>
          </View>
          <TouchableOpacity style={styles.checkout} onPress={handleCheckout}>
            <Text style={styles.checkoutText}>Checkout</Text>
          </TouchableOpacity>
        </>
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
    flexDirection: 'row',
    backgroundColor: '#f7f9f8',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12
  },
  image: {
    width: 88,
    height: 88,
    borderRadius: 6
  },
  info: {
    flex: 1,
    marginLeft: 12
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111827'
  },
  price: {
    color: '#0b7a53',
    fontWeight: '800',
    marginTop: 4
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10
  },
  qtyButton: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    backgroundColor: '#ffffff'
  },
  qtyText: {
    fontSize: 18,
    fontWeight: '800'
  },
  qty: {
    fontWeight: '800'
  },
  remove: {
    color: '#b42318',
    fontWeight: '700',
    marginLeft: 4
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 14
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '800'
  },
  total: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0b7a53'
  },
  checkout: {
    backgroundColor: '#111827',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 14
  },
  checkoutText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 16
  }
});
