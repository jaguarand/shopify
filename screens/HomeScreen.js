import React, { useMemo, useState } from 'react';
import { FlatList, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import ProductCard from '../components/ProductCard';
import { useShop } from '../context/ShopContext';
import { categories } from '../data/products';
import { formatCurrency } from '../utils/currency';

const offerPrizes = [
  { id: 'gift-10', label: '10% OFF', discount: 0.1 },
  { id: 'gift-15', label: '15% OFF', discount: 0.15 },
  { id: 'gift-20', label: '20% OFF', discount: 0.2 }
];

export default function HomeScreen({ navigation }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [pickedOffer, setPickedOffer] = useState(null);
  const { allProducts, offlineCatalogReady, offer, orders, setOffer } = useShop();

  const filteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      const matchesCategory = category === 'All' || product.category === category;
      const normalizedQuery = query.toLowerCase();
      const matchesQuery =
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.barcode?.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [allProducts, category, query]);

  function playOfferGame(index) {
    const prize = offerPrizes[(index + new Date().getDate()) % offerPrizes.length];
    setPickedOffer(index);
    setOffer(prize);
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Image source={require('../assets/shopify-logo.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.header}>Shopify</Text>
      </View>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Fresh deals today</Text>
        <Text style={styles.bannerText}>Scan product codes, save favorites, and checkout fast.</Text>
      </View>
      <View style={styles.gameCard}>
        <View style={styles.gameHeader}>
          <View>
            <Text style={styles.gameTitle}>Offer Game</Text>
            <Text style={styles.gameText}>Pick a box and win a checkout discount.</Text>
          </View>
          {offer ? <Text style={styles.rewardText}>{offer.label}</Text> : null}
        </View>
        <View style={styles.prizeRow}>
          {[0, 1, 2].map((item) => (
            <TouchableOpacity
              key={item}
              style={[styles.prizeBox, pickedOffer === item && styles.prizeBoxActive]}
              onPress={() => playOfferGame(item)}
            >
              <Text style={[styles.prizeText, pickedOffer === item && styles.prizeTextActive]}>
                {pickedOffer === item ? offer?.label : `Box ${item + 1}`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        style={styles.productList}
        contentContainerStyle={styles.productListContent}
        ListHeaderComponent={
          <>
            <View style={styles.orderHistory}>
              <View style={styles.orderHeader}>
                <Text style={styles.orderTitle}>Order History</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Orders')}>
                  <Text style={styles.orderLink}>View All</Text>
                </TouchableOpacity>
              </View>
              {orders.length === 0 ? (
                <Text style={styles.orderEmpty}>No orders yet. Checkout orders will appear here.</Text>
              ) : (
                orders.slice(0, 3).map((order) => (
                  <View key={order.id} style={styles.orderItem}>
                    <View>
                      <Text style={styles.orderId}>Order #{order.id.slice(-6)}</Text>
                      <Text style={styles.orderMeta}>{order.createdAt} | {order.status}</Text>
                    </View>
                    <Text style={styles.orderTotal}>{formatCurrency(order.total)}</Text>
                  </View>
                ))
              )}
            </View>

            <TextInput placeholder="Search products" value={query} onChangeText={setQuery} style={styles.search} />
            {offlineCatalogReady ? <Text style={styles.offlineText}>Offline catalog cache ready</Text> : null}
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={categories}
              keyExtractor={(item) => item}
              style={styles.categoryList}
              contentContainerStyle={styles.categoryListContent}
              renderItem={({ item }) => (
                <TouchableOpacity style={[styles.category, category === item && styles.categoryActive]} onPress={() => setCategory(item)}>
                  <Text style={[styles.categoryText, category === item && styles.categoryTextActive]}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </>
        }
        renderItem={({ item }) => (
          <ProductCard product={item} onPress={() => navigation.navigate('ProductDetails', { product: item })} />
        )}
      />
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16
  },
  logo: {
    width: 54,
    height: 54
  },
  header: {
    fontSize: 32,
    fontWeight: '800',
    color: '#111827'
  },
  banner: {
    backgroundColor: '#16352b',
    borderRadius: 8,
    padding: 18,
    marginBottom: 14
  },
  bannerTitle: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '800'
  },
  bannerText: {
    color: '#d7e5dd',
    marginTop: 6,
    lineHeight: 20
  },
  gameCard: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb'
  },
  gameHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    alignItems: 'center'
  },
  gameTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#111827'
  },
  gameText: {
    color: '#52606d',
    marginTop: 4
  },
  rewardText: {
    color: '#0b7a53',
    fontWeight: '900',
    fontSize: 18
  },
  prizeRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14
  },
  prizeBox: {
    flex: 1,
    minHeight: 54,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eef3f1',
    borderWidth: 1,
    borderColor: '#dfe6e3'
  },
  prizeBoxActive: {
    backgroundColor: '#111827',
    borderColor: '#111827'
  },
  prizeText: {
    color: '#16352b',
    fontWeight: '800'
  },
  prizeTextActive: {
    color: '#ffffff'
  },
  search: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dfe6e3',
    padding: 14,
    fontSize: 16
  },
  orderHistory: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb'
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10
  },
  orderTitle: {
    color: '#111827',
    fontSize: 19,
    fontWeight: '800'
  },
  orderLink: {
    color: '#0b7a53',
    fontWeight: '800'
  },
  orderEmpty: {
    color: '#52606d',
    lineHeight: 20
  },
  orderItem: {
    minHeight: 58,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#eef0f2',
    paddingTop: 10,
    marginTop: 10
  },
  orderId: {
    color: '#111827',
    fontWeight: '800'
  },
  orderMeta: {
    color: '#52606d',
    marginTop: 4
  },
  orderTotal: {
    color: '#0b7a53',
    fontWeight: '900'
  },
  offlineText: {
    color: '#0b7a53',
    fontWeight: '800',
    marginTop: 10
  },
  categoryList: {
    height: 64,
    flexGrow: 0,
    marginVertical: 14
  },
  categoryListContent: {
    alignItems: 'center',
    paddingRight: 6
  },
  category: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 0,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#dfe6e3',
    alignItems: 'center',
    justifyContent: 'center'
  },
  categoryActive: {
    backgroundColor: '#111827',
    borderColor: '#111827'
  },
  categoryText: {
    color: '#374151',
    fontWeight: '700'
  },
  categoryTextActive: {
    color: '#ffffff'
  },
  productList: {
    flex: 1
  },
  productListContent: {
    paddingBottom: 24
  }
});
