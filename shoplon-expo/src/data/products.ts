// Shoplon Expo - Typed Product Models, High-Fashion Catalog Data & Brand Profiles
// Replicated from Flutter lib/models/product_model.dart & lib/constants.dart
// Enhanced with editorial fashion photography, designer brands, and luxury lookbooks

export interface Product {
  id: string;
  image: string;
  images?: string[];
  brandName: string;
  title: string;
  price: number;
  priceAfterDiscount?: number;
  discountPercent?: number;
  description?: string;
  category?: 'outerwear' | 'dresses' | 'knitwear' | 'footwear' | 'bags' | 'jeans' | 'kids' | string;
  isNewIn?: boolean;
}

export interface LookbookHotspot {
  id: string;
  xPercent: number; // horizontal % (0 - 100)
  yPercent: number; // vertical % (0 - 100)
  productId: string;
  title: string;
  brandName: string;
  price: number;
}

export interface LookbookOutfit {
  id: string;
  title: string;
  season: string;
  subtitle: string;
  image: string;
  hotspots: LookbookHotspot[];
  totalBundlePrice: number;
}

export interface StudioCraftStory {
  id: string;
  title: string;
  fabricTitle: string;
  origin: string;
  description: string;
  image: string;
  badge: string;
  categoryKey: string;
}

export interface Category {
  id: string;
  name: string;
  svgIcon?: 'sale' | 'man' | 'woman' | 'child';
  route?: string;
}

export interface BrandItem {
  id: string;
  name: string;
  tagline: string;
  logoText: string;
  emoji: string;
  category: string;
  bgColor: string;
  itemCount: number;
  verified?: boolean;
}

export interface EditorialLookbook {
  id: string;
  season: string;
  title: string;
  subtitle: string;
  image: string;
  badge: string;
  curator: string;
}

export interface BrandPillar {
  id: string;
  icon: string;
  title: string;
  description: string;
}

// Demo Categories from Flutter categories.dart
export const DEMO_CATEGORIES: Category[] = [
  { id: 'cat-all', name: 'All Categories' },
  { id: 'cat-sale', name: 'On Sale', svgIcon: 'sale', route: '/on-sale' },
  { id: 'cat-man', name: "Man's", svgIcon: 'man', route: '/on-sale?title=Man%27s%20Collection&category=outerwear' },
  { id: 'cat-woman', name: "Woman’s", svgIcon: 'woman', route: '/on-sale?title=Woman%27s%20Collection&category=dresses' },
  { id: 'cat-kids', name: 'Kids', svgIcon: 'child', route: '/kids' },
];

// High-Resolution Editorial Fashion Imagery (Curated Studio & Streetwear Photography)
export const DEMO_PRODUCT_IMAGES = {
  // Editorial Outerwear & Chic Coats
  img1: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80',
  // Sculpted Pastel & Linen Dresses
  img2: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
  // Minimalist Heavyweight Fleece & Streetwear
  img3: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80',
  // Tailored Wool Suit Blazer & Modern Suiting
  img4: 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=800&q=80',
  // Designer Platform & Street Sneaker
  img5: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80',
  // Ribbed Cashmere Sweater / Knitwear
  img6: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80',
  // Pleated Satin Evening Slip Dress
  img7: 'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?auto=format&fit=crop&w=800&q=80',
  // Structured Italian Leather Tote
  img8: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
  // Extra Editorial Pieces
  img9: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80',
  img10: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80',
  img11: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80',
  img12: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
  // Kids Designer Collection
  kids1: 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=800&q=80',
  kids2: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=800&q=80',
  kids3: 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=800&q=80',
  kids4: 'https://images.unsplash.com/photo-1514090458221-65bb69cf63e6?auto=format&fit=crop&w=800&q=80',
  kids5: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=800&q=80',
  kids6: 'https://images.unsplash.com/photo-1471286174890-9c112ffca56a?auto=format&fit=crop&w=800&q=80',
};

