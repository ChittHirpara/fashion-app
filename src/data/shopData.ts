import { Product, ProductCollection, ProductCategory } from '../types/shop';

export const HERO_CAMPAIGN = {
  id: 'campaign-autumn-winter-2026',
  eyebrow: 'EDITORIAL ARCHIVE 2026',
  title: 'THE ARCHITECTURAL SILHOUETTE',
  subtitle: 'Conscious luxury tailoring engineered to harmonize with your digital wardrobe.',
  buttonText: 'EXPLORE THE EDIT',
  imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1600',
  collection: 'Quiet Luxury' as ProductCollection,
};

export const CATEGORY_TILES: {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  category: ProductCategory;
}[] = [
  {
    id: 'cat-women',
    title: 'WOMEN',
    subtitle: 'Sculptural Tailoring & Silks',
    image: 'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?q=80&w=800',
    category: 'women',
  },
  {
    id: 'cat-men',
    title: 'MEN',
    subtitle: 'Structured Overcoats & Relaxed Knits',
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=800',
    category: 'men',
  },
  {
    id: 'cat-shoes',
    title: 'SHOES',
    subtitle: 'Handcrafted Loafers & Boots',
    image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=800',
    category: 'shoes',
  },
  {
    id: 'cat-accessories',
    title: 'ACCESSORIES',
    subtitle: 'Structured Leather & Brushed Metals',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=800',
    category: 'accessories',
  },
  {
    id: 'cat-new-arrivals',
    title: 'NEW ARRIVALS',
    subtitle: 'This Week’s Curated Drops',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=800',
    category: 'new-arrivals',
  },
];

export const FEATURED_COLLECTIONS: {
  name: ProductCollection;
  description: string;
  tagline: string;
}[] = [
  {
    name: 'Quiet Luxury',
    description: 'Subtle elegance, premium raw wools and unembellished purity.',
    tagline: 'Understated Sophistication',
  },
  {
    name: 'Urban Minimal',
    description: 'Monochrome precision, architectural drape and contemporary cuts.',
    tagline: 'Clean Architectural Lines',
  },
  {
    name: 'Modern Classics',
    description: 'Heritage patterns and bespoke craftsmanship modernized for the atelier.',
    tagline: 'Timeless Everyday Elegance',
  },
  {
    name: 'Everyday Essentials',
    description: 'Foundation layers that seamlessly cross-coordinate with everything.',
    tagline: 'Core Capsule Foundation',
  },
  {
    name: 'Seasonal Edit',
    description: 'Weather-calibrated layers for transitioning between temperatures.',
    tagline: 'Meteorological Cohesion',
  },
];

