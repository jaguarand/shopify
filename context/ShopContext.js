import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { products as defaultProducts } from '../data/products';
import { cacheProducts, cacheViewedProduct, getCachedProducts } from '../services/offlineProducts';
import { supabase } from '../services/supabase';

const ShopContext = createContext(null);
const defaultSellerImage = 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900';

function mapSellerProduct(product) {
  return {
    id: product.id ? `seller-${product.id}` : `seller-${product.barcode}`,
    name: product.name,
    category: product.category || 'Skincare',
    price: Number(product.price) || 0,
    rating: 5,
    barcode: product.barcode,
    image: product.image_url || product.image || defaultSellerImage,
    description: product.description || 'Seller product added from the app.'
  };
}

export function ShopProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [orders, setOrders] = useState([]);
  const [sellerProducts, setSellerProducts] = useState([]);
  const [cachedProducts, setCachedProducts] = useState([]);
  const [offlineCatalogReady, setOfflineCatalogReady] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [offer, setOffer] = useState(null);

  useEffect(() => {
    getCachedProducts().then((products) => {
      setCachedProducts(products);
      setOfflineCatalogReady(products.length > 0);
    });

    supabase.db.listSellerProducts().then(({ data }) => {
      if (Array.isArray(data)) {
        setSellerProducts(data.map(mapSellerProduct));
      }
    });
  }, []);

  function addToCart(product) {
    setCart((items) => {
      const existing = items.find((item) => item.id === product.id);
      if (existing) {
        return items.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...items, { ...product, quantity: 1 }];
    });
  }

  function removeFromCart(productId) {
    setCart((items) => items.filter((item) => item.id !== productId));
  }

  function updateQuantity(productId, direction) {
    setCart((items) =>
      items
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: Math.max(1, item.quantity + direction) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function toggleWishlist(product) {
    setWishlist((items) => {
      const exists = items.some((item) => item.id === product.id);
      return exists ? items.filter((item) => item.id !== product.id) : [...items, product];
    });
  }

  async function addSellerProduct(product) {
    const sellerProduct = mapSellerProduct({
      ...product,
      image_url: product.image || defaultSellerImage
    });

    const { data, error } = await supabase.db.saveSellerProduct(sellerProduct);
    if (error) {
      return { error };
    }

    const savedProduct = Array.isArray(data) && data[0] ? mapSellerProduct(data[0]) : sellerProduct;
    setSellerProducts((items) => [savedProduct, ...items.filter((item) => item.barcode !== savedProduct.barcode)]);
    await cacheViewedProduct(savedProduct);
    return { data: savedProduct, error: null };
  }

  const markProductViewed = useCallback((product) => {
    cacheViewedProduct(product);
  }, []);

  function placeOrder(paymentMethod) {
    if (cart.length === 0) {
      return null;
    }

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discount = offer ? Math.round(subtotal * offer.discount) : 0;
    const total = Math.max(0, subtotal - discount);
    const order = {
      id: Date.now().toString(),
      total,
      discount,
      paymentMethod,
      items: cart,
      status: 'Processing',
      createdAt: new Date().toLocaleDateString()
    };

    setOrders((items) => [order, ...items]);
    setCart([]);
    setOffer(null);
    return order;
  }

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountTotal = offer ? Math.round(cartTotal * offer.discount) : 0;
  const checkoutTotal = Math.max(0, cartTotal - discountTotal);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const allProducts = useMemo(() => {
    const merged = [...sellerProducts, ...defaultProducts, ...cachedProducts];
    return merged.filter((product, index, list) => index === list.findIndex((item) => item.id === product.id));
  }, [cachedProducts, sellerProducts]);

  useEffect(() => {
    cacheProducts(allProducts);
  }, [allProducts]);

  const value = useMemo(
    () => ({
      cart,
      cartTotal,
      checkoutTotal,
      discountTotal,
      cartCount,
      wishlist,
      orders,
      allProducts,
      sellerProducts,
      offlineCatalogReady,
      offer,
      profilePhoto,
      addToCart,
      removeFromCart,
      updateQuantity,
      toggleWishlist,
      addSellerProduct,
      markProductViewed,
      placeOrder,
      setOffer,
      setProfilePhoto
    }),
    [cart, cartTotal, checkoutTotal, discountTotal, cartCount, wishlist, orders, allProducts, sellerProducts, offlineCatalogReady, offer, profilePhoto]
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  return useContext(ShopContext);
}
