import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useShop } from '../context/ShopContext';
import { actionFeedback, selectionFeedback } from '../services/haptics';
import { formatCurrency } from '../utils/currency';

export default function ProductCard({ product, onPress }) {
  const { addToCart, toggleWishlist, wishlist } = useShop();
  const wished = wishlist.some((item) => item.id === product.id);

  function handleAddToCart() {
    actionFeedback();
    addToCart(product);
  }

  function handleWishlist() {
    selectionFeedback();
    toggleWishlist(product);
  }

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.88}>
      <Image source={{ uri: product.image }} style={styles.image} />
      <View style={styles.body}>
        <View style={styles.row}>
          <Text style={styles.title} numberOfLines={1}>{product.name}</Text>
          <Text style={styles.price}>{formatCurrency(product.price)}</Text>
        </View>
        <Text style={styles.meta}>{product.category}  |  {product.rating} stars</Text>
        <View style={styles.actions}>
          <TouchableOpacity style={styles.primaryButton} onPress={handleAddToCart}>
            <Text style={styles.primaryText}>Add to Cart</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton} onPress={handleWishlist}>
            <Text style={styles.iconText}>{wished ? 'Saved' : 'Save'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    marginBottom: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e8ecef'
  },
  image: {
    width: '100%',
    height: 180
  },
  body: {
    padding: 14
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: '#182026'
  },
  price: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0b7a53'
  },
  meta: {
    marginTop: 6,
    color: '#64707d'
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12
  },
  primaryButton: {
    flex: 1,
    backgroundColor: '#111827',
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center'
  },
  primaryText: {
    color: '#ffffff',
    fontWeight: '700'
  },
  iconButton: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 6,
    backgroundColor: '#eef3f1'
  },
  iconText: {
    color: '#1f342d',
    fontWeight: '700'
  }
});