// Featured Luxury & High-Street Brands with Authentic Brand Emojis
export const FEATURED_BRANDS: BrandItem[] = [
  {
    id: 'brand-zara',
    name: 'ZARA STUDIO',
    tagline: 'Modern Minimalist',
    logoText: 'ZS',
    emoji: '🧥',
    category: 'Tailored Coats',
    bgColor: '#221F28',
    itemCount: 142,
    verified: true,
  },
  {
    id: 'brand-massimo',
    name: 'MASSIMO DUTTI',
    tagline: 'Quiet Luxury Tailoring',
    logoText: 'MD',
    emoji: '👔',
    category: 'Quiet Luxury',
    bgColor: '#182436',
    itemCount: 98,
    verified: true,
  },
  {
    id: 'brand-cos',
    name: 'COS ESSENTIALS',
    tagline: 'Architectural Silhouettes',
    logoText: 'COS',
    emoji: '🧶',
    category: 'Cashmere Knit',
    bgColor: '#24242C',
    itemCount: 84,
    verified: true,
  },
  {
    id: 'brand-lipsy',
    name: 'LIPSY LONDON',
    tagline: 'Signature British Heritage',
    logoText: 'LL',
    emoji: '👑',
    category: 'Evening Gowns',
    bgColor: '#2A1A3A',
    itemCount: 120,
    verified: true,
  },
  {
    id: 'brand-mango',
    name: 'MANGO CAPSULE',
    tagline: 'Mediterranean Sophistication',
    logoText: 'MNG',
    emoji: '🥭',
    category: 'Resort Linen',
    bgColor: '#332014',
    itemCount: 110,
    verified: true,
  },
  {
    id: 'brand-acne',
    name: 'ACNE STUDIOS',
    tagline: 'Avant-Garde Streetwear',
    logoText: 'AS',
    emoji: '🕶️',
    category: 'Luxury Street',
    bgColor: '#1B1B24',
    itemCount: 65,
    verified: true,
  },
  {
    id: 'brand-leather',
    name: 'ATELIER CUIR',
    tagline: 'Florentine Leathercraft',
    logoText: 'BAG',
    emoji: '👜',
    category: 'Leather Bags',
    bgColor: '#2C1D1A',
    itemCount: 78,
    verified: true,
  },
  {
    id: 'brand-horlogerie',
    name: 'TIME ATELIER',
    tagline: 'Swiss Horology & Fine Jewels',
    logoText: 'LUXE',
    emoji: '⌚',
    category: 'Fine Watches',
    bgColor: '#192622',
    itemCount: 52,
    verified: true,
  },
];

// Curated Editorial Lookbooks & Seasonal Campaigns
export const EDITORIAL_LOOKBOOKS: EditorialLookbook[] = [
  {
    id: 'lookbook-spring-26',
    season: 'SPRING / SUMMER 2026',
    title: 'THE LINEN CAPSULE',
    subtitle: 'Sculpted lightweight tailoring, airy linens, and serene earthy palettes crafted for effortless luxury.',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80',
    badge: 'EXCLUSIVE EDIT',
    curator: 'Shoplon Atelier',
  },
  {
    id: 'lookbook-monochrome',
    season: 'RUNWAY EDITION',
    title: 'MONOCHROME MINIMALISM',
    subtitle: 'Sharp silhouettes and tactile cashmere blazers celebrating timeless architectural elegance.',
    image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1200&q=80',
    badge: 'NEW ARRIVAL',
    curator: 'Milan Studio',
  },
];

// Brand Trust Pillars
export const BRAND_PILLARS: BrandPillar[] = [
  {
    id: 'pillar-authentic',
    icon: '★',
    title: '100% Authentic',
    description: 'Certified luxury boutiques',
  },
  {
    id: 'pillar-shipping',
    icon: '⚡',
    title: 'Express Delivery',
    description: 'Fast global carbon-neutral',
  },
  {
    id: 'pillar-returns',
    icon: '↺',
    title: '30-Day Returns',
    description: 'Free doorstep pickup',
  },
  {
    id: 'pillar-support',
    icon: '◆',
    title: 'VIP Concierge',
    description: '24/7 personal styling',
  },
];

