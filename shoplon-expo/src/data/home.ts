// Shoplon Expo - Home Screen Banners & Promotional Data
// Replicated from Flutter HomeScreen, OffersCarousel, BannerS, BannerM

export interface OfferBanner {
  id: string;
  style: 'm1' | 'm2' | 'm3' | 'm4';
  image: string;
  title: string;
  subtitle?: string;
  discountPercent?: number;
  route?: string;
}

export const HOME_OFFERS_CAROUSEL: OfferBanner[] = [
  {
    id: 'banner-m1',
    style: 'm1',
    image: 'https://i.imgur.com/UP7xhPG.png',
    title: 'New items with \nFree shipping',
    route: '/on-sale',
  },
  {
    id: 'banner-m2',
    style: 'm2',
    image: 'https://i.imgur.com/J1Qjut7.png',
    title: 'Black \nfriday',
    subtitle: 'Collection',
    discountPercent: 50,
    route: '/on-sale',
  },
  {
    id: 'banner-m3',
    style: 'm3',
    image: 'https://i.imgur.com/8REExBV.png',
    title: 'Grab \nyours now',
    discountPercent: 50,
    route: '/on-sale',
  },
  {
    id: 'banner-m4',
    style: 'm4',
    image: 'https://i.imgur.com/R4iKkDD.png',
    title: 'SUMMER \nSALE',
    subtitle: 'SPECIAL OFFER',
    discountPercent: 80,
    route: '/on-sale',
  },
];

export const FLASH_SALE_BANNER = {
  image: 'https://i.imgur.com/pRgcbpS.png',
  text: 'Super Flash Sale \n50% Off',
  durationHours: 8,
  route: '/on-sale',
};

export const NEW_ARRIVAL_BANNER_S1 = {
  image: 'https://i.imgur.com/K41Mj7C.png',
  title: 'New \narrival',
  subtitle: 'SPECIAL OFFER',
  discountPercent: 50,
  route: '/on-sale',
};

export const BLACK_FRIDAY_BANNER_S5 = {
  image: 'https://i.imgur.com/wQ0sNHT.png',
  title: 'Black \nfriday',
  subtitle: '50% Off',
  bottomText: 'COLLECTION',
  route: '/on-sale',
};
