import React, { useRef, useState } from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { useShop } from '../context/ShopContext';
import { getBatterySyncStatus } from '../services/batterySync';
import { supabase } from '../services/supabase';

export default function ScannerScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState('');
  const [scanned, setScanned] = useState(false);
  const [savingScan, setSavingScan] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const scanLockRef = useRef(false);
  const { addToCart, allProducts } = useShop();

  async function startScanner() {
    const cameraPermission = permission?.granted ? permission : await requestPermission();
    scanLockRef.current = false;
    setScanned(false);
    setScanning(cameraPermission.granted);
    if (!cameraPermission.granted) {
      Alert.alert('Camera permission needed', 'Allow camera access to scan product codes.');
    }
  }

  async function takePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Camera permission needed', 'Allow camera access to take product photos.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      allowsEditing: true,
      aspect: [4, 3]
    });

    if (!result.canceled) {
      const batteryStatus = await getBatterySyncStatus();
      if (batteryStatus.shouldPauseSync) {
        Alert.alert('Sync paused', batteryStatus.message);
        return;
      }

      const asset = result.assets[0];
      setUploadingPhoto(true);

      const { data, error } = await supabase.storage.uploadImage({
        uri: asset.uri,
        fileName: asset.fileName || `camera-upload-${Date.now()}.jpg`,
        contentType: asset.mimeType || 'image/jpeg'
      });

      setUploadingPhoto(false);

      if (asset.uri?.startsWith('file://')) {
        await FileSystem.deleteAsync(asset.uri, { idempotent: true });
      }

      if (error) {
        Alert.alert('Upload failed', `The temporary local photo was deleted. Supabase error: ${error.message}`);
        return;
      }

      setUploadedPhotoUrl(data.publicUrl);
      Alert.alert('Photo uploaded', 'Image was uploaded to Supabase Storage. The local temporary file was deleted.');
    }
  }

  async function handleScan({ data }) {
    if (scanLockRef.current) {
      return;
    }

    scanLockRef.current = true;
    setScanned(true);
    setScanning(false);
    const product = allProducts.find((item) => item.barcode === data || item.id === data);
    const batteryStatus = await getBatterySyncStatus();
    if (batteryStatus.shouldPauseSync) {
      Alert.alert('Sync paused', batteryStatus.message);
      return;
    }

    setSavingScan(true);
    const { error } = await supabase.db.saveBarcodeScan({ barcode: data, product });
    setSavingScan(false);

    if (error) {
      Alert.alert('Barcode scanned', `Could not save to Supabase: ${error.message}`);
      return;
    }

    if (product) {
      addToCart(product);
      Alert.alert('Product found', `${product.name} was added to cart and saved to Supabase.`);
      navigation.navigate('Cart');
      return;
    }

    Alert.alert('Code saved', `No local product matched code: ${data}, but it was saved to Supabase.`);
  }

  if (scanning && permission?.granted) {
    return (
      <View style={styles.scannerContainer}>
        <CameraView
          barcodeScannerSettings={{
            barcodeTypes: ['qr', 'ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39']
          }}
          onBarcodeScanned={scanned ? undefined : handleScan}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.scanPanel}>
          <Text style={styles.scanTitle}>Scan product barcode</Text>
          <TouchableOpacity style={styles.lightButton} onPress={() => setScanning(false)}>
            <Text style={styles.lightText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Camera</Text>
      <View style={styles.card}>
        <Text style={styles.title}>Product scanner</Text>
        <Text style={styles.copy}>Scan beauty codes 2001 to 2018, or scan a barcode saved from the Sell tab.</Text>
        {savingScan ? <Text style={styles.statusText}>Saving barcode to Supabase...</Text> : null}
        <TouchableOpacity style={styles.button} onPress={startScanner}>
          <Text style={styles.buttonText}>Open Scanner</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Take product photo</Text>
        <Text style={styles.copy}>Photos upload to Supabase Storage. The app deletes the temporary local file after upload.</Text>
        {uploadingPhoto ? <Text style={styles.statusText}>Uploading image to Supabase...</Text> : null}
        {uploadedPhotoUrl ? <Text style={styles.uploadText}>Saved in Supabase Storage only.</Text> : null}
        <TouchableOpacity style={styles.secondaryButton} onPress={takePhoto} disabled={uploadingPhoto}>
          <Text style={styles.secondaryText}>{uploadingPhoto ? 'Uploading...' : 'Take Photo'}</Text>
        </TouchableOpacity>
        {uploadedPhotoUrl ? <Image source={{ uri: uploadedPhotoUrl }} style={styles.photo} /> : null}
      </View>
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
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb'
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827'
  },
  copy: {
    color: '#52606d',
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 14
  },
  button: {
    backgroundColor: '#111827',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center'
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '800'
  },
  secondaryButton: {
    backgroundColor: '#eef3f1',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center'
  },
  secondaryText: {
    color: '#16352b',
    fontWeight: '800'
  },
  statusText: {
    color: '#8a2f55',
    fontWeight: '800',
    marginBottom: 12
  },
  uploadText: {
    color: '#0b7a53',
    fontWeight: '800',
    marginBottom: 12
  },
  photo: {
    width: '100%',
    height: 220,
    borderRadius: 8,
    marginTop: 14
  },
  scannerContainer: {
    flex: 1,
    backgroundColor: '#000000'
  },
  scanPanel: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 36,
    backgroundColor: 'rgba(17, 24, 39, 0.86)',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center'
  },
  scanTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 12
  },
  lightButton: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12
  },
  lightText: {
    color: '#111827',
    fontWeight: '800'
  }
});
