import React, { useEffect, useState } from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../services/supabase';
import { useShop } from '../context/ShopContext';
import { useThemePreference } from '../context/ThemeContext';

const defaultProfilePhoto = require('../assets/profile-photo.jpeg');
const themeOptions = ['system', 'light', 'dark'];

export default function ProfileScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const { profilePhoto, setProfilePhoto, wishlist, orders } = useShop();
  const { colors, preference, resolvedMode, setPreference } = useThemePreference();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email || '');
    });
  }, []);

  async function captureProfilePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Camera permission needed', 'Allow camera access to update your profile photo.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      allowsEditing: true,
      aspect: [1, 1]
    });

    if (!result.canceled) {
      setProfilePhoto(result.assets[0].uri);
    }
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      Alert.alert('Logout failed', error.message);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.header, { color: colors.text }]}>Profile</Text>
      <View style={[styles.profile, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Image source={profilePhoto ? { uri: profilePhoto } : defaultProfilePhoto} style={styles.avatar} />
        <Text style={[styles.name, { color: colors.text }]}>Eyad Jaguar</Text>
        <Text style={[styles.email, { color: colors.muted }]}>{email}</Text>
        <TouchableOpacity style={[styles.photoButton, { backgroundColor: colors.button }]} onPress={captureProfilePhoto}>
          <Text style={[styles.photoText, { color: resolvedMode === 'dark' ? '#111827' : '#ffffff' }]}>Use Camera Photo</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.stats}>
        <View style={[styles.stat, { backgroundColor: colors.softSurface }]}>
          <Text style={[styles.statValue, { color: colors.primary }]}>{wishlist.length}</Text>
          <Text style={[styles.statLabel, { color: colors.muted }]}>Saved</Text>
        </View>
        <TouchableOpacity style={[styles.stat, { backgroundColor: colors.softSurface }]} onPress={() => navigation.navigate('Orders')}>
          <Text style={[styles.statValue, { color: colors.primary }]}>{orders.length}</Text>
          <Text style={[styles.statLabel, { color: colors.muted }]}>Orders</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={[styles.ordersButton, { backgroundColor: colors.button }]} onPress={() => navigation.navigate('Orders')}>
        <Text style={[styles.ordersButtonText, { color: resolvedMode === 'dark' ? '#111827' : '#ffffff' }]}>View Orders</Text>
      </TouchableOpacity>

      <View style={[styles.themeCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.themeTitle, { color: colors.text }]}>Theme</Text>
        <Text style={[styles.themeSubtitle, { color: colors.muted }]}>Current mode: {resolvedMode}</Text>
        <View style={styles.themeOptions}>
          {themeOptions.map((option) => {
            const selected = preference === option;
            return (
              <TouchableOpacity
                key={option}
                style={[styles.themeOption, { borderColor: colors.border }, selected && { backgroundColor: colors.button, borderColor: colors.button }]}
                onPress={() => setPreference(option)}
              >
                <Text style={[styles.themeOptionText, { color: selected ? (resolvedMode === 'dark' ? '#111827' : '#ffffff') : colors.text }]}>
                  {option[0].toUpperCase() + option.slice(1)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <TouchableOpacity style={styles.logout} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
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
  profile: {
    alignItems: 'center',
    borderRadius: 8,
    padding: 22,
    borderWidth: 1
  },
  avatar: {
    width: 112,
    height: 112,
    borderRadius: 56
  },
  name: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
    marginTop: 14
  },
  email: {
    color: '#52606d',
    marginTop: 4
  },
  photoButton: {
    backgroundColor: '#111827',
    borderRadius: 8,
    paddingHorizontal: 18,
    paddingVertical: 12,
    marginTop: 16
  },
  photoText: {
    color: '#ffffff',
    fontWeight: '800'
  },
  stats: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14
  },
  stat: {
    flex: 1,
    backgroundColor: '#eef3f1',
    borderRadius: 8,
    padding: 18,
    alignItems: 'center'
  },
  statValue: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0b7a53'
  },
  statLabel: {
    color: '#52606d',
    marginTop: 4
  },
  themeCard: {
    borderRadius: 8,
    padding: 16,
    marginTop: 14,
    borderWidth: 1
  },
  ordersButton: {
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 14
  },
  ordersButtonText: {
    fontWeight: '800',
    fontSize: 16
  },
  themeTitle: {
    fontSize: 18,
    fontWeight: '800'
  },
  themeSubtitle: {
    marginTop: 4,
    fontWeight: '700'
  },
  themeOptions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14
  },
  themeOption: {
    flex: 1,
    minHeight: 42,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  themeOptionText: {
    fontWeight: '800'
  },
  logout: {
    backgroundColor: '#b42318',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 18
  },
  logoutText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 16
  }
});