// "Shop The Look" Complete Coordinated Outfits
export const SHOP_THE_LOOK_SETS: LookbookOutfit[] = [
  {
    id: 'outfit-1',
    title: 'THE SARTORIAL OVERCOAT LOOK',
    season: 'AUTUMN / WINTER EDITORIAL',
    subtitle: 'Classic tailoring meets modern fluid trousers and Italian leather.',
    image: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1200&q=80',
    totalBundlePrice: 1823,
    hotspots: [
      {
        id: 'hs-1',
        xPercent: 50,
        yPercent: 36,
        productId: 'pop-1',
        title: 'Double-Breasted Wool Trench',
        brandName: 'Lipsy London',
        price: 420,
      },
      {
        id: 'hs-2',
        xPercent: 54,
        yPercent: 68,
        productId: 'ext-3',
        title: 'High-Waist Tailored Trousers',
        brandName: 'COS Essentials',
        price: 203,
      },
      {
        id: 'hs-3',
        xPercent: 78,
        yPercent: 48,
        productId: 'pop-6',
        title: 'Florentine Leather Day Tote',
        brandName: 'Lipsy London',
        price: 1200,
      },
    ],
  },
  {
    id: 'outfit-2',
    title: 'THE RESORT LINEN ENSEMBLE',
    season: 'SPRING / SUMMER 2026',
    subtitle: 'European flax gown paired with artisan saddle bag and minimal chic.',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80',
    totalBundlePrice: 609,
    hotspots: [
      {
        id: 'hs-4',
        xPercent: 50,
        yPercent: 44,
        productId: 'flash-4',
        title: 'Sculpted Linen Summer Dress',
        brandName: 'Mango Selection',
        price: 294,
      },
      {
        id: 'hs-5',
        xPercent: 70,
        yPercent: 56,
        productId: 'ext-4',
        title: 'Woven Calfskin Crossbody Bag',
        brandName: 'Massimo Dutti',
        price: 315,
      },
    ],
  },
];

// Atelier Craftsmanship & Fabric Stories (Zara Studio & Editions)
export const STUDIO_CRAFT_STORIES: StudioCraftStory[] = [
  {
    id: 'craft-cashmere',
    title: 'THE CASHMERE ORIGIN',
    fabricTitle: '100% Mongolian Grade-A Cashmere',
    origin: 'Ulaanbaatar Atelier',
    description: 'Combed from pure high-altitude fleece, providing extraordinary thermal weightlessness and feather-soft tactile finish.',
    image: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80',
    badge: 'GRADE-A RAW FIBER',
    categoryKey: 'knitwear',
  },
  {
    id: 'craft-wool',
    title: 'SARTORIAL FLUIDITY',
    fabricTitle: 'Double-Faced Biella Virgin Wool',
    origin: 'Piedmont, Northern Italy',
    description: 'Architecturally structured with notched peaked lapels, natural horn buttons, and breathable silk cupro inner lining.',
    image: 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=800&q=80',
    badge: 'ITALIAN SUITING',
    categoryKey: 'outerwear',
  },
  {
    id: 'craft-leather',
    title: 'ARTISAN LEATHERCRAFT',
    fabricTitle: 'Hand-Buffed Florentine Calfskin',
    origin: 'Tuscany, Italy',
    description: 'Vegetable-tanned full-grain leather that naturally patinas with wear, handcrafted in limited small-batch atelier runs.',
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
    badge: 'HANDCRAFTED TUSCANY',
    categoryKey: 'bags',
  },
];