export const PRODUCTS_CATALOG: Product[] = [
  {
    id: 'prod-1',
    name: 'Oversized Wool Flannel Blazer',
    subtitle: 'Double-breasted virgin wool tailoring',
    price: 9490,
    originalPrice: 11990,
    category: 'women',
    collection: 'Quiet Luxury',
    imageUrl: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800',
    additionalImages: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800',
      'https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?q=80&w=800',
    ],
    description:
      'Cut from Italian virgin wool flannel, this double-breasted blazer exhibits structured shoulders, notched lapels, and horn buttons. Designed to be layered over fine knitwear or silk blouses.',
    composition: '100% Virgin Wool. Lining: 100% Cupro.',
    care: 'Specialist dry clean only. Cool iron on reverse.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Oatmeal', hex: '#D8C7B5' },
      { name: 'Charcoal', hex: '#292722' },
      { name: 'Espresso', hex: '#3B2F2F' },
    ],
    isNewArrival: true,
    isBestSeller: true,
    matchedWardrobePieces: ['Ivory Silk Button-Up Shirt', 'High-Waisted Tailored Trousers'],
  },
  {
    id: 'prod-2',
    name: 'Mulberry Silk Drape Shirt',
    subtitle: 'Fluid 19mm crepe de chine',
    price: 6990,
    originalPrice: 8490,
    category: 'women',
    collection: 'Modern Classics',
    imageUrl: 'https://images.unsplash.com/photo-1598554747436-c9293d6a588f?q=80&w=800',
    additionalImages: [
      'https://images.unsplash.com/photo-1598554747436-c9293d6a588f?q=80&w=800',
    ],
    description:
      'An essential staple crafted in sandwashed mulberry silk. Features a clean concealed placket, elongated cuffs, and relaxed curved hem.',
    composition: '100% Mulberry Silk (19mm).',
    care: 'Dry clean or gentle hand wash cold with silk detergent.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Ivory', hex: '#F7F4EE' },
      { name: 'Champagne', hex: '#E8E0D4' },
      { name: 'Midnight', hex: '#1A2430' },
    ],
    isNewArrival: true,
    isBestSeller: true,
    matchedWardrobePieces: ['Pleated A-Line Midi Skirt', 'Handcrafted Leather Loafers'],
  },
  {
    id: 'prod-3',
    name: 'Pleated Wide-Leg Trousers',
    subtitle: 'High-rise tailored silhouette',
    price: 5490,
    category: 'women',
    collection: 'Everyday Essentials',
    imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=800',
    additionalImages: [
      'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=800',
    ],
    description:
      'Architectural trousers with deep front pleats, slanted pockets, and a fluid drape. Styled seamlessly from day atelier to evening dinners.',
    composition: '70% Wool, 28% Viscose, 2% Elastane.',
    care: 'Dry clean recommended.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Charcoal Black', hex: '#171717' },
      { name: 'Taupe Sand', hex: '#B49A7A' },
      { name: 'Beige Cream', hex: '#E8E0D4' },
    ],
    isNewArrival: false,
    isBestSeller: true,
    matchedWardrobePieces: ['Cashmere Crewneck Knit', 'Double-Breasted Wool Blazer'],
  },
  {
    id: 'prod-4',
    name: 'Ribbed Cashmere Mock-Neck Knit',
    subtitle: 'Grade-A Mongolian cashmere',
    price: 8490,
    originalPrice: 10490,
    category: 'women',
    collection: 'Seasonal Edit',
    imageUrl: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=800',
    additionalImages: [
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=800',
    ],
    description:
      'Spun from 2-ply Mongolian cashmere with a subtle mock neckline and drop shoulders for effortless warmth and soft tactile luxury.',
    composition: '100% Grade-A Mongolian Cashmere.',
    care: 'Hand wash in lukewarm water with cashmere shampoo. Dry flat.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Warm Camel', hex: '#C19A6B' },
      { name: 'Bone White', hex: '#F7F4EE' },
      { name: 'Mineral Grey', hex: '#888176' },
    ],
    isNewArrival: true,
    isBestSeller: false,
    matchedWardrobePieces: ['Classic Belted Trench Coat', 'Handcrafted Leather Loafers'],
  },
  {
    id: 'prod-5',
    name: 'Asymmetric Pleated Wool Dress',
    subtitle: 'Sculptural architectural midi',
    price: 11990,
    category: 'women',
    collection: 'Urban Minimal',
    imageUrl: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800',
    additionalImages: [
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800',
    ],
    description:
      'A study in proportion and restraint. Features asymmetrical pleating, a high bateau neckline, and an invisible side closure.',
    composition: '96% Virgin Wool, 4% Silk.',
    care: 'Dry clean only.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Raven Black', hex: '#171717' },
      { name: 'Olive Bronze', hex: '#554D3F' },
    ],
    isNewArrival: true,
    isBestSeller: false,
    matchedWardrobePieces: ['Minimalist Structured Leather Tote'],
  },
  {
    id: 'prod-6',
    name: 'Belted Gabardine Trench Coat',
    subtitle: 'Water-repellent Japanese cotton',
    price: 16990,
    originalPrice: 19990,
    category: 'women',
    collection: 'Quiet Luxury',
    imageUrl: 'https://images.unsplash.com/photo-1544923246-77307dd654cb?q=80&w=800',
    additionalImages: [
      'https://images.unsplash.com/photo-1544923246-77307dd654cb?q=80&w=800',
    ],
    description:
      'Woven from dense Japanese cotton gabardine with raglan sleeves, storm flaps, tortoiseshell buttons, and a removable waist belt.',
    composition: '100% Water-Resistant Cotton Gabardine.',
    care: 'Specialist dry clean only.',
    sizes: ['S', 'M', 'L'],
    colors: [
      { name: 'Classic Khaki', hex: '#C2B280' },
      { name: 'Deep Black', hex: '#171717' },
    ],
    isNewArrival: false,
    isBestSeller: true,
    matchedWardrobePieces: ['Ivory Silk Button-Up Shirt', 'High-Waisted Tailored Trousers'],
  },

  // MEN'S EDIT
  {
    id: 'prod-7',
    name: 'Double-Breasted Wool Overcoat',
    subtitle: 'Structured broad-shoulder silhouette',
    price: 18490,
    originalPrice: 21990,
    category: 'men',
    collection: 'Quiet Luxury',
    imageUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=800',
    additionalImages: [
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=800',
    ],
    description:
      'Impeccably tailored from heavyweight Melton wool. Features peak lapels, horn buttons, deep internal pockets, and a clean back vent.',
    composition: '80% Wool, 20% Cashmere. Viscose lining.',
    care: 'Dry clean only.',
    sizes: ['38R', '40R', '42R', '44R'],
    colors: [
      { name: 'Midnight Navy', hex: '#151D28' },
      { name: 'Charcoal Grey', hex: '#2C2C2C' },
      { name: 'Camel', hex: '#B8860B' },
    ],
    isNewArrival: true,
    isBestSeller: true,
    matchedWardrobePieces: ['Handcrafted Leather Loafers'],
  },
  {
    id: 'prod-8',
    name: 'Relaxed Poplin Cotton Overshirt',
    subtitle: 'Garment-dyed structured cotton',
    price: 4990,
    category: 'men',
    collection: 'Everyday Essentials',
    imageUrl: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=800',
    additionalImages: [
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=800',
    ],
    description:
      'A versatile layering piece crafted from crisp organic cotton poplin. Designed with dual chest flap pockets and mother-of-pearl buttons.',
    composition: '100% Organic Long-Staple Cotton.',
    care: 'Machine wash gentle cold. Line dry.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Crisp White', hex: '#FFFFFF' },
      { name: 'Sand Beige', hex: '#D8C7B5' },
      { name: 'Olive Smoke', hex: '#5D6052' },
    ],
    isNewArrival: true,
    isBestSeller: false,
    matchedWardrobePieces: ['Cashmere Crewneck Knit'],
  },
  {
    id: 'prod-9',
    name: 'Tailored Straight-Leg Wool Trousers',
    subtitle: 'Classic front crease with side adjusters',
    price: 6490,
    category: 'men',
    collection: 'Modern Classics',
    imageUrl: 'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?q=80&w=800',
    additionalImages: [
      'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?q=80&w=800',
    ],
    description:
      'Engineered with internal waist adjusters eliminating the need for belts. Sharp central creases provide an uninterrupted vertical line.',
    composition: '100% Super 120s Wool.',
    care: 'Dry clean only.',
    sizes: ['30', '32', '34', '36'],
    colors: [
      { name: 'Espresso Charcoal', hex: '#292722' },
      { name: 'Sand Taupe', hex: '#B49A7A' },
    ],
    isNewArrival: false,
    isBestSeller: true,
    matchedWardrobePieces: ['Ivory Silk Button-Up Shirt'],
  },
  {
    id: 'prod-10',
    name: 'Fine-Gauge Merino Crewneck',
    subtitle: 'Extra-fine 19.5 micron merino',
    price: 5990,
    category: 'men',
    collection: 'Seasonal Edit',
    imageUrl: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=800',
    additionalImages: [
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=800',
    ],
    description:
      'Lightweight thermal regulating knitwear tailored for transitional layering under blazers or worn solo.',
    composition: '100% Extra-Fine Merino Wool.',
    care: 'Hand wash cold or dry clean. Reshape while damp.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Heather Oatmeal', hex: '#E8E0D4' },
      { name: 'Dark Navy', hex: '#1C2833' },
      { name: 'Black', hex: '#171717' },
    ],
    isNewArrival: false,
    isBestSeller: true,
    matchedWardrobePieces: ['Classic Belted Trench Coat'],
  },

  // SHOES
  {
    id: 'prod-11',
    name: 'Calfskin Penny Loafers',
    subtitle: 'Blake-stitched Italian leather sole',
    price: 8990,
    originalPrice: 10990,
    category: 'shoes',
    collection: 'Modern Classics',
    imageUrl: 'https://images.unsplash.com/photo-1614252369475-531eba835eb1?q=80&w=800',
    additionalImages: [
      'https://images.unsplash.com/photo-1614252369475-531eba835eb1?q=80&w=800',
    ],
    description:
      'Handcrafted in Tuscany using full-grain vegetable tanned calfskin. Finished with Goodyear-welt construction for lifelong resoleability.',
    composition: '100% Calfskin Leather. Stacked leather heel.',
    care: 'Condition with neutral leather balm and polish.',
    sizes: ['39', '40', '41', '42', '43', '44'],
    colors: [
      { name: 'Polished Black', hex: '#171717' },
      { name: 'Deep Burgundy', hex: '#581845' },
    ],
    isNewArrival: true,
    isBestSeller: true,
    matchedWardrobePieces: ['High-Waisted Tailored Trousers', 'Ivory Silk Button-Up Shirt'],
  },
  {
    id: 'prod-12',
    name: 'Minimalist Leather Chelsea Boots',
    subtitle: 'Clean almond toe with elasticated side gore',
    price: 11490,
    category: 'shoes',
    collection: 'Everyday Essentials',
    imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=800',
    additionalImages: [
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=800',
    ],
    description:
      'Smooth box calf leather upper with durable rubber-injected leather soles for dependable city traction.',
    composition: '100% Full-Grain Box Calf Leather.',
    care: 'Wipe clean with a soft dry cloth. Store with cedar shoe trees.',
    sizes: ['39', '40', '41', '42', '43', '44'],
    colors: [
      { name: 'Matte Black', hex: '#171717' },
      { name: 'Espresso Brown', hex: '#3B2F2F' },
    ],
    isNewArrival: false,
    isBestSeller: true,
    matchedWardrobePieces: ['Classic Belted Trench Coat'],
  },
  {
    id: 'prod-13',
    name: 'Sculptural Pointed Mule',
    subtitle: 'Architectural kitten heel with padded footbed',
    price: 7490,
    category: 'shoes',
    collection: 'Urban Minimal',
    imageUrl: 'https://images.unsplash.com/photo-1582844256061-89a1687b3a0e?q=80&w=800',
    additionalImages: [
      'https://images.unsplash.com/photo-1582844256061-89a1687b3a0e?q=80&w=800',
    ],
    description:
      'Sharp elongated point silhouette perched upon a 45mm sculptural heel. Padded nappa insole ensures day-long wearability.',
    composition: '100% Nappa Leather Upper & Lining.',
    care: 'Protect with leather guard spray before first wear.',
    sizes: ['36', '37', '38', '39', '40', '41'],
    colors: [
      { name: 'Ivory Cream', hex: '#F7F4EE' },
      { name: 'Jet Black', hex: '#171717' },
    ],
    isNewArrival: true,
    isBestSeller: false,
    matchedWardrobePieces: ['Pleated A-Line Midi Skirt'],
  },

  // ACCESSORIES
  {
    id: 'prod-14',
    name: 'Architectural Structured Leather Tote',
    subtitle: 'Hand-painted edges with microfiber lining',
    price: 13990,
    originalPrice: 16490,
    category: 'accessories',
    collection: 'Quiet Luxury',
    imageUrl: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=800',
    additionalImages: [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=800',
    ],
    description:
      'Designed to comfortably accommodate a 15-inch laptop and daily atelier essentials. Features a magnetic bridge closure and interior zipped pocket.',
    composition: '100% Grained Calfskin. Suede microfiber interior.',
    care: 'Avoid prolonged moisture exposure. Store in included cotton dust bag.',
    sizes: ['One Size'],
    colors: [
      { name: 'Onyx Black', hex: '#171717' },
      { name: 'Warm Taupe', hex: '#B49A7A' },
      { name: 'Cognac', hex: '#9A5B32' },
    ],
    isNewArrival: true,
    isBestSeller: true,
    matchedWardrobePieces: ['Double-Breasted Wool Blazer', 'Handcrafted Leather Loafers'],
  },
  {
    id: 'prod-15',
    name: 'Brushed Brass Minimalist Leather Belt',
    subtitle: 'Vegetable-tanned full grain saddle leather',
    price: 2990,
    category: 'accessories',
    collection: 'Everyday Essentials',
    imageUrl: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?q=80&w=800',
    additionalImages: [
      'https://images.unsplash.com/photo-1624222247344-550fb60583dc?q=80&w=800',
    ],
    description:
      'A 30mm width leather belt with beveled burnished edges and a custom rectangular buckle forged in matte brushed brass.',
    composition: '100% Full-Grain Saddle Leather. Solid Brass hardware.',
    care: 'Condition once per season with beeswax balm.',
    sizes: ['80 cm', '85 cm', '90 cm', '95 cm'],
    colors: [
      { name: 'Dark Tan', hex: '#8B5A2B' },
      { name: 'Black', hex: '#171717' },
    ],
    isNewArrival: false,
    isBestSeller: true,
    matchedWardrobePieces: ['High-Waisted Tailored Trousers'],
  },
  {
    id: 'prod-16',
    name: 'Geometric Print Mulberry Silk Carré',
    subtitle: '90x90cm hand-rolled edges',
    price: 3790,
    category: 'accessories',
    collection: 'Modern Classics',
    imageUrl: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?q=80&w=800',
    additionalImages: [
      'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?q=80&w=800',
    ],
    description:
      'Hand-screen printed on heavyweight 16mm silk twill with artisan hand-rolled and hand-stitched borders. Features a refined architectural pattern.',
    composition: '100% Silk Twill.',
    care: 'Dry clean only.',
    sizes: ['90 x 90 cm'],
    colors: [
      { name: 'Oatmeal & Black', hex: '#E8E0D4' },
      { name: 'Tuscan Bronze', hex: '#B49A7A' },
    ],
    isNewArrival: true,
    isBestSeller: false,
    matchedWardrobePieces: ['Ivory Silk Button-Up Shirt'],
  },
];
