// Shoplon Expo - Standalone Membership & VIP Plans Screen
// Accessible via /membership-plan route

import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { MembershipPlanModal, MembershipTier } from '../src/components/profile/MembershipPlanModal';

export default function MembershipPlanScreen() {
  const router = useRouter();
  const [currentTier, setCurrentTier] = useState<MembershipTier>('Starter');

  useEffect(() => {
    AsyncStorage.getItem('@shoplon_membership_tier_v1')
      .then((saved) => {
        if (saved === 'Starter' || saved === 'Gold' || saved === 'Platinum') {
          setCurrentTier(saved);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <MembershipPlanModal
      visible={true}
      onClose={() => router.back()}
      currentTier={currentTier}
      onUpgradeTier={(newTier) => {
        setCurrentTier(newTier);
        AsyncStorage.setItem('@shoplon_membership_tier_v1', newTier).catch(() => {});
      }}
    />
  );
}
