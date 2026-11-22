// Shoplon Design System - AppInput (Preserved from Flutter input_decoration_theme.dart)

import React, { useState } from 'react';
import {
  View,
  TextInput,
  TextInputProps,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../theme';
import { AppText } from './AppText';

export interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string | null;
  prefixIcon?: React.ReactNode;
  suffixIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
  isPassword?: boolean;
}

export const AppInput: React.FC<AppInputProps> = ({
  label,
  error,
  prefixIcon,
  suffixIcon,
  containerStyle,
  isPassword = false,
  secureTextEntry,
  placeholder,
  ...props
}) => {
  const { colors, radii, spacing, typography } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const hasError = Boolean(error);

  const borderColor = hasError
    ? colors.error
    : isFocused
    ? colors.primary
    : 'transparent';

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? (
        <AppText variant="inputLabel" color={colors.textSecondary} style={styles.label}>
          {label}
        </AppText>
      ) : null}

      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: colors.inputBackground,
            borderRadius: radii.input,
            borderColor,
            borderWidth: 1.5,
          },
        ]}
      >
        {prefixIcon && <View style={styles.prefix}>{prefixIcon}</View>}

        <TextInput
          placeholder={placeholder}
          placeholderTextColor={colors.inputPlaceholder}
          secureTextEntry={isPassword ? !isPasswordVisible : secureTextEntry}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={[
            styles.textInput,
            typography.inputText,
            { color: colors.text },
          ]}
          {...props}
        />

        {isPassword ? (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setIsPasswordVisible((prev) => !prev)}
            style={styles.suffix}
          >
            <AppText variant="caption" color={colors.primary}>
              {isPasswordVisible ? 'HIDE' : 'SHOW'}
            </AppText>
          </TouchableOpacity>
        ) : suffixIcon ? (
          <View style={styles.suffix}>{suffixIcon}</View>
        ) : null}
      </View>

      {hasError && (
        <AppText variant="caption" color={colors.error} style={styles.errorText}>
          {error}
        </AppText>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    marginBottom: 16,
  },
  label: {
    marginBottom: 6,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    paddingHorizontal: 14,
  },
  prefix: {
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textInput: {
    flex: 1,
    height: '100%',
    paddingVertical: 0,
  },
  suffix: {
    marginLeft: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    marginTop: 4,
    marginLeft: 4,
  },
});
