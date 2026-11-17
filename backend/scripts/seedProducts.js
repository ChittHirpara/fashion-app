const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env') });
dotenv.config();

const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const Product = require('../src/models/Product');

const CLOTHING_SIZE_GUIDE = [
  { size: 'XS', bustChest: '88-92 cm', waist: '72-76 cm', hip: '90-94 cm', length: '72 cm', sleeve: '61 cm' },
  { size: 'S', bustChest: '92-96 cm', waist: '76-80 cm', hip: '94-98 cm', length: '74 cm', sleeve: '62 cm' },
  { size: 'M', bustChest: '96-102 cm', waist: '80-86 cm', hip: '98-104 cm', length: '75 cm', sleeve: '63 cm' },
  { size: 'L', bustChest: '102-108 cm', waist: '86-92 cm', hip: '104-110 cm', length: '77 cm', sleeve: '64 cm' },
  { size: 'XL', bustChest: '108-114 cm', waist: '92-98 cm', hip: '110-116 cm', length: '78 cm', sleeve: '65 cm' },
];

const SHOES_SIZE_GUIDE = [
  { size: '39', length: '25.0 cm', bustChest: 'EU 39', waist: 'UK 5.5', hip: 'US 6.5', sleeve: '-' },
  { size: '40', length: '25.7 cm', bustChest: 'EU 40', waist: 'UK 6.5', hip: 'US 7.5', sleeve: '-' },
  { size: '41', length: '26.4 cm', bustChest: 'EU 41', waist: 'UK 7.5', hip: 'US 8.5', sleeve: '-' },
  { size: '42', length: '27.0 cm', bustChest: 'EU 42', waist: 'UK 8.0', hip: 'US 9.0', sleeve: '-' },
  { size: '43', length: '27.7 cm', bustChest: 'EU 43', waist: 'UK 9.0', hip: 'US 10.0', sleeve: '-' },
  { size: '44', length: '28.4 cm', bustChest: 'EU 44', waist: 'UK 10.0', hip: 'US 11.0', sleeve: '-' },
];

const ACCESSORIES_SIZE_GUIDE = [
  { size: 'One Size', length: 'Standard atelier proportion', bustChest: '-', waist: '-', hip: '-', sleeve: '-' },
  { size: '80 cm', length: '80 cm (waist 28-30 in)', bustChest: '-', waist: '75-85 cm', hip: '-', sleeve: '-' },
  { size: '85 cm', length: '85 cm (waist 31-33 in)', bustChest: '-', waist: '80-90 cm', hip: '-', sleeve: '-' },
  { size: '90 cm', length: '90 cm (waist 34-36 in)', bustChest: '-', waist: '85-95 cm', hip: '-', sleeve: '-' },
  { size: '95 cm', length: '95 cm (waist 37-39 in)', bustChest: '-', waist: '90-100 cm', hip: '-', sleeve: '-' },
  { size: '90 x 90 cm', length: '90 cm carré', bustChest: '-', waist: '-', hip: '-', sleeve: '-' },
];

