// Shoplon Expo - Login Screen (Migrated from Flutter LoginScreen)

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
import { MessageIcon, LockIcon } from '../../src/components/icons/AuthIcons';
import { validateEmail, validatePassword } from '../../src/utils/validators';

export default function LoginScreen() {
  const { colors } = useTheme();
  const { login } = useAuth();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    const emailErr = validateEmail(email);
    const passErr = validatePassword(password);

    setEmailError(emailErr);
    setPasswordError(passErr);

    if (!emailErr && !passErr) {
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
        <AuthIllustration type="login" heightPercentage={0.32} />

        <View style={styles.formContainer}>
          {/* Header Typography */}
          <AppText variant="displayMedium" style={styles.title}>
            Welcome back!
          </AppText>
          <AppText
            variant="bodyMedium"
            color={colors.textSecondary}
            style={styles.subtitle}
          >
            Log in with your data that you entered during your registration.
          </AppText>

          {/* Form Fields */}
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

          {/* Forgot Password Link */}
          <View style={styles.forgotPasswordContainer}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push('/(auth)/forgot-password')}
              style={styles.forgotPasswordButton}
            >
              <AppText variant="buttonSmall" color={colors.primary}>
                Forgot password
              </AppText>
            </TouchableOpacity>
          </View>

          {/* Spacer */}
          <View style={styles.dynamicSpacer} />

          {/* Login Submit CTA */}
          <AppButton
            title="Log in"
            variant="elevated"
            loading={isLoading}
            onPress={handleLogin}
          />

          {/* Sign Up Navigation Row */}
          <View style={styles.signupRow}>
            <AppText variant="bodyMedium" color={colors.textSecondary}>
              Don't have an account?{' '}
            </AppText>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push('/(auth)/signup')}
            >
              <AppText variant="buttonSmall" color={colors.primary}>
                Sign up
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
  forgotPasswordContainer: {
    alignItems: 'center',
    marginVertical: 8,
  },
  forgotPasswordButton: {
    padding: 6,
  },
  dynamicSpacer: {
    height: 32,
  },
  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
});
