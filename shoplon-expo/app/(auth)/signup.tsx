// Shoplon Expo - Sign Up Screen (Migrated from Flutter SignUpScreen)

import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/theme';
import { useAuth } from '../../src/context/AuthContext';
import { AppText } from '../../src/components/AppText';
import { AppButton } from '../../src/components/AppButton';
import { AppInput } from '../../src/components/AppInput';
import { AuthIllustration } from '../../src/components/auth/AuthIllustration';
import { AuthCheckbox } from '../../src/components/auth/AuthCheckbox';
import { MessageIcon, LockIcon } from '../../src/components/icons/AuthIcons';
import { validateEmail, validatePassword } from '../../src/utils/validators';

export default function SignUpScreen() {
  const { colors } = useTheme();
  const { login } = useAuth();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [termsError, setTermsError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSignUp = async () => {
    const emailErr = validateEmail(email);
    const passErr = validatePassword(password);
    const termsErr = !agreeTerms ? 'You must agree to the terms to continue' : null;

    setEmailError(emailErr);
    setPasswordError(passErr);
    setTermsError(termsErr);

    if (!emailErr && !passErr && !termsErr) {
      setIsLoading(true);
      await login(email);
      setTimeout(() => {
        setIsLoading(false);
        router.replace('/(tabs)');
      }, 500);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Top Hero Banner Illustration */}
        <AuthIllustration type="signUp" heightPercentage={0.32} />

        <View style={styles.formContainer}>
          {/* Header Typography */}
          <AppText variant="displayMedium" style={styles.title}>
            Let’s get started!
          </AppText>
          <AppText
            variant="bodyMedium"
            color={colors.textSecondary}
            style={styles.subtitle}
          >
            Please enter your valid data in order to create an account.
          </AppText>

          {/* Email Form Field */}
          <AppInput
            placeholder="Email address"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (emailError) setEmailError(null);
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            error={emailError}
            prefixIcon={<MessageIcon size={22} color={colors.textMuted} />}
          />

          {/* Password Form Field */}
          <AppInput
            placeholder="Password"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (passwordError) setPasswordError(null);
            }}
            isPassword
            error={passwordError}
            prefixIcon={<LockIcon size={20} color={colors.textMuted} />}
          />

          {/* Terms & Conditions Checkbox */}
          <AuthCheckbox
            checked={agreeTerms}
            onToggle={() => {
              setAgreeTerms((prev) => !prev);
              if (termsError) setTermsError(null);
            }}
            onTermsPress={() =>
              Alert.alert('Terms of Service', 'Standard Shoplon Terms of Service demo modal.')
            }
            onPrivacyPress={() =>
              Alert.alert('Privacy Policy', 'Standard Shoplon Privacy Policy demo modal.')
            }
          />

          {termsError && (
            <AppText variant="caption" color={colors.error} style={styles.termsError}>
              {termsError}
            </AppText>
          )}

          {/* Dynamic Spacer */}
          <View style={styles.dynamicSpacer} />

          {/* Sign Up Submit CTA */}
          <AppButton
            title="Continue"
            variant="elevated"
            loading={isLoading}
            onPress={handleSignUp}
          />

          {/* Login Navigation Row */}
          <View style={styles.loginRow}>
            <AppText variant="bodyMedium" color={colors.textSecondary}>
              Do you have an account?{' '}
            </AppText>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push('/(auth)/login')}
            >
              <AppText variant="buttonSmall" color={colors.primary}>
                Log in
              </AppText>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  formContainer: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 8,
  },
  subtitle: {
    marginBottom: 20,
    lineHeight: 20,
  },
  termsError: {
    marginTop: -4,
    marginBottom: 12,
  },
  dynamicSpacer: {
    height: 24,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
});
