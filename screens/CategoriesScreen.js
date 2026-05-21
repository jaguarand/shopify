import React, { useState } from 'react';
import { FlatList, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ProductCard from '../components/ProductCard';
import { useShop } from '../context/ShopContext';
import { categories } from '../data/products';

const categoryImages = {
  Skincare: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=900',
  Makeup: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=900',
  'Hair Care': 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=900',
  Fragrance: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=900',
  Tools: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=900'
};

export default function CategoriesScreen({ navigation }) {
  const { allProducts } = useShop();
  const visibleCategories = categories.filter((item) => item !== 'All');
  const [selectedCategory, setSelectedCategory] = useState(visibleCategories[0]);
  const categoryProducts = allProducts.filter((product) => product.category === selectedCategory);

  return (
    <View style={styles.container}>
      <FlatList
        data={categoryProducts}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <Text style={styles.header}>Categories</Text>
            <FlatList
              horizontal
              data={visibleCategories}
              keyExtractor={(item) => item}
              showsHorizontalScrollIndicator={false}
              style={styles.categoryList}
              renderItem={({ item }) => {
                const isSelected = selectedCategory === item;
                return (
                  <TouchableOpacity
                    style={[styles.card, isSelected && styles.cardActive]}
                    onPress={() => setSelectedCategory(item)}
                  >
                    <ImageBackground source={{ uri: categoryImages[item] }} style={styles.image} imageStyle={styles.imageRadius}>
                      <View style={[styles.overlay, isSelected && styles.overlayActive]}>
                        <Text style={styles.title}>{item}</Text>
                        <Text style={styles.count}>{allProducts.filter((product) => product.category === item).length} products</Text>
                      </View>
                    </ImageBackground>
                  </TouchableOpacity>
                );
              }}
            />
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{selectedCategory}</Text>
              <Text style={styles.sectionCount}>{categoryProducts.length} products</Text>
            </View>
          </>
        }
        renderItem={({ item }) => {
          return <ProductCard product={item} onPress={() => navigation.navigate('ProductDetails', { product: item })} />;
        }}
      />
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
  categoryList: {
    marginBottom: 16
  },
  card: {
    width: 160,
    height: 170,
    marginRight: 12,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent'
  },
  cardActive: {
    borderColor: '#0b7a53'
  },
  image: {
    flex: 1,
    justifyContent: 'flex-end'
  },
  imageRadius: {
    borderRadius: 8
  },
  overlay: {
    backgroundColor: 'rgba(17, 24, 39, 0.68)',
    padding: 12
  },
  overlayActive: {
    backgroundColor: 'rgba(11, 122, 83, 0.72)'
  },
  title: {
    color: '#ffffff',
    fontSize: 19,
    fontWeight: '800'
  },
  count: {
    color: '#d7e5dd',
    marginTop: 4
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827'
  },
  sectionCount: {
    color: '#52606d',
    fontWeight: '700'
  }
});
