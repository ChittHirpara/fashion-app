// Shoplon Expo - Preferences Screen
// Exact 1:1 migration from Flutter lib/screens/preferences/views/preferences_screen.dart
// Route: /preferences

import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../src/theme';
import { AppText } from '../src/components/AppText';
import { PreferencesListTile } from '../src/components/preferences/PreferencesListTile';

const PREFERENCES_STORAGE_KEY = '@shoplon_cookie_preferences_v1';

interface PreferencesState {
  analytics: boolean;
  personalization: boolean;
  marketing: boolean;
  socialMedia: boolean;
}

const DEFAULT_PREFERENCES: PreferencesState = {
  analytics: true,
  personalization: false,
  marketing: false,
  socialMedia: false,
};

export default function PreferencesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark, toggleTheme } = useTheme();

  const [preferences, setPreferences] = useState<PreferencesState>(DEFAULT_PREFERENCES);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(PREFERENCES_STORAGE_KEY);
        if (stored) {
          setPreferences(JSON.parse(stored));
        }
      } catch (err) {
        console.warn('Error loading preferences:', err);
      }
    })();
  }, []);

  const savePreferences = async (newPrefs: PreferencesState) => {
    setPreferences(newPrefs);
    try {
      await AsyncStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(newPrefs));
    } catch (err) {
      console.warn('Error saving preferences:', err);
    }
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Preferences',
      'Reset all cookie preferences to recommended default values?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => savePreferences(DEFAULT_PREFERENCES),
        },
      ]
    );
  };

  const togglePreference = (key: keyof PreferencesState) => {
    const updated = {
      ...preferences,
      [key]: !preferences[key],
    };
    savePreferences(updated);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Top AppBar matching Flutter AppBar */}
      <View style={[styles.headerBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: colors.surface }]}
        >
          <AppText style={{ fontSize: 18, color: colors.text }}>←</AppText>
        </TouchableOpacity>

        <AppText style={[styles.headerTitle, { color: colors.text }]}>
          Cookie preferences
        </AppText>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleReset}
          style={styles.resetBtn}
        >
          <AppText style={[styles.resetText, { color: colors.primary }]}>
            Reset
          </AppText>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollBody,
          { paddingBottom: insets.bottom + 40 },
        ]}
      >
        {/* 1. Analytics */}
        <PreferencesListTile
          titleText="Analytics"
          subtitleTxt="Analytics cookies help us improve our application by collecting and reporting info on how you use it. They collect information in a way that does not directly identify anyone."
          isActive={preferences.analytics}
          onToggle={() => togglePreference('analytics')}
        />

        {/* 2. Personalization */}
        <PreferencesListTile
          titleText="Personalization"
          subtitleTxt="Personalisation cookies collect information about your use of this app in order to display contect and experience that are relevant to you."
          isActive={preferences.personalization}
          onToggle={() => togglePreference('personalization')}
        />

        {/* 3. Marketing */}
        <PreferencesListTile
          titleText="Marketing"
          subtitleTxt="Maarketing cookies collec information about your use of this and other apps to enable display ads and other marketing that is more relevant to you."
          isActive={preferences.marketing}
          onToggle={() => togglePreference('marketing')}
        />

        {/* 4. Social media cookies */}
        <PreferencesListTile
          titleText="Social media cookies"
          subtitleTxt="These cookies are set by a range of social media services that we have added to the site to enable you to share our content with your friends and networks."
          isActive={preferences.socialMedia}
          onToggle={() => togglePreference('socialMedia')}
        />

        {/* 5. Theme Preference (Connected to ThemeProvider) */}
        <PreferencesListTile
          titleText="Dark Theme Mode"
          subtitleTxt="Switch between high-contrast dark theme (#101015) and clean daylight appearance across all screens."
          isActive={isDark}
          onToggle={toggleTheme}
          isShowDivider={false}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'GrandisExtended-Bold',
  },
  resetBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  resetText: {
    fontSize: 14,
    fontWeight: '600',
  },
  scrollBody: {
    paddingVertical: 16,
  },
});
