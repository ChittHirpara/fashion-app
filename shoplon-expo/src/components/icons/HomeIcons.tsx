// Shoplon Expo - Home Screen & Category SVG Icons
// Converted from Flutter assets/icons/

import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface IconProps {
  color?: string;
  size?: number;
}

// 1. Sale Icon (from assets/icons/Sale.svg)
export const SaleIcon: React.FC<IconProps> = ({ color = '#000', size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3.12109 5H20.7211"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
    />
    <Path
      d="M3.12109 18.6008H20.7211"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
    />
    <Path
      d="M6.63822 13.043C6.63822 13.547 6.45662 13.9438 6.09422 14.2342C5.73102 14.5246 5.22702 14.6694 4.57982 14.6694C3.98382 14.6694 3.45742 14.5574 2.99902 14.3334V13.2334C3.51422 13.463 4.10782 13.6918 4.67182 13.6918C5.11342 13.6918 5.47742 13.5454 5.47742 13.0998C5.47742 12.8558 5.31822 12.6958 5.11662 12.5614C4.65022 12.2502 4.07102 12.107 3.62542 11.7214C2.82302 11.0262 2.93582 9.88624 3.56622 9.35424C4.13502 8.87424 5.08622 8.85104 5.78462 9.03344C6.04782 9.10224 6.32382 9.19904 6.61102 9.32384L6.22942 10.2438C5.98921 10.1416 5.74222 10.0561 5.49022 9.98784C5.15902 9.90544 4.65662 9.84784 4.40062 10.0718C4.16142 10.2798 4.11342 10.6966 4.52462 10.979C4.63022 11.0518 4.87982 11.1822 5.27502 11.3702C5.79662 11.6198 6.15422 11.8702 6.34782 12.1206C6.54142 12.371 6.63822 12.679 6.63822 13.043Z"
      fill={color}
    />
    <Path
      d="M11.5585 14.5946L11.1537 13.2658H9.11928L8.71448 14.5946H7.43848L9.40888 8.98901H10.8569L12.8353 14.5946H11.5585ZM10.8721 12.2722C10.7753 11.9602 10.2065 10.1594 10.1385 9.85541C10.0545 10.181 9.81368 10.9874 9.41688 12.2722H10.8721Z"
      fill={color}
    />
    <Path
      d="M13.6348 14.5933V9.01013H14.818V13.6157H17.0828V14.5933H13.6348Z"
      fill={color}
    />
    <Path
      d="M21.097 14.5933H17.8818V9.01013H21.097V9.97973H19.065V11.2061H20.9554V12.1757H19.065V13.6149H21.097V14.5933Z"
      fill={color}
    />
  </Svg>
);

// 2. Man Icon (from assets/icons/Man.svg)
export const ManIcon: React.FC<IconProps> = ({ color = '#000', size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M15 4.5L15.2587 4.93512C15.7183 5.70799 16.5511 6.18164 17.4503 6.18164V6.18164C18.8584 6.18164 20 7.32319 20 8.73137V13.9998C20 16.8282 20 18.2425 19.1213 19.1211C18.2426 19.9998 16.8284 19.9998 14 19.9998H10C7.17157 19.9998 5.75736 19.9998 4.87868 19.1211C4 18.2425 4 16.8282 4 13.9998V8.73137C4 7.32319 5.14155 6.18164 6.54973 6.18164V6.18164C7.44894 6.18164 8.28166 5.70799 8.74125 4.93512L9 4.5"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
    />
    <Path
      d="M12 10.5V20.0004"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="square"
    />
    <Path
      d="M15.2682 5.04031C15.0396 6.88701 14.2968 10.5456 12 10.5455C9.70326 10.5453 8.96084 6.88683 8.73239 5.04024C8.66244 4.47481 9.11247 4 9.6822 4H14.3184C14.8882 4 15.3382 4.47486 15.2682 5.04031Z"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
    />
  </Svg>
);

// 3. Woman Icon (from assets/icons/Woman.svg)
export const WomanIcon: React.FC<IconProps> = ({ color = '#000', size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M16.6188 10.4204C16.4783 10.1475 16.4365 9.83595 16.5018 9.53607C16.6841 8.69883 17.0472 6.83303 17.1606 4.79972C17.1975 4.138 16.6548 3.59066 15.9979 3.67846C14.849 3.83202 13.975 4.1869 13.3757 4.51535C12.7945 4.83388 11.9961 4.83388 11.415 4.51535C10.8157 4.18689 9.94159 3.83202 8.79277 3.67846C8.13587 3.59066 7.59308 4.138 7.63 4.79972C7.74344 6.83303 8.10656 8.69883 8.28883 9.53607C8.35411 9.83595 8.31234 10.1475 8.17179 10.4204C7.50772 11.7094 5.57235 15.7784 5.24317 20.0015C5.19167 20.6622 5.73257 21.2003 6.39531 21.2003H18.3953C19.0581 21.2003 19.599 20.6622 19.5475 20.0015C19.2183 15.7784 17.2829 11.7094 16.6188 10.4204Z"
      stroke={color}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="square"
    />
  </Svg>
);

// 4. Child / Kids Icon (from assets/icons/Child.svg)
export const ChildIcon: React.FC<IconProps> = ({ color = '#000', size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9.19766 21.2004C10.0813 21.2004 10.7977 20.484 10.7977 19.6004C10.7977 18.7167 10.0813 18.0004 9.19766 18.0004C8.314 18.0004 7.59766 18.7167 7.59766 19.6004C7.59766 20.484 8.314 21.2004 9.19766 21.2004Z"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M17.1996 21.2004C18.0833 21.2004 18.7996 20.484 18.7996 19.6004C18.7996 18.7167 18.0833 18.0004 17.1996 18.0004C16.316 18.0004 15.5996 18.7167 15.5996 19.6004C15.5996 20.484 16.316 21.2004 17.1996 21.2004Z"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M21.1979 10.0003C21.1979 8.30296 20.5236 6.67509 19.3233 5.47486C18.1231 4.27463 16.4952 3.60034 14.7979 3.60034V10.0003"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M21.1982 10.0011V12.4011C21.1982 13.2498 20.8611 14.0637 20.261 14.6638C19.6609 15.264 18.8469 15.6011 17.9982 15.6011H8.39824C7.54955 15.6011 6.73562 15.264 6.1355 14.6638C5.53538 14.0637 5.19824 13.2498 5.19824 12.4011V10.0011H14.5006"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M3.59961 5.20117C4.02396 5.20117 4.43092 5.36974 4.73098 5.6698C5.03104 5.96986 5.19961 6.37683 5.19961 6.80117V10.0012"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// 5. Discount Tag SVG Ribbon (from assets/icons/Discount_tag.svg)
export const DiscountTagSvg: React.FC<{
  width?: number;
  height?: number;
  color?: string;
  opacity?: number;
}> = ({ width = 36, height = 63, color = '#FFFFFF', opacity = 0.8 }) => (
  <Svg width={width} height={height} viewBox="0 0 36 63" fill="none">
    <Path
      opacity={opacity}
      d="M36 0L36 63L18 58.4389L0 63L0 0L36 0Z"
      fill={color}
    />
  </Svg>
);

// 6. Timer Dot SVG (from assets/icons/dot.svg)
export const TimerDotSvg: React.FC<{ color?: string }> = ({ color = '#FFFFFF' }) => (
  <Svg width={4} height={10} viewBox="0 0 4 10" fill="none">
    <Path
      d="M1.99874 9.112C1.57874 9.112 1.23341 8.99067 0.962742 8.748C0.701409 8.496 0.570742 8.188 0.570742 7.824C0.570742 7.45067 0.701409 7.138 0.962742 6.886C1.23341 6.634 1.57874 6.508 1.99874 6.508C2.40941 6.508 2.74541 6.634 3.00674 6.886C3.27741 7.138 3.41274 7.45067 3.41274 7.824C3.41274 8.188 3.27741 8.496 3.00674 8.748C2.74541 8.99067 2.40941 9.112 1.99874 9.112ZM1.99874 3.414C1.57874 3.414 1.23341 3.29267 0.962742 3.05C0.701409 2.798 0.570742 2.49 0.570742 2.126C0.570742 1.75267 0.701409 1.44 0.962742 1.188C1.23341 0.936 1.57874 0.809999 1.99874 0.809999C2.40941 0.809999 2.74541 0.936 3.00674 1.188C3.27741 1.44 3.41274 1.75267 3.41274 2.126C3.41274 2.49 3.27741 2.798 3.00674 3.05C2.74541 3.29267 2.40941 3.414 1.99874 3.414Z"
      fill={color}
    />
  </Svg>
);

// 7. Mini Right Chevron (from assets/icons/miniRight.svg)
export const MiniRightIcon: React.FC<IconProps> = ({ color = '#000', size = 24 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M9.24701 7.80365C9.53991 7.51076 10.0148 7.51076 10.3077 7.80365L14.7521 12.2481C15.045 12.541 15.045 13.0159 14.7521 13.3088L10.3077 17.7532C10.0148 18.0461 9.53991 18.0461 9.24701 17.7532C8.95412 17.4603 8.95412 16.9854 9.24701 16.6925L13.1611 12.7784L9.24701 8.86431C8.95412 8.57142 8.95412 8.09655 9.24701 7.80365Z"
      fill={color}
    />
  </Svg>
);

// 8. Arrow Right (from assets/icons/Arrow - Right.svg)
export const ArrowRightIcon: React.FC<IconProps> = ({ color = '#000', size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19.75 11.7256H4.75"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M13.7002 5.70124L19.7502 11.7252L13.7002 17.7502"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// 9. Bookmark Active & Inactive Icons for Product Cards
export const BookmarkToggleIcon: React.FC<{ isBookmarked: boolean; size?: number; color?: string }> = ({
  isBookmarked,
  size = 18,
  color = '#7B61FF',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    {isBookmarked ? (
      <Path
        d="M17.5 3H6.5C5.67157 3 5 3.67157 5 4.5V21L12 16.5L19 21V4.5C19 3.67157 18.3284 3 17.5 3Z"
        fill={color}
      />
    ) : (
      <Path
        d="M17.5 3H6.5C5.67157 3 5 3.67157 5 4.5V21L12 16.5L19 21V4.5C19 3.67157 18.3284 3 17.5 3Z"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
  </Svg>
);
