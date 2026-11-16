import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import {
  ArrowLeft,
  Camera,
  Check,
  ChevronRight,
  Edit3,
  Heart,
  LogOut,
  Mail,
  Palette,
  Settings,
  Shield,
  Shirt,
  Sparkles,
  Tag,
  User as UserIcon,
  X,
} from 'lucide-react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import {
  apiGetUserProfile,
  apiUpdateAuthProfile,
  apiUpdateUserFashionPreferences,
} from '../src/services/profileService';
import { useAuth } from '../src/context/AuthContext';
import { User } from '../src/types/auth';
import {
  borderRadius,
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  shadows,
  spacing,
} from '../src/theme';

const ALL_STYLES = [
  'Minimalist',
  'Old Money',
  'Streetwear',
  'Casual',
  'Smart Casual',
  'Formal',
  'Ethnic',
  'Quiet Luxury',
];

const ALL_COLORS = [
  'Black',
  'White',
  'Beige',
  'Cream',
  'Navy',
  'Grey',
  'Olive',
  'Brown',
  'Burgundy',
  'Camel',
];

const ALL_OCCASIONS = [
  'Everyday',
  'Office',
  'Date',
  'Party',
  'Travel',
  'Formal Event',
  'Wedding',
  'College',
];

const DEPARTMENTS = ['Women', 'Men', 'Unisex'];

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user: authUser, refreshUser } = useAuth();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Preference Edit State
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('Women');
  const [savingPrefs, setSavingPrefs] = useState<boolean>(false);
  const [prefsDirty, setPrefsDirty] = useState<boolean>(false);

  // Edit Name & Avatar Modal State
  const [editModalVisible, setEditModalVisible] = useState<boolean>(false);
  const [editName, setEditName] = useState<string>('');
  const [savingProfile, setSavingProfile] = useState<boolean>(false);

  const fetchProfile = useCallback(async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoading(true);
      const res = await apiGetUserProfile();
      if (res.success && res.user) {
        setUser(res.user);
        setSelectedStyles(res.user.stylePreferences || []);
        setSelectedColors(res.user.favoriteColors || []);
        setSelectedOccasions(res.user.preferredOccasions || []);
        setSelectedDepartment(res.user.fashionPreferences || 'Women');
        setEditName(res.user.fullName || '');
      }
    } catch (err) {
      console.warn('[Profile] Error loading profile:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchProfile(false);
    }, [fetchProfile])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchProfile(true);
  };

  // Toggle selection helpers
  const toggleStyle = (style: string) => {
    setSelectedStyles((prev) =>
      prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style]
    );
    setPrefsDirty(true);
  };

  const toggleColor = (color: string) => {
    setSelectedColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
    );
    setPrefsDirty(true);
  };

  const toggleOccasion = (occ: string) => {
    setSelectedOccasions((prev) =>
      prev.includes(occ) ? prev.filter((o) => o !== occ) : [...prev, occ]
    );
    setPrefsDirty(true);
  };

  const selectDepartment = (dept: string) => {
    setSelectedDepartment(dept);
    setPrefsDirty(true);
  };

  // Save fashion preferences to MongoDB
  const handleSavePreferences = async () => {
    try {
      setSavingPrefs(true);
      const res = await apiUpdateUserFashionPreferences({
        stylePreferences: selectedStyles,
        favoriteColors: selectedColors,
        preferredOccasions: selectedOccasions,
        fashionPreferences: selectedDepartment as any,
      });

      if (res.success) {
        setUser(res.user);
        refreshUser();
        setPrefsDirty(false);
        Alert.alert('Preferences Saved', 'Your personal fashion profile has been updated.');
      }
    } catch (err: any) {
      Alert.alert('Save Failed', err.message || 'Could not update preferences');
    } finally {
      setSavingPrefs(false);
    }
  };

  // Pick profile picture from device gallery
  const handlePickAvatar = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Photo Library Access',
          'Please allow access to your photos to upload a custom profile portrait.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const localUri = result.assets[0].uri;
        setSavingProfile(true);

        // Update profile picture
        const res = await apiUpdateAuthProfile({
          profileImage: localUri,
        });

        if (res.success) {
          setUser(res.user);
          refreshUser();
          Alert.alert('Portrait Updated', 'Your profile photograph has been updated.');
        }
      }
    } catch (err: any) {
      console.warn('[Profile] Avatar picking error:', err);
      Alert.alert('Upload Error', 'Could not upload portrait.');
    } finally {
      setSavingProfile(false);
    }
  };

  // Save Name Edit
  const handleSaveNameEdit = async () => {
    if (!editName.trim()) {
      Alert.alert('Name Required', 'Please enter your full name.');
      return;
    }

    try {
      setSavingProfile(true);
      const res = await apiUpdateAuthProfile({
        fullName: editName.trim(),
      });

      if (res.success) {
        setUser(res.user);
        refreshUser();
        setEditModalVisible(false);
        Alert.alert('Profile Saved', 'Your name has been updated.');
      }
    } catch (err: any) {
      Alert.alert('Update Failed', err.message || 'Could not update name');
    } finally {
      setSavingProfile(false);
    }
  };

  const memberSinceYear = user?.createdAt
    ? new Date(user.createdAt).getFullYear()
    : '2026';

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + spacing.sm, paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.accent}
          />
        }
      >
        {/* Top Navigation Bar */}
        <View style={styles.topBar}>
          <Pressable
            style={styles.navCircleBtn}
            onPress={() => router.back()}
            accessibilityLabel="Back"
          >
            <ArrowLeft size={20} color={colors.primaryText} />
          </Pressable>

          <View style={styles.topRightActions}>
            <Pressable
              style={styles.insightsPill}
              onPress={() => router.push('/insights')}
            >
              <Sparkles size={13} color={colors.accentDark} style={{ marginRight: 4 }} />
              <Text style={styles.insightsPillText}>Insights</Text>
            </Pressable>

            <Pressable
              style={styles.navCircleBtn}
              onPress={() => router.push('/settings')}
              accessibilityLabel="Settings"
            >
              <Settings size={18} color={colors.primaryText} />
            </Pressable>
          </View>
        </View>

        {/* Loading Spinner */}
        {loading && !refreshing && (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={colors.accent} />
            <Text style={styles.loadingText}>Retrieving style profile...</Text>
          </View>
        )}

        {!loading && user && (
          <Animated.View entering={FadeIn.duration(400)}>
            {/* Hero Profile Card */}
            <View style={styles.heroCard}>
              <View style={styles.avatarWrapper}>
                {user.profileImage ? (
                  <Image source={{ uri: user.profileImage }} style={styles.avatarImage} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Text style={styles.avatarInitials}>
                      {user.fullName
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .toUpperCase()
                        .slice(0, 2) || 'RA'}
                    </Text>
                  </View>
                )}

                <Pressable
                  style={styles.avatarEditBadge}
                  onPress={handlePickAvatar}
                  accessibilityLabel="Change profile picture"
                >
                  <Camera size={13} color={colors.white} />
                </Pressable>
              </View>

              <View style={styles.heroInfoCol}>
                <View style={styles.nameRow}>
                  <Text style={styles.heroName}>{user.fullName}</Text>
                  <Pressable
                    style={styles.editNameBtn}
                    onPress={() => setEditModalVisible(true)}
                  >
                    <Edit3 size={14} color={colors.secondaryText} />
                  </Pressable>
                </View>

                <View style={styles.emailRow}>
                  <Mail size={12} color={colors.secondaryText} style={{ marginRight: 4 }} />
                  <Text style={styles.heroEmail} numberOfLines={1}>
                    {user.email}
                  </Text>
                </View>

                <Text style={styles.memberSinceText}>
                  MEMBER SINCE {memberSinceYear} • REWEAR ARCHIVE
                </Text>
              </View>
            </View>

            {/* Quick Links Banner to Insights & Planner */}
            <Pressable
              style={styles.insightsBanner}
              onPress={() => router.push('/insights')}
            >
              <View style={styles.insightsBannerLeft}>
                <Sparkles size={16} color={colors.accentDark} style={{ marginRight: 8 }} />
                <View>
                  <Text style={styles.insightsBannerTitle}>View Capsule Analytics</Text>
                  <Text style={styles.insightsBannerSub}>
                    Check rotation efficiency, top colors & utilization
                  </Text>
                </View>
              </View>
              <ChevronRight size={16} color={colors.accentDark} />
            </Pressable>

            {/* FASHION PREFERENCES FORM */}
            <View style={styles.preferencesCard}>
              <View style={styles.prefSectionHeader}>
                <Text style={styles.prefKicker}>STYLE IDENTITY</Text>
                <Text style={styles.prefTitle}>Aesthetic Preferences</Text>
                <Text style={styles.prefDescription}>
                  These styles directly guide AI outfit generation and stylist recommendations.
                </Text>
              </View>

              {/* Styles Chips */}
              <View style={styles.chipsWrap}>
                {ALL_STYLES.map((style) => {
                  const isSelected = selectedStyles.includes(style);
                  return (
                    <Pressable
                      key={style}
                      style={[
                        styles.prefChip,
                        isSelected && styles.prefChipSelected,
                      ]}
                      onPress={() => toggleStyle(style)}
                    >
                      <Text
                        style={[
                          styles.prefChipText,
                          isSelected && styles.prefChipTextSelected,
                        ]}
                      >
                        {style}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Department Selector */}
              <View style={styles.subSection}>
                <Text style={styles.subSectionTitle}>FASHION DEPARTMENT</Text>
                <View style={styles.chipsWrap}>
                  {DEPARTMENTS.map((dept) => {
                    const isSelected = selectedDepartment === dept;
                    return (
                      <Pressable
                        key={dept}
                        style={[
                          styles.prefChip,
                          isSelected && styles.prefChipSelected,
                        ]}
                        onPress={() => selectDepartment(dept)}
                      >
                        <Text
                          style={[
                            styles.prefChipText,
                            isSelected && styles.prefChipTextSelected,
                          ]}
                        >
                          {dept}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Signature Colors */}
              <View style={styles.subSection}>
                <Text style={styles.subSectionTitle}>SIGNATURE COLOR PALETTE</Text>
                <View style={styles.chipsWrap}>
                  {ALL_COLORS.map((color) => {
                    const isSelected = selectedColors.includes(color);
                    return (
                      <Pressable
                        key={color}
                        style={[
                          styles.prefChip,
                          isSelected && styles.prefChipSelected,
                        ]}
                        onPress={() => toggleColor(color)}
                      >
                        <Text
                          style={[
                            styles.prefChipText,
                            isSelected && styles.prefChipTextSelected,
                          ]}
                        >
                          {color}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Preferred Occasions */}
              <View style={styles.subSection}>
                <Text style={styles.subSectionTitle}>PREFERRED OCCASIONS</Text>
                <View style={styles.chipsWrap}>
                  {ALL_OCCASIONS.map((occ) => {
                    const isSelected = selectedOccasions.includes(occ);
                    return (
                      <Pressable
                        key={occ}
                        style={[
                          styles.prefChip,
                          isSelected && styles.prefChipSelected,
                        ]}
                        onPress={() => toggleOccasion(occ)}
                      >
                        <Text
                          style={[
                            styles.prefChipText,
                            isSelected && styles.prefChipTextSelected,
                          ]}
                        >
                          {occ}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Save Preferences Button */}
              {prefsDirty && (
                <Pressable
                  style={[
                    styles.savePrefsBtn,
                    savingPrefs && { opacity: 0.6 },
                  ]}
                  onPress={handleSavePreferences}
                  disabled={savingPrefs}
                >
                  {savingPrefs ? (
                    <ActivityIndicator size="small" color={colors.white} />
                  ) : (
                    <>
                      <Check size={16} color={colors.white} style={{ marginRight: 6 }} />
                      <Text style={styles.savePrefsBtnText}>Save Preferences</Text>
                    </>
                  )}
                </Pressable>
              )}
            </View>
          </Animated.View>
        )}
      </ScrollView>

      {/* EDIT NAME MODAL */}
      <Modal
        visible={editModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Pressable
              style={styles.modalCloseBtn}
              onPress={() => setEditModalVisible(false)}
            >
              <X size={20} color={colors.primaryText} />
            </Pressable>
            <Text style={styles.modalTitle}>Edit Profile Name</Text>
            <Pressable
              style={[styles.modalSaveBtn, savingProfile && { opacity: 0.5 }]}
              onPress={handleSaveNameEdit}
              disabled={savingProfile}
            >
              {savingProfile ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <Text style={styles.modalSaveBtnText}>Save</Text>
              )}
            </Pressable>
          </View>

          <View style={styles.modalBody}>
            <Text style={styles.modalInputLabel}>FULL NAME *</Text>
            <TextInput
              style={styles.modalTextInput}
              value={editName}
              onChangeText={setEditName}
              placeholder="e.g. Coco Chanel"
              placeholderTextColor={colors.secondaryText}
              autoFocus
              maxLength={80}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
  },

  /* Top Navigation Bar */
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  navCircleBtn: {
    width: 38,
    height: 38,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  insightsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  insightsPillText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.caption,
    color: colors.primaryText,
  },

  /* Hero Profile Card */
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    ...shadows.card,
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: spacing.md,
  },
  avatarImage: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.secondaryBackground,
  },
  avatarPlaceholder: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.secondaryBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h3,
    color: colors.primaryText,
  },
  avatarEditBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primaryText,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  heroInfoCol: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  heroName: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h3,
    color: colors.primaryText,
    marginRight: 6,
  },
  editNameBtn: {
    padding: 2,
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  heroEmail: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },
  memberSinceText: {
    fontFamily: fonts.sans.bold,
    fontSize: 8,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
  },

  /* Insights Quick Banner */
  insightsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.secondaryBackground,
    borderRadius: borderRadius.card,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    marginBottom: spacing.lg,
  },
  insightsBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  insightsBannerTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.body,
    color: colors.primaryText,
    marginBottom: 1,
  },
  insightsBannerSub: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },

  /* Preferences Card */
  preferencesCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.card,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xxl,
    ...shadows.subtle,
  },
  prefSectionHeader: {
    marginBottom: spacing.md,
  },
  prefKicker: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.overline,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
    marginBottom: 2,
  },
  prefTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h3,
    color: colors.primaryText,
    marginBottom: 4,
  },
  prefDescription: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    lineHeight: 18,
  },
  subSection: {
    marginTop: spacing.md,
  },
  subSectionTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
    marginBottom: spacing.xs,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  prefChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  prefChipSelected: {
    backgroundColor: colors.primaryText,
    borderColor: colors.primaryText,
  },
  prefChipText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },
  prefChipTextSelected: {
    color: colors.white,
    fontFamily: fonts.sans.bold,
  },
  savePrefsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryText,
    paddingVertical: 12,
    borderRadius: borderRadius.md,
    marginTop: spacing.lg,
  },
  savePrefsBtnText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },

  /* Modal */
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: Platform.OS === 'ios' ? 16 : 20,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
  },
  modalCloseBtn: {
    padding: 6,
  },
  modalTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h4,
    color: colors.primaryText,
  },
  modalSaveBtn: {
    backgroundColor: colors.primaryText,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: borderRadius.full,
  },
  modalSaveBtnText: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.white,
  },
  modalBody: {
    padding: spacing.lg,
  },
  modalInputLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.overline,
    color: colors.accentDark,
    letterSpacing: letterSpacing.editorial,
    marginBottom: spacing.xs,
  },
  modalTextInput: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
  },

  /* Loading */
  loadingBox: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    marginTop: spacing.sm,
  },
});
