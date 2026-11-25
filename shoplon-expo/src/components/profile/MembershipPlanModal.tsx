// Shoplon Expo - VIP Membership & Plan Details Experience
// Displays current Starter Plan perks, unlocked core features, and VIP upgrade tiers (Gold Atelier & Platinum Haute Couture)

import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';

const CloseIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
  color = '#16161E',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M18 6L6 18M6 6l12 12"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export type MembershipTier = 'Starter' | 'Gold' | 'Platinum';

interface MembershipPlanModalProps {
  visible: boolean;
  onClose: () => void;
  currentTier?: MembershipTier;
  onUpgradeTier?: (newTier: MembershipTier) => void;
}

interface PlanTierData {
  id: MembershipTier;
  title: string;
  tagline: string;
  monthlyPrice: string;
  yearlyPrice: string;
  badge?: string;
  badgeColor?: string;
  perks: string[];
}

const PLAN_TIERS: PlanTierData[] = [
  {
    id: 'Starter',
    title: 'Starter Plan',
    tagline: 'All Core Features Unlocked',
    monthlyPrice: 'Free',
    yearlyPrice: 'Free',
    badge: 'ACTIVE NOW',
    badgeColor: '#10B981', // green
    perks: [
      'Full access to all 5,000+ luxury designer catalogs',
      'Universal bag, wishlist & multi-device sync',
      'Instant parcel tracking & delivery SMS alerts',
      'Standard global shipping (3-5 business days)',
      'Complimentary 30-day doorstep returns',
      '1x standard loyalty rewards on all purchases',
    ],
  },
  {
    id: 'Gold',
    title: 'Gold Atelier VIP',
    tagline: 'For Discerning Fashion Lovers',
    monthlyPrice: '$9.99/mo',
    yearlyPrice: '$89/yr',
    badge: 'MOST POPULAR',
    badgeColor: '#7B61FF',
    perks: [
      'Unlimited FREE express worldwide priority shipping',
      '24-Hour VIP early access to secret sales & limited drops',
      '2x reward points ($10 store credit per $100 spent)',
      'Exclusive 15% birthday celebration voucher',
      'Direct WhatsApp chat with personal styling concierges',
      'Complimentary luxury gift wrapping on every order',
    ],
  },
  {
    id: 'Platinum',
    title: 'Platinum Haute Couture',
    tagline: 'Ultimate White-Glove Luxury',
    monthlyPrice: '$19.99/mo',
    yearlyPrice: '$179/yr',
    badge: 'ULTRA PRIVILEGE',
    badgeColor: '#F59E0B', // gold
    perks: [
      'Same-day white-glove courier delivery in select cities',
      'Dedicated 1-on-1 personal fashion shopper & stylist',
      'Private Milan & Paris Fashion Week runway pre-orders',
      'Complimentary custom garment tailoring & alterations',
      'Extended 60-day in-home try-on with free courier pickup',
      'Invites to private brand atelier trunk shows',
    ],
  },
];

