// Shoplon Expo - Standalone Membership & VIP Plans Screen
// Accessible via /membership-plan route

import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { MembershipPlanModal, MembershipTier } from '../src/components/profile/MembershipPlanModal';

export default function MembershipPlanScreen() {
  const router = useRouter();
  const [currentTier, setCurrentTier] = useState<MembershipTier>('Starter');

  return (
    <MembershipPlanModal
      visible={true}
      onClose={() => router.back()}
      currentTier={currentTier}
      onUpgradeTier={(newTier) => setCurrentTier(newTier)}
    />
  );
}