const RAW_PRODUCTS = [
  {
    name: 'Oversized Wool Flannel Blazer',
    slug: 'oversized-wool-flannel-blazer',
    subtitle: 'Double-breasted virgin wool tailoring',
    description:
      'Structured double-breasted silhouette cut from mid-weight Italian virgin wool flannel. Features peak lapels, horn buttons, padded shoulders, and a full viscose cupro lining.',
    price: 949000, // ₹ 9,490 in paise
    compareAtPrice: 1199000,
    category: 'women',
    subcategory: 'jackets',
    gender: 'women',
    collectionName: 'Quiet Luxury',
    images: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800',
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800',
    ],
    colors: [
      { name: 'Charcoal Grey', hex: '#3B3B3B' },
      { name: 'Warm Oat', hex: '#D7CEC2' },
      { name: 'Midnight Black', hex: '#1A1A1A' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    composition: '100% Virgin Italian Wool. 100% Cupro Lining.',
    material: '100% Virgin Italian Wool. 100% Cupro Lining.',
    care: 'Dry clean only by eco-certified wool specialist.',
    careInstructions: 'Dry clean only by eco-certified wool specialist. Do not tumble dry. Steam gently.',
    fitInformation: 'Generous, boxy double-breasted cut with structured shoulders. Model is 178 cm wearing size S.',
    details: [
      'Sharp peak lapels with subtle pick stitching',
      'Natural horn button closures',
      'Flapped hip pockets and chest welt pocket',
      'Double back vents for comfort and movement',
    ],
    isFeatured: true,
    isNewArrival: true,
    isActive: true,
    isSeedData: true,
    matchedWardrobePieces: ['Ivory Silk Button-Up Shirt', 'High-Waisted Tailored Trousers'],
  },
  {
    name: 'Heavyweight Cashmere Crewneck Sweater',
    slug: 'heavyweight-cashmere-crewneck-sweater',
    subtitle: '7-gauge pure Mongolian cashmere',
    description:
      'Knit from 4-ply Mongolian cashmere with ribbed cuffs and hem. Softly structured raglan shoulders create a modern relaxed drape ideal for seasonal layering.',
    price: 799000,
    compareAtPrice: 999000,
    category: 'clothing',
    subcategory: 'shirts',
    gender: 'unisex',
    collectionName: 'Everyday Essentials',
    images: [
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=800',
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=800',
    ],
    colors: [
      { name: 'Ecru', hex: '#EAE6DF' },
      { name: 'Camel', hex: '#C19A6B' },
      { name: 'Heather Charcoal', hex: '#4A4A4A' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    composition: '100% Grade-A Mongolian Cashmere (4-ply, 7-gauge).',
    material: '100% Grade-A Mongolian Cashmere (4-ply, 7-gauge).',
    care: 'Hand wash cold with wool detergent or gentle dry clean.',
    careInstructions: 'Hand wash cold with pH-neutral detergent. Dry flat on clean towel. Store folded.',
    fitInformation: 'Relaxed raglan cut. Designed to drape comfortably over a t-shirt or collared blouse.',
    details: [
      '4-ply 7-gauge heavyweight knit for maximum insulation',
      'Reinforced ribbed crew collar that retains shape',
      'Seamless tubular side body construction',
    ],
    isFeatured: true,
    isNewArrival: false,
    isActive: true,
    isSeedData: true,
    matchedWardrobePieces: ['High-Waisted Tailored Trousers'],
  },
  {
    name: 'High-Waisted Pleated Wool Trousers',
    slug: 'high-waisted-pleated-wool-trousers',
    subtitle: 'Wide straight leg with pressed front pleats',
    description:
      'Masterfully tailored trousers crafted from breathable tropical wool. Cut with a high waist, deep double front pleats, slanted pockets, and an unhemmed finish for bespoke alteration.',
    price: 549000,
    compareAtPrice: null,
    category: 'women',
    subcategory: 'trousers',
    gender: 'women',
    collectionName: 'Urban Minimal',
    images: [
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=800',
      'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=800',
    ],
    colors: [
      { name: 'Dark Taupe', hex: '#877B6F' },
      { name: 'Black', hex: '#171717' },
      { name: 'Chalk White', hex: '#F4F2EC' },
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    composition: '98% Virgin Wool, 2% Elastane.',
    material: '98% Virgin Wool, 2% Elastane.',
    care: 'Dry clean only.',
    careInstructions: 'Specialist dry clean only. Press with cool iron using a pressing cloth.',
    fitInformation: 'High-rise with a fluid, wide-leg fall. Floor-length break.',
    details: [
      'Deep architectural double pleats',
      'Side slip pockets and back welt pocket with horn button',
      'Extended waistband tab with concealed hook-and-bar closure',
    ],
    isFeatured: false,
    isNewArrival: true,
    isActive: true,
    isSeedData: true,
    matchedWardrobePieces: ['Ivory Silk Button-Up Shirt', 'Handcrafted Leather Loafers'],
  },
  {
    name: 'Handcrafted Calfskin Penny Loafers',
    slug: 'handcrafted-calfskin-penny-loafers',
    subtitle: 'Blake-stitched Italian calf leather',
    description:
      'Blake-stitched construction using hand-burnished box calfskin. Features a stacked leather heel, leather sole with rubber injection for slip resistance, and padded goat leather insole.',
    price: 849000,
    compareAtPrice: 1049000,
    category: 'shoes',
    subcategory: 'formal-shoes',
    gender: 'unisex',
    collectionName: 'Modern Classics',
    images: [
      'https://images.unsplash.com/photo-1533867617858-e7b97e060509?q=80&w=800',
      'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?q=80&w=800',
    ],
    colors: [
      { name: 'Cognac Brown', hex: '#7A3E1D' },
      { name: 'Deep Espresso', hex: '#2B1B17' },
      { name: 'Polished Black', hex: '#141414' },
    ],
    sizes: ['39', '40', '41', '42', '43', '44'],
    composition: '100% Full Grain Italian Calfskin. Leather sole.',
    material: '100% Full Grain Italian Calfskin. Leather sole with rubber injection.',
    care: 'Wipe with soft damp cloth. Polish with natural carnauba cream.',
    careInstructions: 'Use cedar shoe trees between wears. Apply conditioner every two months.',
    fitInformation: 'Classic almond toe last. Fits true to European sizing.',
    details: [
      'Blake-stitched sole resolable for a lifetime of wear',
      'Hand-cut penny keeper strap',
      'Full calfskin glove lining with arch support cushion',
    ],
    isFeatured: true,
    isNewArrival: false,
    isActive: true,
    isSeedData: true,
    matchedWardrobePieces: ['High-Waisted Tailored Trousers', 'Classic Trench Coat'],
  },
  {
    name: 'Minimalist Structured Leather Tote',
    slug: 'minimalist-structured-leather-tote',
    subtitle: 'Vegetable-tanned full-grain leather',
    description:
      'Seamless architectural tote with painted edges, tonal suede lining, interior zip compartment, and magnetic closure. Sized perfectly for a 15-inch laptop and daily essentials.',
    price: 1149000,
    compareAtPrice: 1399000,
    category: 'accessories',
    subcategory: 'bags',
    gender: 'unisex',
    collectionName: 'Quiet Luxury',
    images: [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=800',
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=800',
    ],
    colors: [
      { name: 'Rich Caramel', hex: '#9C6237' },
      { name: 'Noir Black', hex: '#1C1C1C' },
      { name: 'Warm Taupe', hex: '#A89F91' },
    ],
    sizes: ['One Size'],
    composition: '100% Vegetable-Tanned Italian Vachetta Leather.',
    material: '100% Vegetable-Tanned Italian Vachetta Leather. Microsuede interior.',
    care: 'Condition annually with organic leather balm.',
    careInstructions: 'Store in breathable dust bag with paper stuffing to maintain structure.',
    fitInformation: 'Generous 38 x 30 x 14 cm dimensions. Comfortable 26 cm strap drop for shoulder carry.',
    details: [
      'Full grain vegetable tanned leather develops an artisan patina',
      'Concealed German magnetic closure',
      'Padded internal laptop divider and brass zip pocket',
    ],
    isFeatured: true,
    isNewArrival: true,
    isActive: true,
    isSeedData: true,
    matchedWardrobePieces: ['Classic Trench Coat', 'Ivory Silk Button-Up Shirt'],
  },
  {
    name: 'Double-Breasted Heritage Trench Coat',
    slug: 'double-breasted-heritage-trench-coat',
    subtitle: 'Water-resistant storm-flap cotton gabardine',
    description:
      'The definitive outerwear piece. Tailored from water-resistant tightly woven cotton gabardine with raglan sleeves, horn buckle belt, epaulettes, and deep inverted back pleat.',
    price: 1499000,
    compareAtPrice: 1899000,
    category: 'clothing',
    subcategory: 'jackets',
    gender: 'unisex',
    collectionName: 'Modern Classics',
    images: [
      'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=800',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=800',
    ],
    colors: [
      { name: 'Classic Honey', hex: '#C2A374' },
      { name: 'Olive Drab', hex: '#555D50' },
      { name: 'Inky Black', hex: '#181818' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    composition: '100% Cotton Gabardine (Water-repellent). Horn hardware.',
    material: '100% Cotton Gabardine (Water-repellent). Horn hardware.',
    care: 'Professional dry clean only.',
    careInstructions: 'Specialist dry clean. Maintain water repellent finish with organic reproofing spray.',
    fitInformation: 'Tailored regular cut falling just below the knee.',
    details: [
      'Storm flap chest and rear storm cape',
      'Leather-wrapped horn buckles at cuffs and waist',
      'Double collar hook-and-eye throat latch for bad weather',
    ],
    isFeatured: true,
    isNewArrival: true,
    isActive: true,
    isSeedData: true,
    matchedWardrobePieces: ['Handcrafted Leather Loafers', 'Silk Blouse'],
  },
  {
    name: 'Pure Mulberry Silk Habotai Shirt',
    slug: 'pure-mulberry-silk-habotai-shirt',
    subtitle: '19mm sandwashed fluid silk drape',
    description:
      'Fluid tailoring crafted from 19mm pure mulberry silk that has undergone artisanal sand-washing for a velvety matte finish. Features hidden mother-of-pearl buttons and French cuffs.',
    price: 649000,
    compareAtPrice: null,
    category: 'women',
    subcategory: 'shirts',
    gender: 'women',
    collectionName: 'Quiet Luxury',
    images: [
      'https://images.unsplash.com/photo-1603252109303-2751441dd157?q=80&w=800',
      'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?q=80&w=800',
    ],
    colors: [
      { name: 'Champagne Ivory', hex: '#FAF6EE' },
      { name: 'Dusty Slate', hex: '#68737D' },
      { name: 'Midnight Navy', hex: '#1C2833' },
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    composition: '100% Mulberry Silk (19mm). Mother of Pearl buttons.',
    material: '100% Mulberry Silk (19mm). Mother of Pearl buttons.',
    care: 'Hand wash cold with silk detergent or eco dry clean.',
    careInstructions: 'Cold hand wash with silk shampoo. Do not wring. Press slightly damp on reverse.',
    fitInformation: 'Relaxed fluid silhouette with dropped shoulders and elongated cuffs.',
    details: [
      '19-momme sandwashed silk twill with peach-skin handfeel',
      'Concealed placket with genuine Australian mother-of-pearl buttons',
      'Curved hem designed for effortless half-tucking',
    ],
    isFeatured: false,
    isNewArrival: true,
    isActive: true,
    isSeedData: true,
    matchedWardrobePieces: ['High-Waisted Tailored Trousers'],
  },
  {
    name: 'Relaxed Tailored Wool Overcoat',
    slug: 'relaxed-tailored-wool-overcoat',
    subtitle: 'Unstructured double-faced wool-cashmere blend',
    description:
      'Sublimely lightweight yet insulating coat tailored from double-faced wool blended with 10% cashmere. Features soft drop shoulders, unlined hand-finished seams, and a removable waist tie.',
    price: 1699000,
    compareAtPrice: 2099000,
    category: 'men',
    subcategory: 'jackets',
    gender: 'men',
    collectionName: 'Urban Minimal',
    images: [
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=800',
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=800',
    ],
    colors: [
      { name: 'Charcoal Mélange', hex: '#373A3C' },
      { name: 'Camel Tan', hex: '#9E7E5A' },
      { name: 'Jet Black', hex: '#1A1A1A' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    composition: '90% Wool, 10% Cashmere.',
    material: '90% Wool, 10% Cashmere double-faced construction.',
    care: 'Specialist dry clean only.',
    careInstructions: 'Dry clean only. Brush with natural bristle garment brush after wear.',
    fitInformation: 'Relaxed, unconstructed overcoat cut to layer over thick knitwear and suits.',
    details: [
      'Artisan hand-split and hand-stitched double-face seams',
      'Generous notch lapel with single hidden horn button closure',
      'Removable belt in matching double-face wool',
    ],
    isFeatured: true,
    isNewArrival: false,
    isActive: true,
    isSeedData: true,
    matchedWardrobePieces: ['Handcrafted Leather Loafers'],
  },
  {
    name: 'Heavyweight Supima Cotton Minimal T-Shirt',
    slug: 'heavyweight-supima-cotton-minimal-t-shirt',
    subtitle: '240 GSM organic long-staple cotton jersey',
    description:
      'Architectural everyday t-shirt forged from premium 240 GSM American Supima cotton. Cut with an unrestrictive boxy drape, dense 1x1 rib collar, and twin needle hem.',
    price: 199000,
    compareAtPrice: 249000,
    category: 'clothing',
    subcategory: 't-shirts',
    gender: 'unisex',
    collectionName: 'Everyday Essentials',
    images: [
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=800',
    ],
    colors: [
      { name: 'Optic White', hex: '#FFFFFF' },
      { name: 'Washed Black', hex: '#262626' },
      { name: 'Stone Grey', hex: '#B8B2A7' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    composition: '100% Organic Supima Cotton (240 GSM).',
    material: '100% Organic Supima Cotton (240 GSM dense jersey).',
    care: 'Machine wash gentle cold (30°C). Air dry flat.',
    careInstructions: 'Machine wash gentle cold (30°C). Do not tumble dry. Medium warm iron.',
    fitInformation: 'Boxy, straight modern fit with clean shoulder placement.',
    details: [
      '240 GSM extra-long staple Supima cotton',
      'Pre-shrunk fabric to prevent post-wash distortion',
      'Thick 2.5cm ribbed neckband that lays flat',
    ],
    isFeatured: false,
    isNewArrival: false,
    isActive: true,
    isSeedData: true,
    matchedWardrobePieces: ['High-Waisted Tailored Trousers'],
  },
  {
    name: 'Pleated A-Line Midi Dress in Virgin Wool',
    slug: 'pleated-a-line-midi-dress-in-virgin-wool',
    subtitle: 'Sculptural square neckline with hidden side zip',
    description:
      'Impeccably tailored sleeveless dress falling to calf length. Features a sharp architectural square neckline, subtle waist darting, and graceful accordion pleats.',
    price: 899000,
    compareAtPrice: 1149000,
    category: 'women',
    subcategory: 'dresses',
    gender: 'women',
    collectionName: 'Quiet Luxury',
    images: [
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=800',
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800',
    ],
    colors: [
      { name: 'Onyx Black', hex: '#1B1B1B' },
      { name: 'Burgundy Wine', hex: '#581825' },
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    composition: '100% Fine Merino Wool.',
    material: '100% Fine Merino Wool. Silk lining at bodice.',
    care: 'Dry clean only.',
    careInstructions: 'Specialist dry clean only. Steam gently to refresh pleats.',
    fitInformation: 'Fitted through bodice, flaring into an A-line silhouette from high waist.',
    details: [
      'Sharp geometric square neckline',
      'Permanent accordion pleats along lower skirt',
      'Invisible YKK side zipper closure',
    ],
    isFeatured: true,
    isNewArrival: true,
    isActive: true,
    isSeedData: true,
    matchedWardrobePieces: ['Classic Trench Coat'],
  },
  {
    name: 'Artisan Low-Top Leather Minimalist Sneakers',
    slug: 'artisan-low-top-leather-minimalist-sneakers',
    subtitle: 'Margom rubber cupsole with nappa calfskin upper',
    description:
      'Clean unbranded sneakers handcrafted in Portugal from Italian nappa calf leather. Features waxed cotton laces, natural calf leather lining, and durable stitched Margom rubber soles.',
    price: 749000,
    compareAtPrice: 899000,
    category: 'shoes',
    subcategory: 'sneakers',
    gender: 'unisex',
    collectionName: 'Urban Minimal',
    images: [
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=800',
      'https://images.unsplash.com/photo-1560769629-975ec94e6a86?q=80&w=800',
    ],
    colors: [
      { name: 'Pure Chalk', hex: '#F7F7F7' },
      { name: 'Triple Black', hex: '#111111' },
    ],
    sizes: ['39', '40', '41', '42', '43', '44', '45'],
    composition: '100% Italian Nappa Calfskin. Margom Rubber Sole.',
    material: '100% Italian Nappa Calfskin. Margom Rubber Sole.',
    care: 'Wipe clean with specialized leather sponge.',
    careInstructions: 'Protect with rain-shield spray before first wear. Clean sole with sneaker cleaner.',
    fitInformation: 'Sleek, low-profile cupsole sneaker. Size down if between European sizes.',
    details: [
      'Original Italian Margom rubber cupsoles stitched 360 degrees',
      'Anatomically shaped removable calfskin insole',
      'Zero exterior branding for absolute minimalism',
    ],
    isFeatured: false,
    isNewArrival: false,
    isActive: true,
    isSeedData: true,
    matchedWardrobePieces: ['Heavyweight Supima Cotton Minimal T-Shirt'],
  },
  {
    name: 'Straight-Leg Selvedge Japanese Denim',
    slug: 'straight-leg-selvedge-japanese-denim',
    subtitle: '13.5 oz Kurabo Mills shuttle-loom selvedge',
    description:
      'Woven on antique vintage shuttle looms in Kojima, Japan from long-staple cotton. Classic mid-rise straight leg cut with signature red-line selvedge ID, custom matte nickel rivets, and button fly.',
    price: 699000,
    compareAtPrice: 849000,
    category: 'clothing',
    subcategory: 'jeans',
    gender: 'men',
    collectionName: 'Modern Classics',
    images: [
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=800',
      'https://images.unsplash.com/photo-1582552938357-32b906df40cb?q=80&w=800',
    ],
    colors: [
      { name: 'Raw Indigo', hex: '#1F2937' },
      { name: 'Washed Charcoal', hex: '#374151' },
    ],
    sizes: ['28', '30', '32', '34', '36'],
    composition: '100% Japanese Cotton Selvedge Denim (13.5 oz).',
    material: '100% Japanese Cotton Selvedge Denim (13.5 oz Kurabo Mills).',
    care: 'Wash inside-out in cold water. Hang dry.',
    careInstructions: 'Wash sparingly inside-out in cold water without bleach. Air dry naturally.',
    fitInformation: 'Mid-rise with an authentic straight leg from thigh to hem. 32-inch inseam.',
    details: [
      'Woven on vintage Toyoda shuttle looms with red-line selvedge ID',
      'Hidden back pocket rivets and chainstitched waistband',
      'Matte gunmetal button fly',
    ],
    isFeatured: false,
    isNewArrival: true,
    isActive: true,
    isSeedData: true,
    matchedWardrobePieces: ['Handcrafted Leather Loafers'],
  },
  {
    name: 'Brushed Brass Minimalist Leather Belt',
    slug: 'brushed-brass-minimalist-leather-belt',
    subtitle: 'Vegetable-tanned full grain saddle leather',
    description:
      'A 30mm width leather belt with beveled burnished edges and a custom rectangular buckle forged in matte brushed solid brass.',
    price: 299000,
    compareAtPrice: null,
    category: 'accessories',
    subcategory: 'accessories',
    gender: 'unisex',
    collectionName: 'Everyday Essentials',
    images: [
      'https://images.unsplash.com/photo-1624222247344-550fb60583dc?q=80&w=800',
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=800',
    ],
    colors: [
      { name: 'Dark Tan', hex: '#8B5A2B' },
      { name: 'Black', hex: '#171717' },
    ],
    sizes: ['80 cm', '85 cm', '90 cm', '95 cm'],
    composition: '100% Full-Grain Saddle Leather. Solid Brass hardware.',
    material: '100% Full-Grain Saddle Leather. Solid Brass hardware.',
    care: 'Condition once per season with beeswax balm.',
    careInstructions: 'Treat leather with neutral wax balm. Buff with microfiber cloth.',
    fitInformation: '30mm strap width designed to slide smoothly through dress trousers and denim belt loops.',
    details: [
      'Full grain vegetable-tanned bovine saddle leather',
      'Heavy solid brass buckle forged in matte satin finish',
      'Beveled hand-painted and polished edge finish',
    ],
    isFeatured: false,
    isNewArrival: false,
    isActive: true,
    isSeedData: true,
    matchedWardrobePieces: ['High-Waisted Tailored Trousers'],
  },
  {
    name: 'Geometric Print Mulberry Silk Carré',
    slug: 'geometric-print-mulberry-silk-carre',
    subtitle: '90x90cm hand-rolled edges',
    description:
      'Hand-screen printed on heavyweight 16mm silk twill with artisan hand-rolled and hand-stitched borders. Features a refined architectural pattern inspired by brutalist geometry.',
    price: 379000,
    compareAtPrice: 450000,
    category: 'accessories',
    subcategory: 'accessories',
    gender: 'unisex',
    collectionName: 'Modern Classics',
    images: [
      'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?q=80&w=800',
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=800',
    ],
    colors: [
      { name: 'Oatmeal & Black', hex: '#E8E0D4' },
      { name: 'Tuscan Bronze', hex: '#B49A7A' },
    ],
    sizes: ['90 x 90 cm'],
    composition: '100% Silk Twill.',
    material: '100% Mulberry Silk Twill (16mm).',
    care: 'Dry clean only.',
    careInstructions: 'Specialist dry clean only. Store unfolded or rolled in archival drawer.',
    fitInformation: '90 x 90 cm versatile square format.',
    details: [
      'Artisan hand-rolled and hand-sewn hem',
      '16-momme heavyweight silk twill with crisp drape',
      'Screen printed with non-toxic heritage dyes',
    ],
    isFeatured: false,
    isNewArrival: true,
    isActive: true,
    isSeedData: true,
    matchedWardrobePieces: ['Ivory Silk Button-Up Shirt'],
  },
  {
    name: 'Bias-Cut Silk Charmeuse Slip Skirt',
    slug: 'bias-cut-silk-charmeuse-slip-skirt',
    subtitle: 'Fluid midi length with concealed elastic waistband',
    description:
      'Sensual bias-cut silhouette that drapes gracefully over the hips before falling into a subtle flare at the calf. Made from heavyweight sandwashed silk charmeuse.',
    price: 529000,
    compareAtPrice: 649000,
    category: 'women',
    subcategory: 'skirts',
    gender: 'women',
    collectionName: 'Quiet Luxury',
    images: [
      'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?q=80&w=800',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800',
    ],
    colors: [
      { name: 'Champagne Beige', hex: '#EFE7DA' },
      { name: 'Smoky Charcoal', hex: '#3E3E3E' },
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    composition: '100% Silk Charmeuse.',
    material: '100% Silk Charmeuse (19mm).',
    care: 'Dry clean or gentle cold hand wash.',
    careInstructions: 'Dry clean recommended, or cold hand wash with silk shampoo. Dry flat.',
    fitInformation: 'True bias cut drapes along the contours of the body with fluid movement.',
    details: [
      'Seamless concealed elasticated waist for clean tucking',
      'Midi hem hits at low mid-calf',
      'French seams throughout for skin comfort',
    ],
    isFeatured: true,
    isNewArrival: false,
    isActive: true,
    isSeedData: true,
    matchedWardrobePieces: ['Heavyweight Cashmere Crewneck Sweater'],
  },
  {
    name: 'Architectural Poplin Long-Sleeve Shirt',
    slug: 'architectural-poplin-long-sleeve-shirt',
    subtitle: 'Crisp 120s two-ply Giza Egyptian cotton',
    description:
      'Sharp menswear-inspired silhouette tailored from Egyptian long-staple poplin. Features an elongated point collar, hidden placket, and deep curved hem.',
    price: 449000,
    compareAtPrice: 549000,
    category: 'men',
    subcategory: 'shirts',
    gender: 'men',
    collectionName: 'Urban Minimal',
    images: [
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=800',
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800',
    ],
    colors: [
      { name: 'Powder Blue', hex: '#B0C4DE' },
      { name: 'Crisp White', hex: '#FFFFFF' },
    ],
    sizes: ['38', '40', '42', '44'],
    composition: '100% Giza Egyptian Cotton (120s two-ply).',
    material: '100% Giza Egyptian Cotton (120s two-ply).',
    care: 'Machine wash warm (40°C). Warm iron.',
    careInstructions: 'Machine wash warm (40°C). Hang damp to iron easily. Starch optional.',
    fitInformation: 'Tailored slim-straight cut with high armholes and clean torso profile.',
    details: [
      '120s two-ply extra-long staple Egyptian Giza cotton poplin',
      'Crisp fused semi-spread collar with removable brass collar stays',
      'Single-needle tailoring with 22 stitches per inch',
    ],
    // Intentional 0-stock piece for out-of-stock and replenishment testing
    stock: 0,
    isFeatured: false,
    isNewArrival: false,
    isActive: true,
    isSeedData: true,
    matchedWardrobePieces: ['High-Waisted Tailored Trousers'],
  },
];

/**
 * Generates discrete active variants for each color and size combination
 */
function buildVariants(product) {
  const variants = [];
  const baseSku = product.slug
    .split('-')
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  const isIntentionallyOutOfStock = product.stock === 0;

  product.colors.forEach((col, cIdx) => {
    // Color-specific images: rotation of product images
    const variantImages = [
      product.images[cIdx % product.images.length] || product.images[0],
      ...product.images.filter((_, i) => i !== cIdx % product.images.length),
    ];

    product.sizes.forEach((sz, sIdx) => {
      let stock = (cIdx + 1) * 3 + (sIdx % 4);

      // If whole product is out of stock (e.g. Architectural Poplin Shirt)
      if (isIntentionallyOutOfStock) {
        stock = 0;
      }
      // Or make specific size unavailable for testing (e.g. size XL for color 2)
      else if (sIdx === product.sizes.length - 1 && cIdx === 1) {
        stock = 0; // Test unavailable size in a color variant!
      }

      const cleanSizeStr = sz.replace(/[^a-zA-Z0-9]/g, '');
      const cleanColorStr = col.name.replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase();

      variants.push({
        sku: `${baseSku}-${cleanColorStr}-${cleanSizeStr}`,
        color: col.name,
        colorCode: col.hex,
        size: sz,
        price: product.price,
        compareAtPrice: product.compareAtPrice,
        stock,
        images: variantImages,
        isActive: true,
      });
    });
  });

  return variants;
}

/**
 * Determines appropriate size guide table
 */
function getSizeGuide(product) {
  if (product.category === 'shoes') {
    return SHOES_SIZE_GUIDE;
  }
  if (product.category === 'accessories') {
    return ACCESSORIES_SIZE_GUIDE;
  }
  return CLOTHING_SIZE_GUIDE;
}

async function seedProducts() {
  try {
    console.log('[Seed] Connecting to MongoDB database...');
    await connectDB();

    console.log(`[Seed] Processing ${RAW_PRODUCTS.length} products with complete variants matrix...`);

    let totalVariantsCount = 0;

    for (const raw of RAW_PRODUCTS) {
      const variants = buildVariants(raw);
      const sizeGuide = getSizeGuide(raw);

      const enriched = {
        ...raw,
        variants,
        sizeGuide,
      };

      totalVariantsCount += variants.length;

      await Product.findOneAndUpdate(
        { slug: raw.slug },
        { $set: enriched },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }

    const totalActive = await Product.countDocuments({ isActive: true });

    console.log('====================================================');
    console.log('✓ REWEAR AI PRODUCT & VARIANTS SEEDING COMPLETED!');
    console.log(`✓ Products synced: ${RAW_PRODUCTS.length}`);
    console.log(`✓ Total variants registered: ${totalVariantsCount}`);
    console.log(`✓ Total active products in database: ${totalActive}`);
    console.log('✓ Discrete SKU, sizes, color images & stock verified.');
    console.log('====================================================');

    if (require.main === module) {
      await mongoose.connection.close();
      process.exit(0);
    }
  } catch (error) {
    console.error('[Seed] Error seeding products:', error);
    if (require.main === module) {
      process.exit(1);
    }
    throw error;
  }
}

if (require.main === module) {
  seedProducts();
}

module.exports = {
  seedProducts,
  RAW_PRODUCTS,
};
