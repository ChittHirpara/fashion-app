// Shoplon Expo - Cart, Checkout & Orders SVG Icons
// Converted from Flutter assets/icons/

import React from 'react';
import Svg, { Path, Rect, Circle } from 'react-native-svg';

interface IconProps {
  color?: string;
  size?: number;
}

// 1. Delete / Trash Icon (from assets/icons/Delete.svg, viewBox 0 0 45 45)
export const TrashDeleteIcon: React.FC<IconProps> = ({ color = '#EA5B5B', size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 45 45" fill="none">
    <Path
      d="M35.9807 17.7415C35.9807 17.7415 34.9834 30.1117 34.4048 35.3224C34.1293 37.8111 32.592 39.2695 30.0739 39.3154C25.2819 39.4017 20.4844 39.4072 15.6943 39.3062C13.2717 39.2566 11.7601 37.7799 11.4901 35.3353C10.9078 30.0786 9.91602 17.7415 9.91602 17.7415"
      stroke={color}
      strokeWidth={2.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M38.5209 11.8117H7.37402"
      stroke={color}
      strokeWidth={2.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M32.52 11.8116C31.0781 11.8116 29.8365 10.7922 29.5537 9.37979L29.1074 7.14635C28.8318 6.11596 27.8988 5.40332 26.8353 5.40332H19.0606C17.9971 5.40332 17.0641 6.11596 16.7886 7.14635L16.3423 9.37979C16.0594 10.7922 14.8178 11.8116 13.376 11.8116"
      stroke={color}
      strokeWidth={2.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// 2. Coupon Icon (from assets/icons/Coupon.svg, viewBox 0 0 24 24)
export const CouponIcon: React.FC<IconProps> = ({ color = '#7B61FF', size = 22 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M13.9629 5.23572V7.47416"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M13.9629 17.7324V19.6046"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M13.9629 14.554V10.0947"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M18.4494 19.8047C18.8475 19.8075 19.2422 19.7318 19.6111 19.582C19.9799 19.4323 20.3156 19.2111 20.5991 18.9316C20.8825 18.6521 21.1081 18.3196 21.263 17.9529C21.4179 17.5862 21.4992 17.1929 21.502 16.7948V14.3897C20.9745 14.3897 20.4687 14.18 20.0957 13.8071C19.7227 13.4341 19.5131 12.9285 19.5131 12.401C19.5131 11.8736 19.7227 11.3675 20.0957 10.9946C20.4687 10.6216 20.9745 10.4119 21.502 10.4119V8.01267C21.4995 7.61437 21.4187 7.22028 21.2639 6.85325C21.1092 6.48623 20.8835 6.15339 20.6 5.87359C20.3165 5.5938 19.9808 5.37267 19.6117 5.22275C19.2427 5.07282 18.8477 4.99727 18.4494 5.00008H6.05415C5.65608 4.99727 5.26154 5.07254 4.8927 5.22229C4.52386 5.37204 4.18814 5.59319 3.90468 5.87269C3.62123 6.15219 3.39542 6.48474 3.24051 6.85145C3.0856 7.21815 3.00459 7.61189 3.00181 8.00996V10.4896C3.25539 10.4789 3.50847 10.5185 3.74683 10.6057C3.98519 10.6929 4.20407 10.8264 4.3909 10.9982C4.57773 11.17 4.72894 11.3768 4.83579 11.607C4.94263 11.8372 5.00293 12.086 5.01352 12.3396C5.01352 12.359 5.01352 12.3794 5.01352 12.3988C5.01131 12.9284 4.79905 13.4358 4.42319 13.8089C4.04733 14.182 3.53862 14.3905 3.00903 14.3888H3V16.7871C3.00254 17.1854 3.08345 17.5792 3.23825 17.9461C3.39306 18.313 3.61872 18.6461 3.9022 18.9258C4.18568 19.2055 4.52148 19.4263 4.89044 19.5762C5.2594 19.726 5.65412 19.8016 6.05234 19.7988H18.4476L18.4494 19.8047Z"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// 3. Delivery Truck Icon (from assets/icons/Delivery.svg, viewBox 0 0 24 24)
export const DeliveryTruckIcon: React.FC<IconProps> = ({ color = '#16161E', size = 22 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M7.07922 19.6102C8.17954 19.6102 9.07153 18.7182 9.07153 17.6179C9.07153 16.5176 8.17954 15.6256 7.07922 15.6256C5.9789 15.6256 5.08691 16.5176 5.08691 17.6179C5.08691 18.7182 5.9789 19.6102 7.07922 19.6102Z"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M16.5665 19.6102C17.6668 19.6102 18.5588 18.7182 18.5588 17.6179C18.5588 16.5176 17.6668 15.6256 16.5665 15.6256C15.4662 15.6256 14.5742 16.5176 14.5742 17.6179C14.5742 18.7182 15.4662 19.6102 16.5665 19.6102Z"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M9.07227 17.6179H14.5748"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M5.18205 17.6179C3.94872 17.6179 3 16.6692 3 15.4359V7.08718C3 5.94872 3.94872 5 5.08718 5H14.3846C15.5231 5 16.5667 5.94872 16.5667 7.18205V15.7205"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M19.0332 12.6846H21.4999"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M18.5587 17.618H19.3177C20.4561 17.618 21.4997 16.6693 21.4997 15.436V11.9257C21.4997 10.977 20.9305 10.1231 20.0767 9.74366L16.5664 8.22571"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// 4. miniRight Chevron (from assets/icons/miniRight.svg, viewBox 0 0 24 24)
export const MiniRightChevron: React.FC<IconProps> = ({ color = '#737378', size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M9.24701 7.80365C9.53991 7.51076 10.0148 7.51076 10.3077 7.80365L14.7521 12.2481C15.045 12.541 15.045 13.0159 14.7521 13.3088L10.3077 17.7532C10.0148 18.0461 9.53991 18.0461 9.24701 17.7532C8.95412 17.4603 8.95412 16.9854 9.24701 16.6925L13.1611 12.7784L9.24701 8.86431C8.95412 8.57142 8.95412 8.09655 9.24701 7.80365Z"
      fill={color}
    />
  </Svg>
);

// 5. Order Receipt Icon (from assets/icons/Order.svg, viewBox 0 0 24 24)
export const OrderReceiptIcon: React.FC<IconProps> = ({ color = '#16161E', size = 22 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M11.3496 9.14307H15.3535"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M8.4375 9.14307H8.71049"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M11.3496 14.057H15.3535"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M8.4375 14.057H8.71049"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M17.4468 19.6078L16.7188 19.2438C16.2638 19.0618 15.8088 19.0618 15.3538 19.2438L13.1699 20.0628C12.3509 20.4268 11.4409 20.4268 10.5309 20.0628L8.43796 19.2438C7.98297 19.0618 7.43698 19.0618 7.07299 19.2438L6.345 19.6078C5.61701 19.9718 4.70703 19.4258 4.70703 18.5158V6.68607C4.70703 4.32011 5.98101 2.86414 8.34696 2.86414H15.3538C17.7198 2.86414 18.9938 4.32011 18.9938 6.68607V18.5158C19.0848 19.3348 18.1748 19.9718 17.4468 19.6078Z"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// 6. Credit Card Icon (from assets/icons/card.svg, viewBox 0 0 24 24)
export const CreditCardIcon: React.FC<IconProps> = ({ color = '#16161E', size = 22 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M16.3206 5H6.78134C4.46097 5 3 6.63285 3 8.95322V15.2268C3 17.5472 4.46097 19.18 6.78134 19.18H16.4066C18.7269 19.18 20.1879 17.5472 20.1879 15.2268V8.95322C20.1879 6.63285 18.7269 5 16.3206 5Z"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M3 9.297H20.1879"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M6.26562 15.3988H9.53133"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M6.26562 12.7346H8.67193"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M14.6875 15.5706H15.8907C16.4063 15.5706 16.836 15.1409 16.836 14.6253V13.4221C16.836 12.9065 16.4063 12.4768 15.8907 12.4768H14.6875C14.1719 12.4768 13.7422 12.9065 13.7422 13.4221V14.6253C13.7422 15.1409 14.1719 15.5706 14.6875 15.5706Z"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// 7. Location Pin Icon (from assets/icons/Location.svg, viewBox 0 0 24 24)
export const LocationPinIcon: React.FC<IconProps> = ({ color = '#7B61FF', size = 22 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M14.6683 10.8005C14.6683 9.32715 13.4744 8.1333 12.0022 8.1333C10.5288 8.1333 9.33496 9.32715 9.33496 10.8005C9.33496 12.2728 10.5288 13.4666 12.0022 13.4666C13.4744 13.4666 14.6683 12.2728 14.6683 10.8005Z"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M11.9995 22C10.7211 22 4 16.5583 4 10.8676C4 6.41246 7.58091 2.80005 11.9995 2.80005C16.4181 2.80005 20 6.41246 20 10.8676C20 16.5583 13.2779 22 11.9995 22Z"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);
