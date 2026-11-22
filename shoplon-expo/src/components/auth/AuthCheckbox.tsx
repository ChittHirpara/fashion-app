// Shoplon Design System - AuthCheckbox (Preserved from Flutter SignUpScreen)

import React from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { CheckIcon } from '../icons/AuthIcons';

interface AuthCheckboxProps {
  checked: boolean;
  onToggle: () => void;
  onTermsPress?: () => void;
  onPrivacyPress?: () => void;
}

export const AuthCheckbox: React.FC<AuthCheckboxProps> = ({
  checked,
  onToggle,
  onTermsPress,
  onPrivacyPress,
}) => {
  const { colors, radii } = useTheme();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onToggle}
        style={[
          styles.box,
          {
            borderRadius: 4,
            borderColor: checked ? colors.primary : colors.textMuted,
            backgroundColor: checked ? colors.primary : 'transparent',
          },
        ]}
      >
        {checked && <CheckIcon size={12} color="#FFFFFF" />}
      </TouchableOpacity>

      <View style={styles.textContainer}>
        <AppText variant="bodySmall" color={colors.textSecondary}>
          I agree with the{' '}
          <AppText
            variant="bodySmall"
            color={colors.primary}
            onPress={onTermsPress}
            style={styles.linkText}
          >
            Terms of service
          </AppText>
          {' '}&{' '}
          <AppText
            variant="bodySmall"
            color={colors.primary}
            onPress={onPrivacyPress}
            style={styles.linkText}
          >
            privacy policy.
          </AppText>
        </AppText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
  box: {
    width: 20,
    height: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  textContainer: {
    flex: 1,
  },
  linkText: {
    fontWeight: '600',
  },
});
