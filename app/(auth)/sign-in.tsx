import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, ArrowRight, AlertCircle, Mail, Lock } from 'lucide-react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { InputField } from '../../src/components/common/InputField';
import { PrimaryButton } from '../../src/components/common/PrimaryButton';
import { CustomIconButton } from '../../src/components/common/CustomIconButton';
import { useAuth } from '../../src/context/AuthContext';
import {
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  lineHeights,
  borderRadius,
  spacing,
} from '../../src/theme';

export default function SignInScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const validate = (): boolean => {
    let isValid = true;
    setEmailError(null);
    setPasswordError(null);
    setServerError(null);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      setEmailError('Email address is required');
      isValid = false;
    } else if (!emailRegex.test(email.trim())) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    }

    if (!password) {
      setPasswordError('Password is required');
      isValid = false;
    }

    return isValid;
  };

  const handleSignIn = async () => {
    if (!validate()) return;

    setLoading(true);
    setServerError(null);

    try {
      const result = await login({
        email: email.trim(),
        password,
      });

      if (result.success) {
        // Successful login
        router.replace('/(tabs)');
      } else {
        setServerError(result.message || 'Invalid email or password');
      }
    } catch (err: any) {
      setServerError(err.message || 'Unable to connect to server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Top Bar with Back Button */}
          <View style={styles.topBar}>
            <CustomIconButton
              icon={<ArrowLeft size={18} color={colors.primaryText} strokeWidth={1.8} />}
              onPress={() => router.back()}
              variant="outline"
              size="sm"
              accessibilityLabel="Go back"
            />
            <Text style={styles.wordmark}>REWEAR AI</Text>
            <View style={styles.placeholderButton} />
          </View>

          {/* Editorial Heading */}
          <Animated.View entering={FadeInDown.duration(600).delay(100)} style={styles.headerBlock}>
            <Text style={styles.overline}>EXCLUSIVE ACCESS</Text>
            <Text style={styles.title}>Sign In to Atelier</Text>
            <Text style={styles.subtitle}>
              Enter your credentials to access your digitized wardrobe and bespoke AI styling.
            </Text>
          </Animated.View>

          {/* Server Error Alert Banner */}
          {serverError && (
            <Animated.View entering={FadeIn.duration(300)} style={styles.errorBanner}>
              <AlertCircle size={16} color={colors.error} strokeWidth={2} />
              <Text style={styles.errorBannerText}>{serverError}</Text>
            </Animated.View>
          )}

          {/* Form Fields */}
          <Animated.View entering={FadeInDown.duration(600).delay(200)} style={styles.formBlock}>
            <InputField
              label="Email Address"
              value={email}
              onChangeText={(val) => {
                setEmail(val);
                if (emailError) setEmailError(null);
                if (serverError) setServerError(null);
              }}
              placeholder="e.g. clara@fashion.com"
              keyboardType="email-address"
              autoCapitalize="none"
              error={emailError}
              leftIcon={<Mail size={16} color={colors.tertiaryText} strokeWidth={1.8} />}
            />

            <InputField
              label="Password"
              value={password}
              onChangeText={(val) => {
                setPassword(val);
                if (passwordError) setPasswordError(null);
                if (serverError) setServerError(null);
              }}
              placeholder="Enter your password"
              secureTextEntry
              error={passwordError}
              leftIcon={<Lock size={16} color={colors.tertiaryText} strokeWidth={1.8} />}
            />

            {/* Forgot Password Link */}
            <Pressable
              onPress={() => router.push('/(auth)/forgot-password')}
              style={styles.forgotPasswordButton}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
            >
              <Text style={styles.forgotPasswordText}>Forgot password?</Text>
            </Pressable>

            {/* Submit Button */}
            <View style={styles.submitContainer}>
              <PrimaryButton
                title="SIGN IN"
                variant="primary"
                size="lg"
                loading={loading}
                icon={<ArrowRight size={17} color={colors.white} strokeWidth={2} />}
                iconPosition="right"
                onPress={handleSignIn}
              />
            </View>
          </Animated.View>

          {/* Bottom Switch to Sign Up */}
          <View style={styles.switchRow}>
            <Text style={styles.switchPrompt}>New to ReWear AI?</Text>
            <Pressable
              onPress={() => router.push('/(auth)/sign-up')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
            >
              <Text style={styles.switchAction}>Create Account</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.xxl,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    marginBottom: spacing.md,
  },
  wordmark: {
    fontFamily: fonts.serif.medium,
    fontSize: 17,
    letterSpacing: letterSpacing.wordmark,
    color: colors.primaryText,
  },
  placeholderButton: {
    width: 34,
  },
  headerBlock: {
    marginBottom: spacing.xl,
  },
  overline: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.overline,
    color: colors.accent,
    letterSpacing: letterSpacing.editorial,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  title: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 32,
    lineHeight: 38,
    color: colors.primaryText,
    letterSpacing: letterSpacing.tight,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    lineHeight: lineHeights.body,
    color: colors.secondaryText,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(158, 67, 56, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(158, 67, 56, 0.25)',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: borderRadius.md,
    marginBottom: spacing.base,
  },
  errorBannerText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.error,
    marginLeft: 8,
    flex: 1,
  },
  formBlock: {
    width: '100%',
  },
  forgotPasswordButton: {
    alignSelf: 'flex-end',
    marginTop: -4,
    marginBottom: spacing.xl,
  },
  forgotPasswordText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
  },
  submitContainer: {
    width: '100%',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xxl,
  },
  switchPrompt: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    marginRight: 6,
  },
  switchAction: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
    textDecorationLine: 'underline',
  },
});
