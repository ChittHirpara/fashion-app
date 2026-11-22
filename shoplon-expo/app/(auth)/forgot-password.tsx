// Shoplon Expo - Password Recovery Flow (Migrated from Flutter Mockups: Forgot_password, Verification code, Reset password)

import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/theme';
import { AppText } from '../../src/components/AppText';
import { AppButton } from '../../src/components/AppButton';
import { AppInput } from '../../src/components/AppInput';
import { AuthHeader } from '../../src/components/auth/AuthHeader';
import { MessageIcon, LockIcon } from '../../src/components/icons/AuthIcons';
import {
  validateEmail,
  validatePassword,
  validateConfirmPassword,
} from '../../src/utils/validators';

type RecoveryStep = 'request' | 'verify' | 'reset';

export default function ForgotPasswordScreen() {
  const { colors, radii } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [step, setStep] = useState<RecoveryStep>('request');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);

  // OTP State (4 digits)
  const [otp, setOtp] = useState(['1', '2', '3', '4']); // Pre-filled for demo convenience
  const [timerCount, setTimerCount] = useState(30);

  // Reset Password State
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newPasswordError, setNewPasswordError] = useState<string | null>(null);
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);

  // Countdown timer for OTP
  useEffect(() => {
    let interval: any = null;
    if (step === 'verify' && timerCount > 0) {
      interval = setInterval(() => {
        setTimerCount((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [step, timerCount]);

  const handleSendCode = () => {
    const err = validateEmail(email);
    setEmailError(err);
    if (!err) {
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        setStep('verify');
        setTimerCount(30);
      }, 500);
    }
  };

  const handleVerifyOtp = () => {
    const code = otp.join('');
    if (code.length < 4) {
      Alert.alert('Incomplete Code', 'Please enter the 4-digit verification code.');
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setStep('reset');
    }, 500);
  };

  const handleSavePassword = () => {
    const passErr = validatePassword(newPassword);
    const confirmErr = validateConfirmPassword(newPassword, confirmPassword);

    setNewPasswordError(passErr);
    setConfirmPasswordError(confirmErr);

    if (!passErr && !confirmErr) {
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        Alert.alert(
          'Password Reset Successful (Demo)',
          'Your password has been reset successfully. You can now log in with your new credentials.',
          [
            {
              text: 'Go to Login',
              onPress: () => router.replace('/(auth)/login'),
            },
          ]
        );
      }, 600);
    }
  };

  const handleBack = () => {
    if (step === 'reset') {
      setStep('verify');
    } else if (step === 'verify') {
      setStep('request');
    } else {
      router.back();
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <AuthHeader onBack={handleBack} />

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* STEP 1: REQUEST CODE */}
        {step === 'request' && (
          <View style={styles.stepContainer}>
            <AppText variant="displayMedium" style={styles.title}>
              Forgot password
            </AppText>
            <AppText
              variant="bodyMedium"
              color={colors.textSecondary}
              style={styles.subtitle}
            >
              Please enter your email address. You will receive a verification code to create a new password.
            </AppText>

            <AppInput
              label="Email address"
              placeholder="Enter your email"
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

            <View style={styles.spacer} />

            <AppButton
              title="Send code"
              variant="elevated"
              loading={isLoading}
              onPress={handleSendCode}
            />
          </View>
        )}

        {/* STEP 2: VERIFICATION CODE */}
        {step === 'verify' && (
          <View style={styles.stepContainer}>
            <AppText variant="displayMedium" style={styles.title}>
              Verification code
            </AppText>
            <AppText
              variant="bodyMedium"
              color={colors.textSecondary}
              style={styles.subtitle}
            >
              Please enter the 4-digit code sent to: {email || 'user@shoplon.com'}
            </AppText>

            {/* OTP Input Boxes */}
            <View style={styles.otpRow}>
              {[0, 1, 2, 3].map((index) => (
                <View
                  key={index}
                  style={[
                    styles.otpBox,
                    {
                      borderColor: otp[index] ? colors.primary : colors.border,
                      backgroundColor: colors.inputBackground,
                      borderRadius: radii.md,
                    },
                  ]}
                >
                  <TextInput
                    style={[styles.otpDigit, { color: colors.text }]}
                    keyboardType="number-pad"
                    maxLength={1}
                    value={otp[index]}
                    onChangeText={(val) => {
                      const next = [...otp];
                      next[index] = val;
                      setOtp(next);
                    }}
                  />
                </View>
              ))}
            </View>

            <View style={styles.resendContainer}>
              {timerCount > 0 ? (
                <AppText variant="bodySmall" color={colors.textMuted}>
                  Resend code in 00:{timerCount < 10 ? `0${timerCount}` : timerCount}
                </AppText>
              ) : (
                <TouchableOpacity onPress={() => setTimerCount(30)}>
                  <AppText variant="buttonSmall" color={colors.primary}>
                    Resend code
                  </AppText>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.spacer} />

            <AppButton
              title="Verify"
              variant="elevated"
              loading={isLoading}
              onPress={handleVerifyOtp}
            />
          </View>
        )}

        {/* STEP 3: RESET NEW PASSWORD */}
        {step === 'reset' && (
          <View style={styles.stepContainer}>
            <AppText variant="displayMedium" style={styles.title}>
              Reset password
            </AppText>
            <AppText
              variant="bodyMedium"
              color={colors.textSecondary}
              style={styles.subtitle}
            >
              Your new password must be at least 8 characters and include at least one special character.
            </AppText>

            <AppInput
              label="New password"
              placeholder="Enter new password"
              value={newPassword}
              onChangeText={(text) => {
                setNewPassword(text);
                if (newPasswordError) setNewPasswordError(null);
              }}
              isPassword
              error={newPasswordError}
              prefixIcon={<LockIcon size={20} color={colors.textMuted} />}
            />

            <AppInput
              label="Confirm password"
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                if (confirmPasswordError) setConfirmPasswordError(null);
              }}
              isPassword
              error={confirmPasswordError}
              prefixIcon={<LockIcon size={20} color={colors.textMuted} />}
            />

            <View style={styles.spacer} />

            <AppButton
              title="Save password"
              variant="elevated"
              loading={isLoading}
              onPress={handleSavePassword}
            />
          </View>
        )}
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
  stepContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 8,
  },
  subtitle: {
    marginBottom: 24,
    lineHeight: 20,
  },
  spacer: {
    height: 32,
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 16,
    paddingHorizontal: 16,
  },
  otpBox: {
    width: 60,
    height: 60,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpDigit: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    width: '100%',
    height: '100%',
  },
  resendContainer: {
    alignItems: 'center',
    marginTop: 12,
  },
});