// 1. Popular Products
export const DEMO_POPULAR_PRODUCTS: Product[] = [
  {
    id: 'pop-1',
    image: DEMO_PRODUCT_IMAGES.img1,
    images: [DEMO_PRODUCT_IMAGES.img1, DEMO_PRODUCT_IMAGES.img9, DEMO_PRODUCT_IMAGES.img10],
    title: 'Double-Breasted Wool Trench Overcoat',
    brandName: 'Lipsy London',
    price: 540,
    priceAfterDiscount: 420,
    discountPercent: 20,
    category: 'outerwear',
    isNewIn: true,
    description: 'Tailored oversized camel trench crafted from premium virgin wool with notched lapels and tortoiseshell buttons.',
  },
  {
    id: 'pop-2',
    image: DEMO_PRODUCT_IMAGES.img4,
    images: [DEMO_PRODUCT_IMAGES.img4, DEMO_PRODUCT_IMAGES.img1, DEMO_PRODUCT_IMAGES.img10],
    title: 'Tailored Italian Suiting Wool Blazer',
    brandName: 'Massimo Dutti',
    price: 800,
    category: 'outerwear',
    isNewIn: true,
    description: 'Structured single-breasted blazer with sharp peaked shoulders, horn buttons, and cupro silk lining.',
  },
  {
    id: 'pop-3',
    image: DEMO_PRODUCT_IMAGES.img5,
    images: [DEMO_PRODUCT_IMAGES.img5, DEMO_PRODUCT_IMAGES.img11, DEMO_PRODUCT_IMAGES.img5],
    title: 'Chunky Platform Leather Street Sneakers',
    brandName: 'Zara Studio',
    price: 650.62,
    priceAfterDiscount: 390.36,
    discountPercent: 40,
    category: 'footwear',
    isNewIn: false,
    description: 'Sculpted architectural midsole with premium calfskin panels and cushioned ergonomic footbed.',
  },
  {
    id: 'pop-4',
    image: DEMO_PRODUCT_IMAGES.img6,
    images: [DEMO_PRODUCT_IMAGES.img6, DEMO_PRODUCT_IMAGES.img3, DEMO_PRODUCT_IMAGES.img6],
    title: 'Oversized Ribbed Cashmere Crewneck',
    brandName: 'COS Essentials',
    price: 1264,
    priceAfterDiscount: 1200.8,
    discountPercent: 5,
    category: 'knitwear',
    isNewIn: true,
    description: 'Pure Mongolian grade-A cashmere knitted with seamless drop-shoulder construction.',
  },
  {
    id: 'pop-5',
    image: DEMO_PRODUCT_IMAGES.img7,
    images: [DEMO_PRODUCT_IMAGES.img7, DEMO_PRODUCT_IMAGES.img2, DEMO_PRODUCT_IMAGES.img7],
    title: 'Pleated Satin Bias-Cut Slip Dress',
    brandName: 'Lipsy London',
    price: 650.62,
    priceAfterDiscount: 390.36,
    discountPercent: 40,
    category: 'dresses',
    isNewIn: false,
    description: 'Fluid heavyweight satin draping gracefully over the body with delicate adjustable spaghetti straps.',
  },
  {
    id: 'pop-6',
    image: DEMO_PRODUCT_IMAGES.img8,
    images: [DEMO_PRODUCT_IMAGES.img8, DEMO_PRODUCT_IMAGES.img12, DEMO_PRODUCT_IMAGES.img8],
    title: 'Structured Florentine Leather Day Tote',
    brandName: 'Lipsy London',
    price: 1264,
    priceAfterDiscount: 1200.8,
    discountPercent: 5,
    category: 'bags',
    isNewIn: false,
    description: 'Minimalist carryall tote handcrafted in Tuscany with magnetic tab closure and detachable pouch.',
  },
];

