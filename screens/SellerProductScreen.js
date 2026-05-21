import React, { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { useShop } from '../context/ShopContext';
import { categories } from '../data/products';
import { getBatterySyncStatus } from '../services/batterySync';
import { supabase } from '../services/supabase';

const productCategories = categories.filter((item) => item !== 'All');

export default function SellerProductScreen() {
  const { addSellerProduct } = useShop();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [barcode, setBarcode] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState(productCategories[0]);
  const [imageUrl, setImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  async function takeProductPhoto() {
    setMessage('');
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Camera permission needed', 'Allow camera access to upload a product image.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      allowsEditing: true,
      aspect: [4, 3]
    });

    if (result.canceled) {
      return;
    }

    const batteryStatus = await getBatterySyncStatus();
    if (batteryStatus.shouldPauseSync) {
      Alert.alert('Sync paused', batteryStatus.message);
      return;
    }

    const asset = result.assets[0];
    setUploadingImage(true);
    const { data, error } = await supabase.storage.uploadImage({
      uri: asset.uri,
      fileName: asset.fileName || `seller-product-${Date.now()}.jpg`,
      contentType: asset.mimeType || 'image/jpeg'
    });
    setUploadingImage(false);

    if (asset.uri?.startsWith('file://')) {
      await FileSystem.deleteAsync(asset.uri, { idempotent: true });
    }

    if (error) {
      setMessage(error.message);
      Alert.alert('Upload failed', error.message);
      return;
    }

    setImageUrl(data.publicUrl);
    setMessage('Product image uploaded to Supabase.');
  }

  async function saveProduct() {
    setMessage('');

    if (!name.trim() || !description.trim() || !barcode.trim()) {
      setMessage('Name, description, and barcode number are required.');
      return;
    }

    const batteryStatus = await getBatterySyncStatus();
    if (batteryStatus.shouldPauseSync) {
      setMessage(batteryStatus.message);
      Alert.alert('Sync paused', batteryStatus.message);
      return;
    }

    setSaving(true);
    const { error } = await addSellerProduct({
      name: name.trim(),
      description: description.trim(),
      barcode: barcode.trim(),
      price: Number(price) || 0,
      category,
      image: imageUrl
    });
    setSaving(false);

    if (error) {
      Alert.alert('Supabase error', error.message);
      setMessage(error.message);
      return;
    }

    Alert.alert('Product saved', 'This product was saved to Supabase and can be scanned later.');
    setMessage('Saved to Supabase. Scan this barcode later to find the product.');
    setName('');
    setDescription('');
    setBarcode('');
    setPrice('');
    setImageUrl('');
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Sell Product</Text>
      <TextInput
        placeholder="Barcode number"
        keyboardType="number-pad"
        style={styles.searchInput}
        value={barcode}
        onChangeText={setBarcode}
      />
      <View style={styles.card}>
        <Text style={styles.title}>Product Details</Text>
        <TextInput placeholder="Product name" style={styles.input} value={name} onChangeText={setName} />
        <TextInput
          placeholder="Description"
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          multiline
          textAlignVertical="top"
        />
        <TextInput placeholder="Price" keyboardType="numeric" style={styles.input} value={price} onChangeText={setPrice} />
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Product Image</Text>
        <Text style={styles.copy}>Take a product photo here. It uploads to Supabase Storage and the temporary local file is deleted.</Text>
        <TouchableOpacity style={styles.secondaryButton} onPress={takeProductPhoto} disabled={uploadingImage}>
          <Text style={styles.secondaryText}>{uploadingImage ? 'Uploading...' : 'Open Camera'}</Text>
        </TouchableOpacity>
        {imageUrl ? <Image source={{ uri: imageUrl }} style={styles.productImage} /> : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Category</Text>
        <View style={styles.categoryGrid}>
          {productCategories.map((item) => {
            const selected = item === category;
            return (
              <TouchableOpacity key={item} style={[styles.category, selected && styles.categoryActive]} onPress={() => setCategory(item)}>
                <Text style={[styles.categoryText, selected && styles.categoryTextActive]}>{item}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {message ? <Text style={styles.message}>{message}</Text> : null}

      <TouchableOpacity style={styles.button} onPress={saveProduct} disabled={saving}>
        <Text style={styles.buttonText}>{saving ? 'Saving to Supabase...' : 'Save Product'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f9f8'
  },
  content: {
    padding: 16,
    paddingTop: 54,
    paddingBottom: 28
  },
  header: {
    fontSize: 30,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 18
  },
  searchInput: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dfe6e3',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    marginBottom: 12
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb'
  },
  title: {
    color: '#111827',
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 12
  },
  copy: {
    color: '#52606d',
    lineHeight: 21,
    marginBottom: 12
  },
  secondaryButton: {
    backgroundColor: '#eef3f1',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center'
  },
  secondaryText: {
    color: '#16352b',
    fontWeight: '800',
    fontSize: 16
  },
  productImage: {
    width: '100%',
    height: 220,
    borderRadius: 8,
    marginTop: 12
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dfe6e3',
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
    marginBottom: 10
  },
  textArea: {
    minHeight: 96
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  category: {
    minHeight: 42,
    paddingHorizontal: 14,
    borderRadius: 8,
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
    fontWeight: '800'
  },
  categoryTextActive: {
    color: '#ffffff'
  },
  message: {
    color: '#0b7a53',
    fontWeight: '800',
    marginBottom: 12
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
