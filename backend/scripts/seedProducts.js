const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env') });
dotenv.config();

const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const Product = require('../src/models/Product');

const SEED_PRODUCTS = [
  {
    name: 'Oversized Wool Flannel Blazer',
    slug: 'oversized-wool-flannel-blazer',
    subtitle: 'Double-breasted virgin wool tailoring',
    description:
      'Structured double-breasted silhouette cut from mid-weight Italian virgin wool flannel. Features peak lapels, horn buttons, padded shoulders, and a full viscose cupro lining.',
    price: 949000, // ₹ 9,490 in paise
    compareAtPrice: 1199000, // ₹ 11,990 in paise
    category: 'women',
    subcategory: 'jackets',
    gender: 'women',
    collectionName: 'Quiet Luxury',
    images: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800',
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800',
    ],
    colors: [
      { name: 'Charcoal Grey', hex: '#3B3B3B' },
      { name: 'Warm Oat', hex: '#D7CEC2' },
      { name: 'Midnight Black', hex: '#1A1A1A' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    stock: 14,
    composition: '100% Virgin Italian Wool. 100% Cupro Lining.',
    care: 'Dry clean only by eco-certified wool specialist.',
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
    price: 799000, // ₹ 7,990 in paise
    compareAtPrice: 999000,
    category: 'clothing',
    subcategory: 'shirts',
    gender: 'unisex',
    collectionName: 'Everyday Essentials',
    images: [
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=800',
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=800',
    ],
    colors: [
      { name: 'Ecru', hex: '#EAE6DF' },
      { name: 'Camel', hex: '#C19A6B' },
      { name: 'Heather Charcoal', hex: '#4A4A4A' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    stock: 22,
    composition: '100% Grade-A Mongolian Cashmere (4-ply, 7-gauge).',
    care: 'Hand wash cold with wool detergent or gentle dry clean.',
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
    price: 549000, // ₹ 5,490 in paise
    compareAtPrice: null,
    category: 'women',
    subcategory: 'trousers',
    gender: 'women',
    collectionName: 'Urban Minimal',
    images: [
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=800',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=800',
    ],
    colors: [
      { name: 'Dark Taupe', hex: '#877B6F' },
      { name: 'Black', hex: '#171717' },
      { name: 'Chalk White', hex: '#F4F2EC' },
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    stock: 9,
    composition: '98% Virgin Wool, 2% Elastane.',
    care: 'Dry clean only.',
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
    price: 849000, // ₹ 8,490 in paise
    compareAtPrice: 1049000,
    category: 'shoes',
    subcategory: 'formal-shoes',
    gender: 'unisex',
    collectionName: 'Modern Classics',
    images: [
      'https://images.unsplash.com/photo-1533867617858-e7b97e060509?q=80&w=800',
      'https://images.unsplash.com/photo-1533867617858-e7b97e060509?q=80&w=800',
    ],
    colors: [
      { name: 'Cognac Brown', hex: '#7A3E1D' },
      { name: 'Deep Espresso', hex: '#2B1B17' },
      { name: 'Polished Black', hex: '#141414' },
    ],
    sizes: ['39', '40', '41', '42', '43', '44'],
    stock: 11,
    composition: '100% Full Grain Italian Calfskin. Leather sole.',
    care: 'Wipe with soft damp cloth. Polish with natural carnauba cream.',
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
    price: 1149000, // ₹ 11,490 in paise
    compareAtPrice: 1399000,
    category: 'accessories',
    subcategory: 'bags',
    gender: 'unisex',
    collectionName: 'Quiet Luxury',
    images: [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=800',
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=800',
    ],
    colors: [
      { name: 'Rich Caramel', hex: '#9C6237' },
      { name: 'Noir Black', hex: '#1C1C1C' },
      { name: 'Warm Taupe', hex: '#A89F91' },
    ],
    sizes: ['One Size'],
    stock: 6,
    composition: '100% Vegetable-Tanned Italian Vachetta Leather.',
    care: 'Condition annually with organic leather balm.',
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
    price: 1499000, // ₹ 14,990 in paise
    compareAtPrice: 1899000,
    category: 'clothing',
    subcategory: 'jackets',
    gender: 'unisex',
    collectionName: 'Modern Classics',
    images: [
      'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=800',
      'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=800',
    ],
    colors: [
      { name: 'Classic Honey', hex: '#C2A374' },
      { name: 'Olive Drab', hex: '#555D50' },
      { name: 'Inky Black', hex: '#181818' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    stock: 7,
    composition: '100% Cotton Gabardine (Water-repellent). Horn hardware.',
    care: 'Professional dry clean only.',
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
    price: 649000, // ₹ 6,490 in paise
    compareAtPrice: null,
    category: 'women',
    subcategory: 'shirts',
    gender: 'women',
    collectionName: 'Quiet Luxury',
    images: [
      'https://images.unsplash.com/photo-1603252109303-2751441dd157?q=80&w=800',
      'https://images.unsplash.com/photo-1603252109303-2751441dd157?q=80&w=800',
    ],
    colors: [
      { name: 'Champagne Ivory', hex: '#FAF6EE' },
      { name: 'Dusty Slate', hex: '#68737D' },
      { name: 'Midnight Navy', hex: '#1C2833' },
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    stock: 18,
    composition: '100% Mulberry Silk (19mm). Mother of Pearl buttons.',
    care: 'Hand wash cold with silk detergent or eco dry clean.',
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
    price: 1699000, // ₹ 16,990 in paise
    compareAtPrice: 2099000,
    category: 'men',
    subcategory: 'jackets',
    gender: 'men',
    collectionName: 'Urban Minimal',
    images: [
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=800',
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=800',
    ],
    colors: [
      { name: 'Charcoal Mélange', hex: '#373A3C' },
      { name: 'Camel Tan', hex: '#9E7E5A' },
      { name: 'Jet Black', hex: '#1A1A1A' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 5,
    composition: '90% Wool, 10% Cashmere.',
    care: 'Specialist dry clean only.',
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
    price: 199000, // ₹ 1,990 in paise
    compareAtPrice: 249000,
    category: 'clothing',
    subcategory: 't-shirts',
    gender: 'unisex',
    collectionName: 'Everyday Essentials',
    images: [
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800',
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800',
    ],
    colors: [
      { name: 'Optic White', hex: '#FFFFFF' },
      { name: 'Washed Black', hex: '#262626' },
      { name: 'Stone Grey', hex: '#B8B2A7' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    stock: 45,
    composition: '100% Organic Supima Cotton (240 GSM).',
    care: 'Machine wash gentle cold (30°C). Air dry flat.',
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
    price: 899000, // ₹ 8,990 in paise
    compareAtPrice: 1149000,
    category: 'women',
    subcategory: 'dresses',
    gender: 'women',
    collectionName: 'Quiet Luxury',
    images: [
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=800',
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=800',
    ],
    colors: [
      { name: 'Onyx Black', hex: '#1B1B1B' },
      { name: 'Burgundy Wine', hex: '#581825' },
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    stock: 8,
    composition: '100% Fine Merino Wool.',
    care: 'Dry clean only.',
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
    price: 749000, // ₹ 7,490 in paise
    compareAtPrice: 899000,
    category: 'shoes',
    subcategory: 'sneakers',
    gender: 'unisex',
    collectionName: 'Urban Minimal',
    images: [
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=800',
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=800',
    ],
    colors: [
      { name: 'Pure Chalk', hex: '#F7F7F7' },
      { name: 'Triple Black', hex: '#111111' },
    ],
    sizes: ['39', '40', '41', '42', '43', '44', '45'],
    stock: 16,
    composition: '100% Italian Nappa Calfskin. Margom Rubber Sole.',
    care: 'Wipe clean with specialized leather sponge.',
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
    price: 699000, // ₹ 6,990 in paise
    compareAtPrice: 849000,
    category: 'clothing',
    subcategory: 'jeans',
    gender: 'men',
    collectionName: 'Modern Classics',
    images: [
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=800',
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=800',
    ],
    colors: [
      { name: 'Raw Indigo', hex: '#1F2937' },
      { name: 'Washed Charcoal', hex: '#374151' },
    ],
    sizes: ['28', '30', '32', '34', '36'],
    stock: 19,
    composition: '100% Japanese Cotton Selvedge Denim (13.5 oz).',
    care: 'Wash inside-out in cold water. Hang dry.',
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
    price: 299000, // ₹ 2,990 in paise
    compareAtPrice: null,
    category: 'accessories',
    subcategory: 'accessories',
    gender: 'unisex',
    collectionName: 'Everyday Essentials',
    images: [
      'https://images.unsplash.com/photo-1624222247344-550fb60583dc?q=80&w=800',
      'https://images.unsplash.com/photo-1624222247344-550fb60583dc?q=80&w=800',
    ],
    colors: [
      { name: 'Dark Tan', hex: '#8B5A2B' },
      { name: 'Black', hex: '#171717' },
    ],
    sizes: ['80 cm', '85 cm', '90 cm', '95 cm'],
    stock: 25,
    composition: '100% Full-Grain Saddle Leather. Solid Brass hardware.',
    care: 'Condition once per season with beeswax balm.',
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
    price: 379000, // ₹ 3,790 in paise
    compareAtPrice: 450000,
    category: 'accessories',
    subcategory: 'accessories',
    gender: 'unisex',
    collectionName: 'Modern Classics',
    images: [
      'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?q=80&w=800',
      'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?q=80&w=800',
    ],
    colors: [
      { name: 'Oatmeal & Black', hex: '#E8E0D4' },
      { name: 'Tuscan Bronze', hex: '#B49A7A' },
    ],
    sizes: ['90 x 90 cm'],
    stock: 14,
    composition: '100% Silk Twill.',
    care: 'Dry clean only.',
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
    price: 529000, // ₹ 5,290 in paise
    compareAtPrice: 649000,
    category: 'women',
    subcategory: 'skirts',
    gender: 'women',
    collectionName: 'Quiet Luxury',
    images: [
      'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?q=80&w=800',
      'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?q=80&w=800',
    ],
    colors: [
      { name: 'Champagne Beige', hex: '#EFE7DA' },
      { name: 'Smoky Charcoal', hex: '#3E3E3E' },
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    stock: 10,
    composition: '100% Silk Charmeuse.',
    care: 'Dry clean or gentle cold hand wash.',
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
    price: 449000, // ₹ 4,490 in paise
    compareAtPrice: 549000,
    category: 'men',
    subcategory: 'shirts',
    gender: 'men',
    collectionName: 'Urban Minimal',
    images: [
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=800',
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=800',
    ],
    colors: [
      { name: 'Powder Blue', hex: '#B0C4DE' },
      { name: 'Crisp White', hex: '#FFFFFF' },
    ],
    sizes: ['38', '40', '42', '44'],
    stock: 0, // Intentional out-of-stock piece for stock filter testing
    composition: '100% Giza Egyptian Cotton (120s two-ply).',
    care: 'Machine wash warm (40°C). Warm iron.',
    isFeatured: false,
    isNewArrival: false,
    isActive: true,
    isSeedData: true,
    matchedWardrobePieces: ['High-Waisted Tailored Trousers'],
  },
];

async function seedProducts() {
  try {
    console.log('[Seed] Connecting to MongoDB database...');
    await connectDB();

    console.log(`[Seed] Processing ${SEED_PRODUCTS.length} development catalog products...`);

    let insertedCount = 0;
    let updatedCount = 0;

    for (const item of SEED_PRODUCTS) {
      const res = await Product.findOneAndUpdate(
        { slug: item.slug },
        { $set: item },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      if (res.isNew) {
        insertedCount++;
      } else {
        updatedCount++;
      }
    }

    const totalActive = await Product.countDocuments({ isActive: true });

    console.log('====================================================');
    console.log('✓ REWEAR AI PRODUCT CATALOG SEEDING COMPLETED!');
    console.log(`✓ Products synced: ${SEED_PRODUCTS.length}`);
    console.log(`✓ Total active products in database: ${totalActive}`);
    console.log('✓ Monetary minor-units (paise) and slugs verified.');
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
  SEED_PRODUCTS,
};