// 2. Flash Sale Products
export const DEMO_FLASH_SALE_PRODUCTS: Product[] = [
  {
    id: 'flash-1',
    image: DEMO_PRODUCT_IMAGES.img5,
    title: 'Chunky Platform Leather Street Sneakers',
    brandName: 'Zara Studio',
    price: 650.62,
    priceAfterDiscount: 390.36,
    discountPercent: 40,
    category: 'footwear',
    isNewIn: false,
    description: 'Sculpted architectural midsole with premium calfskin panels.',
  },
  {
    id: 'flash-2',
    image: DEMO_PRODUCT_IMAGES.img6,
    title: 'Oversized Ribbed Cashmere Crewneck',
    brandName: 'COS Essentials',
    price: 1264,
    priceAfterDiscount: 1200.8,
    discountPercent: 5,
    category: 'knitwear',
    isNewIn: true,
    description: 'Pure Mongolian grade-A cashmere knit sweater.',
  },
  {
    id: 'flash-3',
    image: DEMO_PRODUCT_IMAGES.img4,
    title: 'Tailored Italian Suiting Wool Blazer',
    brandName: 'Massimo Dutti',
    price: 800,
    priceAfterDiscount: 680,
    discountPercent: 15,
    category: 'outerwear',
    isNewIn: false,
    description: 'Structured single-breasted blazer with peaked lapels.',
  },
  {
    id: 'flash-4',
    image: DEMO_PRODUCT_IMAGES.img2,
    title: 'Sculpted Linen Tiered Summer Dress',
    brandName: 'Mango Selection',
    price: 490,
    priceAfterDiscount: 294,
    discountPercent: 40,
    category: 'dresses',
    isNewIn: true,
    description: 'Breezy European flax linen gown with sweetheart neckline.',
  },
];

// 3. Best Sellers Products
export const DEMO_BEST_SELLERS_PRODUCTS: Product[] = [
  {
    id: 'best-1',
    image: DEMO_PRODUCT_IMAGES.img7,
    title: 'Pleated Satin Bias-Cut Slip Dress',
    brandName: 'Lipsy London',
    price: 650.62,
    priceAfterDiscount: 390.36,
    discountPercent: 40,
    category: 'dresses',
    isNewIn: false,
    description: 'Fluid heavyweight satin draping gracefully over the body.',
  },
  {
    id: 'best-2',
    image: DEMO_PRODUCT_IMAGES.img8,
    title: 'Structured Florentine Leather Day Tote',
    brandName: 'Lipsy London',
    price: 1264,
    priceAfterDiscount: 1200.8,
    discountPercent: 5,
    category: 'bags',
    isNewIn: false,
    description: 'Minimalist carryall tote handcrafted in Tuscany.',
  },
  {
    id: 'best-3',
    image: DEMO_PRODUCT_IMAGES.img4,
    title: 'Tailored Italian Suiting Wool Blazer',
    brandName: 'Massimo Dutti',
    price: 800,
    priceAfterDiscount: 680,
    discountPercent: 15,
    category: 'outerwear',
    isNewIn: true,
    description: 'Single-breasted wool blazer with sharp structure.',
  },
  {
    id: 'best-4',
    image: DEMO_PRODUCT_IMAGES.img1,
    title: 'Double-Breasted Wool Trench Overcoat',
    brandName: 'Lipsy London',
    price: 540,
    priceAfterDiscount: 420,
    discountPercent: 20,
    category: 'outerwear',
    isNewIn: true,
    description: 'Tailored oversized camel trench crafted from premium virgin wool.',
  },
];

