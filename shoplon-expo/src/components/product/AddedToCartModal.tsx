// Shoplon Expo - Replicated AddedToCartModal
// Source: Flutter lib/screens/product/views/added_to_cart_message_screen.dart

import React from 'react';
import {
  View,
  Modal,
  Image,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { AppButton } from '../AppButton';
import { ILLUSTRATIONS } from '../../assets';

interface AddedToCartModalProps {
  visible: boolean;
  onClose: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const AddedToCartModal: React.FC<AddedToCartModalProps> = ({
  visible,
  onClose,
}) => {
  const { colors, isDark } = useTheme();
  const router = useRouter();

  const handleCheckout = () => {
    onClose();
    router.push('/(tabs)/cart');
  };

  const handleContinue = () => {
    onClose();
  };

  const illustrationSource = isDark
    ? ILLUSTRATIONS.success.dark
    : ILLUSTRATIONS.success.light;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.card,
            { backgroundColor: isDark ? '#1C1C25' : '#FFFFFF' },
          ]}
        >
          {/* Success Illustration */}
          <Image
            source={illustrationSource}
            style={styles.illustration}
            resizeMode="contain"
          />

          {/* Heading & Subtitle */}
          <AppText style={[styles.title, { color: colors.text }]}>
            Added to cart
          </AppText>
          <AppText
            style={[
              styles.subtitle,
              { color: isDark ? 'rgba(255, 255, 255, 0.7)' : '#737378' },
            ]}
          >
            Click the checkout button to complete the purchase process.
          </AppText>

          {/* Buttons */}
          <View style={styles.buttonCol}>
            <AppButton
              title="Checkout"
              variant="elevated"
              onPress={handleCheckout}
            />
            <View style={{ height: 10 }} />
            <AppButton
              title="Continue shopping"
              variant="outlined"
              onPress={handleContinue}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  illustration: {
    width: SCREEN_WIDTH * 0.45,
    height: SCREEN_WIDTH * 0.35,
    marginBottom: 16,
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
    lineHeight: 18,
    marginBottom: 20,
  },
  buttonCol: {
    width: '100%',
  },
});
