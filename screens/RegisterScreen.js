import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { supabase } from '../services/supabase';

export default function RegisterScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('info');

  async function handleRegister() {
    setMessage('');

    if (!email || password.length < 6) {
      setMessageType('error');
      setMessage('Use a valid email and a password with at least 6 characters.');
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password
    });
    setLoading(false);

    if (error) {
      setMessageType('error');
      setMessage(error.message);
      Alert.alert('Registration failed', error.message);
      return;
    }

    const session = data?.session || (data?.access_token ? data : null);
    if (session) {
      setMessageType('success');
      setMessage('Account created in Supabase. You are signed in now.');
      Alert.alert('Account created', 'You are signed in now.');
      return;
    }

    setMessageType('success');
    setMessage('Account created in Supabase. Check your email, confirm the account, then login.');
    Alert.alert(
      'Account created',
      'Check your email to confirm the account, then return to login.'
    );
  }

  async function handleDemoLogin() {
    setLoading(true);
    await supabase.auth.signInDemo();
    setLoading(false);
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <View>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Your account is saved in Supabase Auth.</Text>
      </View>

      <View style={styles.form}>
        <TextInput placeholder="Email" keyboardType="email-address" autoCapitalize="none" style={styles.input} value={email} onChangeText={setEmail} />
        <TextInput placeholder="Password" secureTextEntry style={styles.input} value={password} onChangeText={setPassword} />
        {message ? (
          <View style={[styles.message, messageType === 'error' ? styles.errorMessage : styles.successMessage]}>
            <Text style={[styles.messageText, messageType === 'error' ? styles.errorText : styles.successText]}>{message}</Text>
          </View>
        ) : null}
        <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Creating in Supabase...' : 'Register with Supabase'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.demoButton} onPress={handleDemoLogin} disabled={loading}>
          <Text style={styles.demoText}>Continue as Demo User</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.link}>Already have an account?</Text>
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
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#111827'
  },
  subtitle: {
    marginTop: 10,
    color: '#52606d',
    fontSize: 16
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
  message: {
    borderRadius: 8,
    padding: 12
  },
  successMessage: {
    backgroundColor: '#e8f6ef'
  },
  errorMessage: {
    backgroundColor: '#fee4e2'
  },
  messageText: {
    lineHeight: 20,
    fontWeight: '700'
  },
  successText: {
    color: '#0b7a53'
  },
  errorText: {
    color: '#b42318'
  },
  link: {
    color: '#0b7a53',
    textAlign: 'center',
    fontWeight: '700',
    marginTop: 8
  }
});