// 4. Extended Luxury Catalog Collection
export const EXTENDED_CATALOG_PIECES: Product[] = [
  {
    id: 'ext-1',
    image: DEMO_PRODUCT_IMAGES.img9,
    title: 'Cropped Parisian Trench Jacket',
    brandName: 'Acne Studios',
    price: 620,
    priceAfterDiscount: 465,
    discountPercent: 25,
    category: 'outerwear',
    isNewIn: true,
    description: 'Contemporary cropped silhouette with storm flap and double horn buttons.',
  },
  {
    id: 'ext-2',
    image: DEMO_PRODUCT_IMAGES.img10,
    title: 'Minimalist Oversized Studio Bomber',
    brandName: 'Zara Studio',
    price: 340,
    priceAfterDiscount: 238,
    discountPercent: 30,
    category: 'outerwear',
    isNewIn: true,
    description: 'Heavyweight satin shell bomber with ribbed collar and drop shoulders.',
  },
  {
    id: 'ext-3',
    image: DEMO_PRODUCT_IMAGES.img11,
    title: 'High-Waist Tailored Wool Trousers',
    brandName: 'COS Essentials',
    price: 290,
    priceAfterDiscount: 203,
    discountPercent: 30,
    category: 'jeans',
    isNewIn: true,
    description: 'Fluid drape wide-leg trousers featuring front pleats and concealed closure.',
  },
  {
    id: 'ext-4',
    image: DEMO_PRODUCT_IMAGES.img12,
    title: 'Woven Calfskin Crossbody Saddle Bag',
    brandName: 'Massimo Dutti',
    price: 450,
    priceAfterDiscount: 315,
    discountPercent: 30,
    category: 'bags',
    isNewIn: true,
    description: 'Hand-woven artisan leather with magnetic flap and adjustable shoulder strap.',
  },
  {
    id: 'ext-5',
    image: DEMO_PRODUCT_IMAGES.img3,
    title: 'Heavyweight Organic Cotton Studio Hoodie',
    brandName: 'Acne Studios',
    price: 380,
    priceAfterDiscount: 285,
    discountPercent: 25,
    category: 'knitwear',
    isNewIn: false,
    description: '480gsm custom loopback French terry with subtle tonal embroidery.',
  },
  {
    id: 'ext-6',
    image: DEMO_PRODUCT_IMAGES.img2,
    title: 'Backless Linen Evening Maxi Dress',
    brandName: 'Mango Capsule',
    price: 520,
    priceAfterDiscount: 364,
    discountPercent: 30,
    category: 'dresses',
    isNewIn: true,
    description: 'Sensual back cutout with delicate crisscross ties and flared hem.',
  },
];

// 5. Kids Products
export const DEMO_KIDS_PRODUCTS: Product[] = [
  {
    id: 'kids-1',
    image: DEMO_PRODUCT_IMAGES.kids1,
    title: 'Cotton Poplin Ruched Tiered Dress',
    brandName: 'Lipsy Kids',
    price: 650.62,
    priceAfterDiscount: 590.36,
    discountPercent: 24,
    category: 'kids',
    isNewIn: true,
  },
  {
    id: 'kids-2',
    image: DEMO_PRODUCT_IMAGES.kids2,
    title: 'Organic Striped Casual Knit Set',
    brandName: 'Lipsy Kids',
    price: 650.62,
    category: 'kids',
    isNewIn: true,
  },
  {
    id: 'kids-3',
    image: DEMO_PRODUCT_IMAGES.kids3,
    title: 'Ruffle-Sleeve Ponte-Knit Holiday Dress',
    brandName: 'Lipsy Kids',
    price: 400,
    category: 'kids',
  },
  {
    id: 'kids-4',
    image: DEMO_PRODUCT_IMAGES.kids4,
    title: 'Quilted Outdoor Warm Puffer Jacket',
    brandName: 'Lipsy Kids',
    price: 400,
    priceAfterDiscount: 360,
    discountPercent: 20,
    category: 'kids',
  },
  {
    id: 'kids-5',
    image: DEMO_PRODUCT_IMAGES.kids5,
    title: 'Printed Sleeveless Tiered Swing Dress',
    brandName: 'Lipsy Kids',
    price: 654,
    category: 'kids',
  },
  {
    id: 'kids-6',
    image: DEMO_PRODUCT_IMAGES.kids6,
    title: 'Cotton Heritage Fleece Sweatshirt',
    brandName: 'Lipsy Kids',
    price: 250,
    category: 'kids',
  },
];

// Master Catalog List
export const ALL_CATALOG_PRODUCTS: Product[] = [
  ...DEMO_POPULAR_PRODUCTS,
  ...DEMO_FLASH_SALE_PRODUCTS,
  ...DEMO_BEST_SELLERS_PRODUCTS,
  ...EXTENDED_CATALOG_PIECES,
];

// Helper to find any product by ID across all demo catalogs
export function findProductById(id: string): Product | undefined {
  const all = [
    ...ALL_CATALOG_PRODUCTS,
    ...DEMO_KIDS_PRODUCTS,
  ];
  return all.find((p) => p.id === id);
}
