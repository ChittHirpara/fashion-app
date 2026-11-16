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
import { ArrowLeft, ArrowRight, AlertCircle, CheckCircle2, Mail } from 'lucide-react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { InputField } from '../../src/components/common/InputField';
import { PrimaryButton } from '../../src/components/common/PrimaryButton';
import { SecondaryButton } from '../../src/components/common/SecondaryButton';
import { CustomIconButton } from '../../src/components/common/CustomIconButton';
import { apiForgotPassword } from '../../src/services/authService';
import {
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  lineHeights,
  borderRadius,
  spacing,
} from '../../src/theme';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = (): boolean => {
    let isValid = true;
    setEmailError(null);
    setServerError(null);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      setEmailError('Email address is required');
      isValid = false;
    } else if (!emailRegex.test(email.trim())) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    }

    return isValid;
  };

  const handleSend = async () => {
    if (!validate()) return;

    setLoading(true);
    setServerError(null);

    try {
      const response = await apiForgotPassword({ email: email.trim() });
      if (response.success) {
        setSubmitted(true);
      } else {
        setServerError(response.message || 'Unable to process request');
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

          {submitted ? (
            <Animated.View entering={FadeIn.duration(500)} style={styles.successBlock}>
              <View style={styles.successIconCircle}>
                <CheckCircle2 size={32} color={colors.success} strokeWidth={2} />
              </View>

              <Text style={styles.overline}>INSTRUCTIONS DISPATCHED</Text>
              <Text style={styles.title}>Check Your Email</Text>
              <Text style={styles.subtitle}>
                We have sent password recovery instructions to{' '}
                <Text style={styles.emailHighlight}>{email.trim()}</Text>. Follow the link in the message to set a new password.
              </Text>

              <View style={styles.successButtonArea}>
                <PrimaryButton
                  title="RETURN TO SIGN IN"
                  variant="primary"
                  size="lg"
                  onPress={() => router.replace('/(auth)/sign-in')}
                />
              </View>
            </Animated.View>
          ) : (
            <>
              {/* Editorial Heading */}
              <Animated.View entering={FadeInDown.duration(600).delay(100)} style={styles.headerBlock}>
                <Text style={styles.overline}>RECOVERY ATELIER</Text>
                <Text style={styles.title}>Reset Password</Text>
                <Text style={styles.subtitle}>
                  Enter the email address associated with your account, and we will send you secure recovery instructions.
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
                  label="Registered Email"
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

                <View style={styles.submitContainer}>
                  <PrimaryButton
                    title="SEND INSTRUCTIONS"
                    variant="primary"
                    size="lg"
                    loading={loading}
                    icon={<ArrowRight size={17} color={colors.white} strokeWidth={2} />}
                    iconPosition="right"
                    onPress={handleSend}
                  />

                  <View style={styles.spacer} />

                  <SecondaryButton
                    title="BACK TO SIGN IN"
                    variant="ghost"
                    size="md"
                    onPress={() => router.back()}
                  />
                </View>
              </Animated.View>
            </>
          )}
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
  submitContainer: {
    width: '100%',
    marginTop: spacing.md,
  },
  spacer: {
    height: 10,
  },
  successBlock: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    textAlign: 'center',
  },
  successIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(74, 105, 83, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  emailHighlight: {
    fontFamily: fonts.sans.bold,
    color: colors.primaryText,
  },
  successButtonArea: {
    width: '100%',
    marginTop: spacing.xxl,
  },
});
