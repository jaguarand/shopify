import React, { useEffect } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useShop } from '../context/ShopContext';
import { actionFeedback, selectionFeedback } from '../services/haptics';
import { formatCurrency } from '../utils/currency';

export default function ProductDetailsScreen({ route }) {
  const product = route.params.product;
  const { addToCart, markProductViewed, toggleWishlist, wishlist } = useShop();
  const wished = wishlist.some((item) => item.id === product.id);

  useEffect(() => {
    markProductViewed(product);
  }, [markProductViewed, product]);

  function handleAdd() {
    actionFeedback();
    addToCart(product);
    Alert.alert('Added to cart', `${product.name} is ready for checkout.`);
  }

  function handleWishlist() {
    selectionFeedback();
    toggleWishlist(product);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Image source={{ uri: product.image }} style={styles.image} />
      <View style={styles.row}>
        <Text style={styles.title}>{product.name}</Text>
        <Text style={styles.price}>{formatCurrency(product.price)}</Text>
      </View>
      <Text style={styles.meta}>{product.category}  |  {product.rating} stars  |  Code {product.barcode}</Text>
      <Text style={styles.description}>{product.description}</Text>
      <TouchableOpacity style={styles.button} onPress={handleAdd}>
        <Text style={styles.buttonText}>Add to Cart</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.secondary} onPress={handleWishlist}>
        <Text style={styles.secondaryText}>{wished ? 'Remove from Wishlist' : 'Add to Wishlist'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff'
  },
  content: {
    padding: 18
  },
  image: {
    width: '100%',
    height: 320,
    borderRadius: 8
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 20
  },
  title: {
    flex: 1,
    fontSize: 28,
    fontWeight: '800',
    color: '#111827'
  },
  price: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0b7a53'
  },
  meta: {
    marginTop: 10,
    color: '#64707d'
  },
  description: {
    marginTop: 18,
    fontSize: 16,
    color: '#39424e',
    lineHeight: 24
  },
  button: {
    backgroundColor: '#111827',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 26
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 16
  },
  secondary: {
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: '#eef3f1'
  },
  secondaryText: {
    color: '#16352b',
    fontWeight: '800'
  }
});
