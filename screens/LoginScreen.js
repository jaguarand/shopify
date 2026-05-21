import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { supabase } from '../services/supabase';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !password) {
      Alert.alert('Missing information', 'Please enter email and password.');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    });
    setLoading(false);

    if (error) {
      Alert.alert('Login failed', error.message);
    }
  }

  async function handleDemoLogin() {
    setLoading(true);
    await supabase.auth.signInDemo();
    setLoading(false);
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <View>
        <Text style={styles.brand}>Shopify Eyad</Text>
        <Text style={styles.subtitle}>Sign in to shop, scan products, and track your orders.</Text>
      </View>

      <View style={styles.form}>
        <TextInput placeholder="Email" keyboardType="email-address" autoCapitalize="none" style={styles.input} value={email} onChangeText={setEmail} />
        <TextInput placeholder="Password" secureTextEntry style={styles.input} value={password} onChangeText={setPassword} />
        <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Signing in...' : 'Login'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.demoButton} onPress={handleDemoLogin} disabled={loading}>
          <Text style={styles.demoText}>Continue as Demo User</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={styles.link}>Create new account</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#f7f9f8'
  },
  brand: {
    fontSize: 34,
    fontWeight: '800',
    color: '#111827'
  },
  subtitle: {
    marginTop: 10,
    fontSize: 16,
    color: '#52606d',
    lineHeight: 23
  },
  form: {
    marginTop: 34,
    gap: 12
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dfe6e3',
    borderRadius: 8,
    padding: 15,
    fontSize: 16
  },
  button: {
    backgroundColor: '#111827',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center'
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 16
  },
  demoButton: {
    backgroundColor: '#eef3f1',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center'
  },
  demoText: {
    color: '#16352b',
    fontWeight: '800',
    fontSize: 16
  },
  link: {
    color: '#0b7a53',
    textAlign: 'center',
    fontWeight: '700',
    marginTop: 8
  }
});
