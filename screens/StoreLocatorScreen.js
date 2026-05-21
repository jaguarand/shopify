import React from 'react';
import { Alert, Linking, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const storeAddress = '50 Admon Fermon, Smouha, Alexandria';
const encodedAddress = encodeURIComponent(storeAddress);

export default function StoreLocatorScreen({ navigation }) {
  async function openMaps() {
    const url =
      Platform.OS === 'ios'
        ? `http://maps.apple.com/?q=${encodedAddress}`
        : `geo:0,0?q=${encodedAddress}`;
    const fallbackUrl = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
    const supported = await Linking.canOpenURL(url);

    if (supported) {
      Linking.openURL(url);
      return;
    }

    Linking.openURL(fallbackUrl);
  }

  async function copyAddress() {
    Alert.alert('Store Address', storeAddress);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Store Locator</Text>

      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Shopify</Text>
        <Text style={styles.heroText}>Visit the shop in Smouha for skincare, makeup, fragrance, and beauty tools.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Address</Text>
        <Text style={styles.address}>{storeAddress}</Text>
        <Text style={styles.note}>Smouha, Alexandria, Egypt</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Opening Hours</Text>
        <Text style={styles.info}>Saturday to Thursday: 10:00 AM - 10:00 PM</Text>
        <Text style={styles.info}>Friday: 2:00 PM - 10:00 PM</Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={openMaps}>
        <Text style={styles.buttonText}>Open in Maps</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryButton} onPress={copyAddress}>
        <Text style={styles.secondaryText}>Show Address</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.ordersButton} onPress={() => navigation.navigate('Orders')}>
        <Text style={styles.ordersText}>View Orders</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    paddingTop: 54,
    backgroundColor: '#f7f9f8'
  },
  header: {
    fontSize: 30,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 18
  },
  hero: {
    backgroundColor: '#8a2f55',
    borderRadius: 8,
    padding: 18,
    marginBottom: 14
  },
  heroTitle: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '800'
  },
  heroText: {
    color: '#fde7ef',
    marginTop: 8,
    lineHeight: 21
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb'
  },
  label: {
    color: '#52606d',
    fontWeight: '800',
    marginBottom: 8
  },
  address: {
    color: '#111827',
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 27
  },
  note: {
    color: '#8a2f55',
    fontWeight: '700',
    marginTop: 8
  },
  info: {
    color: '#27313d',
    fontSize: 16,
    lineHeight: 24
  },
  button: {
    backgroundColor: '#111827',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 4
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 16
  },
  secondaryButton: {
    backgroundColor: '#f9e8ef',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 10
  },
  secondaryText: {
    color: '#8a2f55',
    fontWeight: '800',
    fontSize: 16
  },
  ordersButton: {
    backgroundColor: '#eef3f1',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 10
  },
  ordersText: {
    color: '#16352b',
    fontWeight: '800',
    fontSize: 16
  }
});
