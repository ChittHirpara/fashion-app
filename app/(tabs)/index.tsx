import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { colors, fonts, fontSizes, letterSpacing } from '../../src/theme';

export default function TabsScreen() {
  return (
    <ScreenContainer padded>
      <View style={styles.center}>
        <Text style={styles.title}>ReWear AI Wardrobe</Text>
        <Text style={styles.subtitle}>Tab navigation and screens will be built in Phase 2</Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: fonts.serif.medium,
    fontSize: fontSizes.h2,
    color: colors.primaryText,
  },
  subtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.normal,
    marginTop: 8,
  },
});
