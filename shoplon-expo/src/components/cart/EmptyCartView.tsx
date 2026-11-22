// Shoplon Expo - Empty Cart View Component
// Recreated from Flutter EmptyState illustration and Shoplon styling

import React from 'react';
import { View, Image, StyleSheet, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { AppButton } from '../AppButton';
import { ILLUSTRATIONS } from '../../assets';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const EmptyCartView: React.FC = () => {
  const { colors, isDark } = useTheme();
  const router = useRouter();

  const illustration = isDark
    ? ILLUSTRATIONS.emptyState.dark
    : ILLUSTRATIONS.emptyState.light;

  return (
    <View style={styles.container}>
      <Image
        source={illustration}
        style={styles.illustration}
        resizeMode="contain"
      />

      <AppText style={[styles.title, { color: colors.text }]}>
        Your Cart is Empty
      </AppText>

      <AppText
        style={[
          styles.subtitle,
          { color: isDark ? 'rgba(255, 255, 255, 0.65)' : '#737378' },
        ]}
      >
        Looks like you haven't added anything to your cart yet. Explore our top trending collections and find your favorite styles!
      </AppText>

      <View style={styles.btnWrapper}>
        <AppButton
          title="Explore Products"
          variant="elevated"
          onPress={() => router.push('/(tabs)')}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
    flex: 1,
  },
  illustration: {
    width: SCREEN_WIDTH * 0.65,
    height: SCREEN_WIDTH * 0.55,
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
    maxWidth: 320,
  },
  btnWrapper: {
    width: '100%',
    maxWidth: 260,
  },
});
