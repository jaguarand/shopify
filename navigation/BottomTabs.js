import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/HomeScreen';
import CategoriesScreen from '../screens/CategoriesScreen';
import CartScreen from '../screens/CartScreen';
import ScannerScreen from '../screens/ScannerScreen';
import SellerProductScreen from '../screens/SellerProductScreen';
import StoreLocatorScreen from '../screens/StoreLocatorScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { useShop } from '../context/ShopContext';
import { useThemePreference } from '../context/ThemeContext';

const Tab = createBottomTabNavigator();

export default function BottomTabs() {
  const { cartCount } = useShop();
  const { colors } = useThemePreference();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 68,
          paddingBottom: 10,
          paddingTop: 8
        }
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Categories" component={CategoriesScreen} />
      <Tab.Screen name="Cart" component={CartScreen} options={{ tabBarBadge: cartCount || undefined }} />
      <Tab.Screen name="Camera" component={ScannerScreen} />
      <Tab.Screen name="Sell" component={SellerProductScreen} />
      <Tab.Screen name="Store" component={StoreLocatorScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
