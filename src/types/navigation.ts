/**
 * ReWear AI - Navigation Types
 */

export type RootStackParamList = {
  index: undefined;
  onboarding: undefined;
  welcome: undefined;
  'style-profile': undefined;
  '(auth)': undefined;
  '(auth)/sign-in': undefined;
  '(auth)/sign-up': undefined;
  '(auth)/forgot-password': undefined;
  '(tabs)': undefined;
  '(tabs)/outfits': undefined;
  '(tabs)/planner': undefined;
  '(tabs)/chat': undefined;
  '(tabs)/saved-outfits': undefined;
  'add-clothing': undefined;
  'clothing/[id]': { id: string };
  'outfit/[id]': { id: string };
  'weather-style': undefined;
  insights: undefined;
  profile: undefined;
  settings: undefined;
};
