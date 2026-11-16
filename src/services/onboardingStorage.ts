import AsyncStorage from '@react-native-async-storage/async-storage';

const ONBOARDING_COMPLETED_KEY = '@rewear_ai_onboarding_completed_v1';

/**
 * Check if the user has completed the onboarding flow.
 */
export async function hasCompletedOnboarding(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(ONBOARDING_COMPLETED_KEY);
    return value === 'true';
  } catch (error) {
    console.warn('Failed to read onboarding state from AsyncStorage:', error);
    return false;
  }
}

/**
 * Persist that the user has completed onboarding.
 */
export async function setOnboardingCompleted(completed: boolean = true): Promise<void> {
  try {
    if (completed) {
      await AsyncStorage.setItem(ONBOARDING_COMPLETED_KEY, 'true');
    } else {
      await AsyncStorage.removeItem(ONBOARDING_COMPLETED_KEY);
    }
  } catch (error) {
    console.warn('Failed to save onboarding state to AsyncStorage:', error);
  }
}

/**
 * Reset onboarding state (useful for QA, testing, and debugging).
 */
export async function resetOnboarding(): Promise<void> {
  try {
    await AsyncStorage.removeItem(ONBOARDING_COMPLETED_KEY);
  } catch (error) {
    console.warn('Failed to reset onboarding state in AsyncStorage:', error);
  }
}
