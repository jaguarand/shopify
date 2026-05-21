import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useShop } from '../context/ShopContext';
import { selectionFeedback, successFeedback } from '../services/haptics';
import { formatCurrency } from '../utils/currency';

const paymentMethods = ['Cash', 'Credit Card', 'InstaPay'];

export default function CheckoutScreen({ navigation }) {
  const { cart, cartTotal, checkoutTotal, discountTotal, offer, placeOrder } = useShop();
  const [paymentMethod, setPaymentMethod] = useState('Cash');

  function confirmOrder() {
    const order = placeOrder(paymentMethod);
    if (!order) {
      Alert.alert('Empty cart', 'Add items before confirming an order.');
      return;
    }

    successFeedback();
    Alert.alert('Order confirmed', `Order #${order.id.slice(-6)} total is ${formatCurrency(order.total)} via ${order.paymentMethod}.`);
    navigation.navigate('Orders');
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Checkout</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Items</Text>
        <Text style={styles.value}>{cart.length}</Text>
        <Text style={styles.label}>Total</Text>
        <Text style={styles.value}>{formatCurrency(cartTotal)}</Text>
        {offer ? (
          <>
            <Text style={styles.label}>Offer</Text>
            <Text style={styles.discount}>-{offer.label} ({formatCurrency(discountTotal)})</Text>
          </>
        ) : null}
        <Text style={styles.label}>Pay</Text>
        <Text style={styles.total}>{formatCurrency(checkoutTotal)}</Text>
      </View>
      <TextInput placeholder="Shipping address" style={styles.input} />
      <TextInput placeholder="Phone number" keyboardType="phone-pad" style={styles.input} />
      <Text style={styles.sectionTitle}>Payment method</Text>
      <View style={styles.paymentGroup}>
        {paymentMethods.map((method) => {
          const isSelected = paymentMethod === method;
          return (
            <TouchableOpacity
              key={method}
              style={[styles.paymentOption, isSelected && styles.paymentOptionActive]}
              onPress={() => {
                selectionFeedback();
                setPaymentMethod(method);
              }}
            >
              <View style={[styles.radio, isSelected && styles.radioActive]}>
                {isSelected ? <View style={styles.radioDot} /> : null}
              </View>
              <Text style={[styles.paymentText, isSelected && styles.paymentTextActive]}>{method}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <TouchableOpacity style={styles.button} onPress={confirmOrder}>
        <Text style={styles.buttonText}>Confirm Order</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 18,
    backgroundColor: '#ffffff'
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 18
  },
  card: {
    backgroundColor: '#f3f6f5',
    borderRadius: 8,
    padding: 18,
    marginBottom: 16
  },
  label: {
    color: '#52606d',
    marginBottom: 4
  },
  value: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 14
  },
  total: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0b7a53'
  },
  input: {
    borderWidth: 1,
    borderColor: '#dfe6e3',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    marginBottom: 12
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 10
  },
  paymentGroup: {
    gap: 10,
    marginBottom: 16
  },
  paymentOption: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#dfe6e3',
    borderRadius: 8,
    paddingHorizontal: 14,
    backgroundColor: '#ffffff'
  },
  paymentOptionActive: {
    borderColor: '#0b7a53',
    backgroundColor: '#f3f8f5'
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#9ca3af',
    alignItems: 'center',
    justifyContent: 'center'
  },
  radioActive: {
    borderColor: '#0b7a53'
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#0b7a53'
  },
  paymentText: {
    color: '#374151',
    fontWeight: '800',
    fontSize: 16
  },
  paymentTextActive: {
    color: '#0b7a53'
  },
  button: {
    backgroundColor: '#111827',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center'
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 16
  }
});