export const MembershipPlanModal: React.FC<MembershipPlanModalProps> = ({
  visible,
  onClose,
  currentTier = 'Starter',
  onUpgradeTier,
}) => {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [selectedTier, setSelectedTier] = useState<MembershipTier>(currentTier);

  useEffect(() => {
    if (visible) {
      setSelectedTier(currentTier);
    }
  }, [visible, currentTier]);

  const handleSelectTier = (tier: MembershipTier) => {
    setSelectedTier(tier);
  };

  const handleActionPress = () => {
    if (selectedTier === currentTier) {
      Alert.alert(
        'Current Plan Active',
        `You are currently enjoying all the perks of the ${currentTier} Plan. No action needed!`
      );
      return;
    }

    const plan = PLAN_TIERS.find((p) => p.id === selectedTier);
    const priceText = billingCycle === 'yearly' ? plan?.yearlyPrice : plan?.monthlyPrice;

    Alert.alert(
      'Confirm Plan Upgrade',
      `Upgrade your account to ${plan?.title} for ${priceText}?\n\nPerks take effect immediately across all devices.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm & Upgrade',
          style: 'default',
          onPress: () => {
            if (onUpgradeTier) {
              onUpgradeTier(selectedTier);
            }
            Alert.alert(
              'Welcome to ' + plan?.title + '!',
              'Your VIP membership has been upgraded successfully. Enjoy your unlocked perks!'
            );
            onClose();
          },
        },
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.container,
          {
            backgroundColor: isDark ? '#14141B' : '#FFFFFF',
            paddingTop: Math.max(insets.top, 16),
            paddingBottom: Math.max(insets.bottom, 16),
          },
        ]}
      >
        {/* Header Bar */}
        <View style={styles.headerBar}>
          <View style={styles.headerLeft}>
            <View
              style={[
                styles.atelierIconBox,
                { backgroundColor: isDark ? '#232330' : '#F0EEFF' },
              ]}
            >
              <AppText style={[styles.crownIcon, { color: colors.primary }]}>
                👑
              </AppText>
            </View>
            <View>
              <AppText style={[styles.headerSubtitle, { color: colors.primary }]}>
                SHOPLON PRIVILEGE
              </AppText>
              <AppText style={[styles.headerTitle, { color: colors.text }]}>
                VIP Membership Plans
              </AppText>
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onClose}
            style={[
              styles.closeBtn,
              { backgroundColor: isDark ? '#23232E' : '#F2F2F5' },
            ]}
          >
            <CloseIcon size={18} color={isDark ? '#FFFFFF' : '#16161E'} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Active Status Hero Card */}
          <View
            style={[
              styles.activeHeroCard,
              {
                backgroundColor: isDark ? '#1E1E28' : '#F8F7FF',
                borderColor: colors.primary,
              },
            ]}
          >
            <View style={styles.activeHeroTop}>
              <View style={styles.activeStatusPill}>
                <View style={styles.activeDot} />
                <AppText style={styles.activeStatusText}>
                  CURRENT PLAN: {currentTier.toUpperCase()}
                </AppText>
              </View>

              <AppText
                style={[
                  styles.activeDurationText,
                  { color: isDark ? 'rgba(255,255,255,0.6)' : '#737378' },
                ]}
              >
                Complimentary Lifetime
              </AppText>
            </View>

            <AppText style={[styles.activeHeadline, { color: colors.text }]}>
              All Core Features Are Fully Unlocked
            </AppText>

            <AppText
              style={[
                styles.activeSubText,
                { color: isDark ? 'rgba(255,255,255,0.7)' : '#666670' },
              ]}
            >
              Your Shoplon account comes with complete catalog browsing, order fulfillment, 30-day returns, and bag sync at zero cost. Upgrade anytime for VIP perks!
            </AppText>
          </View>

          {/* Billing Cycle Switcher */}
          <View style={styles.billingRow}>
            <View
              style={[
                styles.switcherContainer,
                { backgroundColor: isDark ? '#1E1E28' : '#F0F0F3' },
              ]}
            >
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setBillingCycle('monthly')}
                style={[
                  styles.switcherBtn,
                  billingCycle === 'monthly' && [
                    styles.switcherBtnActive,
                    { backgroundColor: colors.primary },
                  ],
                ]}
              >
                <AppText
                  style={[
                    styles.switcherText,
                    billingCycle === 'monthly'
                      ? styles.switcherTextActive
                      : { color: isDark ? '#A0A0A8' : '#6A6A74' },
                  ]}
                >
                  Monthly
                </AppText>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setBillingCycle('yearly')}
                style={[
                  styles.switcherBtn,
                  billingCycle === 'yearly' && [
                    styles.switcherBtnActive,
                    { backgroundColor: colors.primary },
                  ],
                ]}
              >
                <AppText
                  style={[
                    styles.switcherText,
                    billingCycle === 'yearly'
                      ? styles.switcherTextActive
                      : { color: isDark ? '#A0A0A8' : '#6A6A74' },
                  ]}
                >
                  Yearly (Save 25%)
                </AppText>
              </TouchableOpacity>
            </View>
          </View>

          {/* Tier Cards */}
          {PLAN_TIERS.map((tier) => {
            const isSelected = selectedTier === tier.id;
            const isCurrent = currentTier === tier.id;
            const price =
              billingCycle === 'yearly' ? tier.yearlyPrice : tier.monthlyPrice;

            return (
              <TouchableOpacity
                key={tier.id}
                activeOpacity={0.88}
                onPress={() => handleSelectTier(tier.id)}
                style={[
                  styles.tierCard,
                  {
                    backgroundColor: isDark ? '#1B1B24' : '#FFFFFF',
                    borderColor: isSelected
                      ? colors.primary
                      : isDark
                      ? 'rgba(255,255,255,0.08)'
                      : '#E6E6EA',
                    borderWidth: isSelected ? 2 : 1,
                  },
                ]}
              >
                {/* Top Badge & Radio */}
                <View style={styles.tierTopRow}>
                  <View style={styles.tierTitleCol}>
                    <View style={styles.tierHeadingRow}>
                      <AppText style={[styles.tierTitle, { color: colors.text }]}>
                        {tier.title}
                      </AppText>
                      {tier.badge && (
                        <View
                          style={[
                            styles.tierBadge,
                            { backgroundColor: isCurrent ? '#10B981' : tier.badgeColor },
                          ]}
                        >
                          <AppText style={styles.tierBadgeText}>
                            {isCurrent ? 'ACTIVE' : tier.badge}
                          </AppText>
                        </View>
                      )}
                    </View>
                    <AppText
                      style={[
                        styles.tierTagline,
                        { color: isDark ? 'rgba(255,255,255,0.55)' : '#737378' },
                      ]}
                    >
                      {tier.tagline}
                    </AppText>
                  </View>

                  {/* Price Block */}
                  <View style={styles.priceCol}>
                    <AppText
                      style={[
                        styles.priceValue,
                        { color: isSelected ? colors.primary : colors.text },
                      ]}
                    >
                      {price}
                    </AppText>
                  </View>
                </View>

                {/* Perks Checklist */}
                <View style={styles.perksList}>
                  {tier.perks.map((perk, idx) => (
                    <View key={idx} style={styles.perkItem}>
                      <AppText style={[styles.perkCheck, { color: colors.primary }]}>
                        ✓
                      </AppText>
                      <AppText
                        style={[
                          styles.perkText,
                          { color: isDark ? 'rgba(255,255,255,0.85)' : '#333339' },
                        ]}
                      >
                        {perk}
                      </AppText>
                    </View>
                  ))}
                </View>
              </TouchableOpacity>
            );
          })}

          {/* Membership Guarantees */}
          <View style={styles.guaranteeBox}>
            <AppText
              style={[
                styles.guaranteeText,
                { color: isDark ? 'rgba(255,255,255,0.5)' : '#8A8A93' },
              ]}
            >
              🔒 No lock-in contract • Change or cancel anytime with one click • 14-day 100% money-back guarantee
            </AppText>
          </View>
        </ScrollView>

        {/* Bottom Action Footer */}
        <View
          style={[
            styles.footerBar,
            {
              borderTopColor: isDark ? 'rgba(255,255,255,0.08)' : '#EAEAEF',
              backgroundColor: isDark ? '#14141B' : '#FFFFFF',
            },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleActionPress}
            style={[
              styles.actionButton,
              {
                backgroundColor:
                  selectedTier === currentTier
                    ? isDark
                      ? '#2A2A38'
                      : '#E8E8EE'
                    : colors.primary,
              },
            ]}
          >
            <AppText
              style={[
                styles.actionButtonText,
                {
                  color:
                    selectedTier === currentTier
                      ? isDark
                        ? '#FFFFFF'
                        : '#555560'
                      : '#FFFFFF',
                },
              ]}
            >
              {selectedTier === currentTier
                ? 'CURRENTLY ACTIVE PLAN'
                : `UPGRADE TO ${selectedTier.toUpperCase()} VIP`}
            </AppText>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  atelierIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  crownIcon: {
    fontSize: 20,
  },
  headerSubtitle: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: 1,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
  },
  activeHeroCard: {
    borderRadius: 10,
    borderWidth: 1.5,
    padding: 16,
    marginBottom: 16,
  },
  activeHeroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  activeStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10B981',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    gap: 5,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
  activeStatusText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  activeDurationText: {
    fontSize: 11,
    fontWeight: '600',
  },
  activeHeadline: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  activeSubText: {
    fontSize: 12,
    lineHeight: 17,
  },
  billingRow: {
    alignItems: 'center',
    marginBottom: 16,
  },
  switcherContainer: {
    flexDirection: 'row',
    borderRadius: 24,
    padding: 4,
    width: '100%',
  },
  switcherBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 20,
  },
  switcherBtnActive: {
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  switcherText: {
    fontSize: 12,
    fontWeight: '600',
  },
  switcherTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  tierCard: {
    borderRadius: 10,
    padding: 16,
    marginBottom: 14,
  },
  tierTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  tierTitleCol: {
    flex: 1,
  },
  tierHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  tierTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  tierBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tierBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  tierTagline: {
    fontSize: 11,
    marginTop: 2,
  },
  priceCol: {
    alignItems: 'flex-end',
    marginLeft: 8,
  },
  priceValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  perksList: {
    gap: 7,
  },
  perkItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  perkCheck: {
    fontSize: 13,
    fontWeight: '800',
    marginTop: 1,
  },
  perkText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  guaranteeBox: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  guaranteeText: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
  },
  footerBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  actionButton: {
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
});
