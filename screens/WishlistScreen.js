import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import ProductCard from '../components/ProductCard';
import { useShop } from '../context/ShopContext';

export default function WishlistScreen({ navigation }) {
  const { wishlist } = useShop();

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Wishlist</Text>
      {wishlist.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No saved products</Text>
          <Text style={styles.emptyText}>Tap Save on a product to keep it here.</Text>
        </View>
      ) : (
        <FlatList
          data={wishlist}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ProductCard product={item} onPress={() => navigation.navigate('ProductDetails', { product: item })} />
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
  }
});
