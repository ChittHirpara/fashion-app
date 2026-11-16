import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Check,
  ChevronRight,
  CloudSun,
  Eye,
  EyeOff,
  FileText,
  Info,
  Lock,
  LogOut,
  Shield,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useAuth } from '../src/context/AuthContext';
import { apiChangePassword, apiDeleteAccount } from '../src/services/profileService';
import {
  borderRadius,
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  shadows,
  spacing,
} from '../src/theme';

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();

  // Notification Preferences State
  const [dailyReminders, setDailyReminders] = useState<boolean>(true);
  const [weatherAlerts, setWeatherAlerts] = useState<boolean>(true);

  // Change Password Modal State
  const [changePasswordModalVisible, setChangePasswordModalVisible] = useState<boolean>(false);
  const [currentPassword, setCurrentPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showCurrentPassword, setShowCurrentPassword] = useState<boolean>(false);
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [changingPassword, setChangingPassword] = useState<boolean>(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Delete Account Modal State
  const [deleteAccountModalVisible, setDeleteAccountModalVisible] = useState<boolean>(false);
  const [deletePassword, setDeletePassword] = useState<string>('');
  const [showDeletePassword, setShowDeletePassword] = useState<boolean>(false);
  const [deletingAccount, setDeletingAccount] = useState<boolean>(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Legal & Info Modals
  const [aboutModalVisible, setAboutModalVisible] = useState<boolean>(false);
  const [privacyModalVisible, setPrivacyModalVisible] = useState<boolean>(false);
  const [termsModalVisible, setTermsModalVisible] = useState<boolean>(false);

  // Handle Logout
  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you wish to sign out of your ReWear AI atelier session?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              router.replace('/welcome');
            } catch (err) {
              console.warn('[Settings] Logout error:', err);
            }
          },
        },
      ]
    );
  };

  // Handle Change Password Submit
  const handleChangePasswordSubmit = async () => {
    setPasswordError(null);
    if (!currentPassword) {
      setPasswordError('Please provide your current password.');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    try {
      setChangingPassword(true);
      const res = await apiChangePassword(currentPassword, newPassword);
      if (res.success) {
        Alert.alert('Password Updated', 'Your atelier password has been securely updated.');
        setChangePasswordModalVisible(false);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setPasswordError(res.message || 'Failed to update password.');
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to change password.';
      setPasswordError(msg);
    } finally {
      setChangingPassword(false);
    }
  };

  // Handle Delete Account Submit
  const handleDeleteAccountSubmit = async () => {
    setDeleteError(null);
    if (!deletePassword) {
      setDeleteError('Please enter your password to confirm permanent account deletion.');
      return;
    }

    try {
      setDeletingAccount(true);
      const res = await apiDeleteAccount(deletePassword);
      if (res.success) {
        setDeleteAccountModalVisible(false);
        Alert.alert(
          'Account Erased',
          'Your account and all associated wardrobe data have been permanently removed.',
          [
            {
              text: 'OK',
              onPress: async () => {
                await logout();
                router.replace('/welcome');
              },
            },
          ]
        );
      } else {
        setDeleteError(res.message || 'Failed to delete account.');
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.message || err.message || 'Incorrect password or server error.';
      setDeleteError(msg);
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* Top Header */}
      <View style={styles.header}>
        <Pressable
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityLabel="Go back"
        >
          <ArrowLeft size={20} color={colors.primaryText} />
        </Pressable>

        <View style={styles.headerTitleBox}>
          <Text style={styles.headerTitle}>Settings</Text>
          <Text style={styles.headerSubtitle}>ACCOUNT & PREFERENCES</Text>
        </View>

        <View style={styles.headerRightPlaceholder} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.xxl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeIn.duration(400)}>
          {/* USER SUMMARY CARD */}
          {user && (
            <Pressable
              style={styles.userCard}
              onPress={() => router.push('/profile')}
              accessibilityLabel="View profile"
            >
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarInitial}>
                  {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                </Text>
              </View>
              <View style={styles.userInfoCol}>
                <Text style={styles.userName}>{user.fullName}</Text>
                <Text style={styles.userEmail} numberOfLines={1}>
                  {user.email}
                </Text>
                <Text style={styles.userTier}>REWEAR ATELIER MEMBER</Text>
              </View>
              <ChevronRight size={18} color={colors.secondaryText} />
            </Pressable>
          )}

          {/* SECTION 1: ACCOUNT ACTIONS */}
          <View style={styles.section}>
            <Text style={styles.sectionHeaderTitle}>ACCOUNT ACTIONS</Text>

            <View style={styles.menuCard}>
              {/* Edit Profile */}
              <Pressable
                style={styles.menuRow}
                onPress={() => router.push('/profile')}
              >
                <View style={styles.iconCircle}>
                  <User size={16} color={colors.primaryText} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuItemTitle}>Personal Profile</Text>
                  <Text style={styles.menuItemSubtitle}>Name, avatar & fashion style tags</Text>
                </View>
                <ChevronRight size={16} color={colors.secondaryText} />
              </Pressable>

              <View style={styles.divider} />

              {/* Change Password */}
              <Pressable
                style={styles.menuRow}
                onPress={() => {
                  setPasswordError(null);
                  setCurrentPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                  setChangePasswordModalVisible(true);
                }}
              >
                <View style={styles.iconCircle}>
                  <Lock size={16} color={colors.primaryText} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuItemTitle}>Change Password</Text>
                  <Text style={styles.menuItemSubtitle}>Update your account security key</Text>
                </View>
                <ChevronRight size={16} color={colors.secondaryText} />
              </Pressable>

              <View style={styles.divider} />

              {/* Sign Out */}
              <Pressable style={styles.menuRow} onPress={handleLogout}>
                <View style={[styles.iconCircle, { backgroundColor: '#F0ECE1' }]}>
                  <LogOut size={16} color={colors.primaryText} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuItemTitle}>Sign Out</Text>
                  <Text style={styles.menuItemSubtitle}>End active session on this device</Text>
                </View>
                <ChevronRight size={16} color={colors.secondaryText} />
              </Pressable>

              <View style={styles.divider} />

              {/* Delete Account */}
              <Pressable
                style={styles.menuRow}
                onPress={() => {
                  setDeleteError(null);
                  setDeletePassword('');
                  setDeleteAccountModalVisible(true);
                }}
              >
                <View style={[styles.iconCircle, { backgroundColor: '#FBEBEB' }]}>
                  <Trash2 size={16} color={colors.error} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={[styles.menuItemTitle, { color: colors.error }]}>
                    Delete Account
                  </Text>
                  <Text style={styles.menuItemSubtitle}>
                    Permanently purge wardrobe, outfits & history
                  </Text>
                </View>
                <ChevronRight size={16} color={colors.error} />
              </Pressable>
            </View>
          </View>

          {/* SECTION 2: PREFERENCES & ENVIRONMENT */}
          <View style={styles.section}>
            <Text style={styles.sectionHeaderTitle}>PREFERENCES & ENVIRONMENT</Text>

            <View style={styles.menuCard}>
              {/* Style Preferences Link */}
              <Pressable
                style={styles.menuRow}
                onPress={() => router.push('/profile')}
              >
                <View style={styles.iconCircle}>
                  <Sparkles size={16} color={colors.accentDark} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuItemTitle}>Style & Aesthetic Identity</Text>
                  <Text style={styles.menuItemSubtitle}>
                    {user?.stylePreferences?.join(', ') || 'Configure capsule preferences'}
                  </Text>
                </View>
                <ChevronRight size={16} color={colors.secondaryText} />
              </Pressable>

              <View style={styles.divider} />

              {/* Weather & Climate Location Link */}
              <Pressable
                style={styles.menuRow}
                onPress={() => router.push('/weather-style')}
              >
                <View style={styles.iconCircle}>
                  <CloudSun size={16} color={colors.accentDark} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuItemTitle}>Weather & Climate Styling</Text>
                  <Text style={styles.menuItemSubtitle}>
                    Real-time meteorological wardrobe coordination
                  </Text>
                </View>
                <ChevronRight size={16} color={colors.secondaryText} />
              </Pressable>

              <View style={styles.divider} />

              {/* Daily Outfit Suggestions Notification */}
              <View style={styles.menuRowToggle}>
                <View style={styles.iconCircle}>
                  <Bell size={16} color={colors.primaryText} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuItemTitle}>Daily Outfit Reminders</Text>
                  <Text style={styles.menuItemSubtitle}>Morning curated styling alerts</Text>
                </View>
                <Switch
                  value={dailyReminders}
                  onValueChange={setDailyReminders}
                  trackColor={{ false: colors.secondaryBackground, true: colors.accent }}
                  thumbColor={Platform.OS === 'android' ? colors.white : undefined}
                />
              </View>

              <View style={styles.divider} />

              {/* Weather Adaptation Alerts Toggle */}
              <View style={styles.menuRowToggle}>
                <View style={styles.iconCircle}>
                  <CloudSun size={16} color={colors.primaryText} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuItemTitle}>Weather Shift Alerts</Text>
                  <Text style={styles.menuItemSubtitle}>Sudden rain or cold layer nudges</Text>
                </View>
                <Switch
                  value={weatherAlerts}
                  onValueChange={setWeatherAlerts}
                  trackColor={{ false: colors.secondaryBackground, true: colors.accent }}
                  thumbColor={Platform.OS === 'android' ? colors.white : undefined}
                />
              </View>
            </View>
          </View>

          {/* SECTION 3: APPLICATION & LEGAL */}
          <View style={styles.section}>
            <Text style={styles.sectionHeaderTitle}>APPLICATION & LEGAL</Text>

            <View style={styles.menuCard}>
              {/* About ReWear AI */}
              <Pressable
                style={styles.menuRow}
                onPress={() => setAboutModalVisible(true)}
              >
                <View style={styles.iconCircle}>
                  <Info size={16} color={colors.primaryText} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuItemTitle}>About ReWear AI</Text>
                  <Text style={styles.menuItemSubtitle}>
                    Philosophy, craftsmanship & version
                  </Text>
                </View>
                <ChevronRight size={16} color={colors.secondaryText} />
              </Pressable>

              <View style={styles.divider} />

              {/* Privacy Policy */}
              <Pressable
                style={styles.menuRow}
                onPress={() => setPrivacyModalVisible(true)}
              >
                <View style={styles.iconCircle}>
                  <Shield size={16} color={colors.primaryText} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuItemTitle}>Privacy & Data Protection</Text>
                  <Text style={styles.menuItemSubtitle}>Confidential wardrobe encryption</Text>
                </View>
                <ChevronRight size={16} color={colors.secondaryText} />
              </Pressable>

              <View style={styles.divider} />

              {/* Terms of Service */}
              <Pressable
                style={styles.menuRow}
                onPress={() => setTermsModalVisible(true)}
              >
                <View style={styles.iconCircle}>
                  <FileText size={16} color={colors.primaryText} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuItemTitle}>Terms of Service</Text>
                  <Text style={styles.menuItemSubtitle}>Atelier service agreements</Text>
                </View>
                <ChevronRight size={16} color={colors.secondaryText} />
              </Pressable>
            </View>
          </View>

          {/* FOOTER VERSION BADGE */}
          <View style={styles.footerContainer}>
            <Text style={styles.footerBrand}>REWEAR AI ATELIER</Text>
            <Text style={styles.footerTagline}>Style more. Buy less. Wear better.</Text>
            <Text style={styles.footerVersion}>Version 1.0.0 (Production Release)</Text>
          </View>
        </Animated.View>
      </ScrollView>

      {/* MODAL 1: CHANGE PASSWORD */}
      <Modal
        visible={changePasswordModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setChangePasswordModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalHeader}>
            <Pressable
              style={styles.modalCloseBtn}
              onPress={() => setChangePasswordModalVisible(false)}
            >
              <X size={20} color={colors.primaryText} />
            </Pressable>
            <Text style={styles.modalHeaderTitle}>Change Password</Text>
            <View style={{ width: 36 }} />
          </View>

          <ScrollView style={styles.modalScrollView} contentContainerStyle={styles.modalBody}>
            <Text style={styles.modalSectionIntro}>
              Create a secure password with at least 6 characters. You will need your current
              password to confirm this update.
            </Text>

            {passwordError && (
              <View style={styles.errorAlert}>
                <AlertTriangle size={15} color={colors.error} style={{ marginRight: 6 }} />
                <Text style={styles.errorAlertText}>{passwordError}</Text>
              </View>
            )}

            {/* Current Password */}
            <View style={styles.fieldBox}>
              <Text style={styles.fieldLabel}>CURRENT PASSWORD *</Text>
              <View style={styles.passwordInputWrap}>
                <TextInput
                  style={styles.passwordInput}
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  placeholder="Enter existing password"
                  placeholderTextColor={colors.secondaryText}
                  secureTextEntry={!showCurrentPassword}
                  autoCapitalize="none"
                />
                <Pressable
                  onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                  style={styles.eyeBtn}
                >
                  {showCurrentPassword ? (
                    <EyeOff size={16} color={colors.secondaryText} />
                  ) : (
                    <Eye size={16} color={colors.secondaryText} />
                  )}
                </Pressable>
              </View>
            </View>

            {/* New Password */}
            <View style={styles.fieldBox}>
              <Text style={styles.fieldLabel}>NEW PASSWORD *</Text>
              <View style={styles.passwordInputWrap}>
                <TextInput
                  style={styles.passwordInput}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="At least 6 characters"
                  placeholderTextColor={colors.secondaryText}
                  secureTextEntry={!showNewPassword}
                  autoCapitalize="none"
                />
                <Pressable
                  onPress={() => setShowNewPassword(!showNewPassword)}
                  style={styles.eyeBtn}
                >
                  {showNewPassword ? (
                    <EyeOff size={16} color={colors.secondaryText} />
                  ) : (
                    <Eye size={16} color={colors.secondaryText} />
                  )}
                </Pressable>
              </View>
            </View>

            {/* Confirm New Password */}
            <View style={styles.fieldBox}>
              <Text style={styles.fieldLabel}>CONFIRM NEW PASSWORD *</Text>
              <View style={styles.passwordInputWrap}>
                <TextInput
                  style={styles.passwordInput}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Re-type new password"
                  placeholderTextColor={colors.secondaryText}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                />
                <Pressable
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={styles.eyeBtn}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={16} color={colors.secondaryText} />
                  ) : (
                    <Eye size={16} color={colors.secondaryText} />
                  )}
                </Pressable>
              </View>
            </View>

            <Pressable
              style={[styles.primaryActionBtn, changingPassword && { opacity: 0.6 }]}
              onPress={handleChangePasswordSubmit}
              disabled={changingPassword}
            >
              {changingPassword ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <>
                  <Check size={16} color={colors.white} style={{ marginRight: 6 }} />
                  <Text style={styles.primaryActionBtnText}>Update Password</Text>
                </>
              )}
            </Pressable>
          </ScrollView>
        </View>
      </Modal>

      {/* MODAL 2: DELETE ACCOUNT (DANGER) */}
      <Modal
        visible={deleteAccountModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setDeleteAccountModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalHeader}>
            <Pressable
              style={styles.modalCloseBtn}
              onPress={() => setDeleteAccountModalVisible(false)}
            >
              <X size={20} color={colors.primaryText} />
            </Pressable>
            <Text style={[styles.modalHeaderTitle, { color: colors.error }]}>Delete Account</Text>
            <View style={{ width: 36 }} />
          </View>

          <ScrollView style={styles.modalScrollView} contentContainerStyle={styles.modalBody}>
            <View style={styles.dangerNoticeBox}>
              <AlertTriangle size={24} color={colors.error} style={{ marginBottom: 8 }} />
              <Text style={styles.dangerNoticeTitle}>Irreversible Action</Text>
              <Text style={styles.dangerNoticeBody}>
                Deleting your account will permanently purge all your wardrobe items, AI-styled
                outfits, outfit calendar schedules, and stylist conversation history. This action
                cannot be undone.
              </Text>
            </View>

            {deleteError && (
              <View style={styles.errorAlert}>
                <AlertTriangle size={15} color={colors.error} style={{ marginRight: 6 }} />
                <Text style={styles.errorAlertText}>{deleteError}</Text>
              </View>
            )}

            <View style={styles.fieldBox}>
              <Text style={styles.fieldLabel}>CONFIRM WITH YOUR PASSWORD *</Text>
              <View style={styles.passwordInputWrap}>
                <TextInput
                  style={styles.passwordInput}
                  value={deletePassword}
                  onChangeText={setDeletePassword}
                  placeholder="Enter your current password"
                  placeholderTextColor={colors.secondaryText}
                  secureTextEntry={!showDeletePassword}
                  autoCapitalize="none"
                />
                <Pressable
                  onPress={() => setShowDeletePassword(!showDeletePassword)}
                  style={styles.eyeBtn}
                >
                  {showDeletePassword ? (
                    <EyeOff size={16} color={colors.secondaryText} />
                  ) : (
                    <Eye size={16} color={colors.secondaryText} />
                  )}
                </Pressable>
              </View>
            </View>

            <Pressable
              style={[styles.dangerActionBtn, deletingAccount && { opacity: 0.6 }]}
              onPress={handleDeleteAccountSubmit}
              disabled={deletingAccount}
            >
              {deletingAccount ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <>
                  <Trash2 size={16} color={colors.white} style={{ marginRight: 6 }} />
                  <Text style={styles.dangerActionBtnText}>Permanently Delete Account</Text>
                </>
              )}
            </Pressable>

            <Pressable
              style={styles.cancelBtn}
              onPress={() => setDeleteAccountModalVisible(false)}
            >
              <Text style={styles.cancelBtnText}>Keep My Account</Text>
            </Pressable>
          </ScrollView>
        </View>
      </Modal>

      {/* MODAL 3: ABOUT REWEAR AI */}
      <Modal
        visible={aboutModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setAboutModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalHeader}>
            <Pressable style={styles.modalCloseBtn} onPress={() => setAboutModalVisible(false)}>
              <X size={20} color={colors.primaryText} />
            </Pressable>
            <Text style={styles.modalHeaderTitle}>About ReWear AI</Text>
            <View style={{ width: 36 }} />
          </View>

          <ScrollView style={styles.modalScrollView} contentContainerStyle={styles.modalBody}>
            <View style={styles.legalSection}>
              <Text style={styles.legalKicker}>OUR MANIFESTO</Text>
              <Text style={styles.legalHeadline}>Style more. Buy less. Wear better.</Text>
              <Text style={styles.legalParagraph}>
                ReWear AI is an editorial-grade fashion intelligence application engineered to
                reignite the potential of the wardrobe you already possess. Rather than nudging
                incessant consumerism, ReWear blends luxury fashion styling principles with
                state-of-the-art AI to curate impeccable ensembles from your existing pieces.
              </Text>
              <Text style={styles.legalParagraph}>
                From weather-calibrated styling and high-resolution capsule rotation tracking to
                conversational AI personal stylist advice powered by Gemini, ReWear AI ensures every
                garment in your collection receives the spotlight it deserves.
              </Text>
              <View style={styles.legalMetaBox}>
                <Text style={styles.legalMetaText}>Engineered with Expo SDK & React Native</Text>
                <Text style={styles.legalMetaText}>AI Engine: Gemini Pro Fashion Edition</Text>
                <Text style={styles.legalMetaText}>Platform: ReWear Production Atelier 1.0.0</Text>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* MODAL 4: PRIVACY POLICY */}
      <Modal
        visible={privacyModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setPrivacyModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalHeader}>
            <Pressable style={styles.modalCloseBtn} onPress={() => setPrivacyModalVisible(false)}>
              <X size={20} color={colors.primaryText} />
            </Pressable>
            <Text style={styles.modalHeaderTitle}>Privacy Policy</Text>
            <View style={{ width: 36 }} />
          </View>

          <ScrollView style={styles.modalScrollView} contentContainerStyle={styles.modalBody}>
            <View style={styles.legalSection}>
              <Text style={styles.legalKicker}>CONFIDENTIALITY & ARCHIVE SECURITY</Text>
              <Text style={styles.legalHeadline}>Your digital wardrobe is exclusively yours.</Text>
              <Text style={styles.legalParagraph}>
                At ReWear AI, privacy is treated with the highest editorial standard. Your wardrobe
                photographs, clothing metadata, personal preferences, and calendar logs are stored
                with encrypted protection and accessed solely to curate your styling suggestions.
              </Text>
              <Text style={styles.legalParagraph}>
                We never monetize, auction, or distribute your personal wardrobe scans or imagery to
                third-party advertisers. All AI analysis requests are conducted through isolated,
                authenticated sessions.
              </Text>
              <Text style={styles.legalParagraph}>
                You retain full sovereign rights to your digital archive. Requesting account deletion
                instantly purges all wardrobe pieces, photos, outfits, and conversation records
                across all database tiers.
              </Text>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* MODAL 5: TERMS OF SERVICE */}
      <Modal
        visible={termsModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setTermsModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalHeader}>
            <Pressable style={styles.modalCloseBtn} onPress={() => setTermsModalVisible(false)}>
              <X size={20} color={colors.primaryText} />
            </Pressable>
            <Text style={styles.modalHeaderTitle}>Terms of Service</Text>
            <View style={{ width: 36 }} />
          </View>

          <ScrollView style={styles.modalScrollView} contentContainerStyle={styles.modalBody}>
            <View style={styles.legalSection}>
              <Text style={styles.legalKicker}>SERVICE AGREEMENT</Text>
              <Text style={styles.legalHeadline}>Atelier membership & usage guidelines.</Text>
              <Text style={styles.legalParagraph}>
                By accessing ReWear AI, you agree to utilize the platform for personal wardrobe
                management, creative ensemble discovery, and private styling guidance.
              </Text>
              <Text style={styles.legalParagraph}>
                Styling insights, weather recommendations, and AI color palette combinations are
                curated recommendations intended for aesthetic and lifestyle inspiration.
              </Text>
              <Text style={styles.legalParagraph}>
                Users agree not to upload harmful, offensive, or infringing imagery to their
                wardrobe catalog. We reserve the right to suspend accounts that violate our
                operational security policies.
              </Text>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerTitleBox: {
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: fonts.serif.semiBold,
    fontSize: fontSizes.h2,
    color: colors.primaryText,
    letterSpacing: letterSpacing.tight,
  },
  headerSubtitle: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.editorial,
    marginTop: 2,
  },
  headerRightPlaceholder: {
    width: 38,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarInitial: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h3,
    color: colors.white,
  },
  userInfoCol: {
    flex: 1,
  },
  userName: {
    fontFamily: fonts.serif.medium,
    fontSize: fontSizes.bodyLarge,
    color: colors.primaryText,
  },
  userEmail: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    marginTop: 2,
  },
  userTier: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.overline,
    color: colors.accentDark,
    letterSpacing: letterSpacing.wide,
    marginTop: 4,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionHeaderTitle: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.wide,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  menuCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadows.sm,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  menuRowToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  menuTextCol: {
    flex: 1,
  },
  menuItemTitle: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.body,
    color: colors.primaryText,
  },
  menuItemSubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 58,
  },
  footerContainer: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  footerBrand: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.body,
    color: colors.primaryText,
    letterSpacing: letterSpacing.editorial,
  },
  footerTagline: {
    fontFamily: fonts.serif.italic,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    marginTop: 4,
  },
  footerVersion: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.overline,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.wide,
    marginTop: 6,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
  },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalHeaderTitle: {
    fontFamily: fonts.serif.semiBold,
    fontSize: fontSizes.h3,
    color: colors.primaryText,
  },
  modalScrollView: {
    flex: 1,
  },
  modalBody: {
    padding: spacing.xl,
  },
  modalSectionIntro: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.body,
    color: colors.secondaryText,
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  errorAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDECEC',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  errorAlertText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.error,
    flex: 1,
  },
  fieldBox: {
    marginBottom: spacing.lg,
  },
  fieldLabel: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.overline,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.wide,
    marginBottom: spacing.xs,
  },
  passwordInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
  },
  passwordInput: {
    flex: 1,
    height: 48,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.body,
    color: colors.primaryText,
  },
  eyeBtn: {
    padding: spacing.xs,
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryText,
    height: 50,
    borderRadius: borderRadius.md,
    marginTop: spacing.md,
  },
  primaryActionBtnText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.body,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },
  dangerNoticeBox: {
    backgroundColor: '#FDECEC',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: '#F5C6CB',
  },
  dangerNoticeTitle: {
    fontFamily: fonts.serif.semiBold,
    fontSize: fontSizes.bodyLarge,
    color: colors.error,
    marginBottom: spacing.xs,
  },
  dangerNoticeBody: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
    textAlign: 'center',
    lineHeight: 18,
  },
  dangerActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.error,
    height: 50,
    borderRadius: borderRadius.md,
    marginTop: spacing.md,
  },
  dangerActionBtnText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.body,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },
  cancelBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    marginTop: spacing.md,
  },
  cancelBtnText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.body,
    color: colors.secondaryText,
  },
  legalSection: {
    paddingVertical: spacing.sm,
  },
  legalKicker: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.overline,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
    marginBottom: spacing.xs,
  },
  legalHeadline: {
    fontFamily: fonts.serif.semiBold,
    fontSize: fontSizes.h2,
    color: colors.primaryText,
    marginBottom: spacing.md,
  },
  legalParagraph: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.body,
    color: colors.secondaryText,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  legalMetaBox: {
    marginTop: spacing.xl,
    padding: spacing.md,
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  legalMetaText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    marginVertical: 2,
  },
});
