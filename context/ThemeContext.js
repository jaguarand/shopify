import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { DarkTheme, DefaultTheme } from '@react-navigation/native';

const preferenceKey = 'shopify-eyad-theme-preference';
const ThemeContext = createContext(null);

const palette = {
  light: {
    mode: 'light',
    background: '#f7f9f8',
    surface: '#ffffff',
    softSurface: '#eef3f1',
    text: '#111827',
    muted: '#52606d',
    border: '#dfe6e3',
    primary: '#0b7a53',
    button: '#111827',
    danger: '#b42318'
  },
  dark: {
    mode: 'dark',
    background: '#101615',
    surface: '#17201d',
    softSurface: '#22312d',
    text: '#f4f7f6',
    muted: '#a8b4af',
    border: '#31413c',
    primary: '#55d39c',
    button: '#f4f7f6',
    danger: '#ff8a80'
  }
};

export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState('system');

  useEffect(() => {
    AsyncStorage.getItem(preferenceKey).then((value) => {
      if (value === 'light' || value === 'dark' || value === 'system') {
        setPreferenceState(value);
      }
    });
  }, []);

  async function setPreference(nextPreference) {
    setPreferenceState(nextPreference);
    await AsyncStorage.setItem(preferenceKey, nextPreference);
  }

  const resolvedMode = preference === 'system' ? systemScheme || 'light' : preference;
  const colors = palette[resolvedMode];
  const navigationTheme = {
    ...(resolvedMode === 'dark' ? DarkTheme : DefaultTheme),
    colors: {
      ...(resolvedMode === 'dark' ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.primary
    }
  };

  const value = useMemo(
    () => ({
      colors,
      navigationTheme,
      preference,
      resolvedMode,
      setPreference
    }),
    [colors, navigationTheme, preference, resolvedMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemePreference() {
  return useContext(ThemeContext);
}
