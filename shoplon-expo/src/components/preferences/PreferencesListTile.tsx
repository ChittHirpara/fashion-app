// Shoplon Expo - PreferencesListTile Component
// Exact 1:1 migration from Flutter lib/screens/preferences/views/components/prederence_list_tile.dart

import React from 'react';
import { View, StyleSheet, Switch } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';

interface PreferencesListTileProps {
  titleText: string;
  subtitleTxt: string;
  isActive: boolean;
  onToggle: (value: boolean) => void;
  isShowDivider?: boolean;
}

export const PreferencesListTile: React.FC<PreferencesListTileProps> = ({
  titleText,
  subtitleTxt,
  isActive,
  onToggle,
  isShowDivider = true,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.contentRow}>
        {/* Left: Title & Subtitle */}
        <View style={styles.textColumn}>
          <AppText style={[styles.title, { color: colors.text }]}>
            {titleText}
          </AppText>
          <AppText
            style={[
              styles.subtitle,
              { color: isDark ? 'rgba(255, 255, 255, 0.65)' : '#737378' },
            ]}
          >
            {subtitleTxt}
          </AppText>
        </View>

        {/* Right: iOS/Cupertino style Switch */}
        <Switch
          value={isActive}
          onValueChange={onToggle}
          trackColor={{
            false: isDark ? '#2C2C35' : '#D0D0D2',
            true: colors.primary,
          }}
          thumbColor="#FFFFFF"
          ios_backgroundColor={isDark ? '#2C2C35' : '#D0D0D2'}
          style={styles.switchControl}
        />
      </View>

      {/* Divider */}
      {isShowDivider && (
        <View
          style={[
            styles.divider,
            { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E8E8E9' },
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  textColumn: {
    flex: 1,
    marginRight: 16,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 18,
  },
  switchControl: {
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: 4,
  },
});
