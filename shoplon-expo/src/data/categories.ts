// Shoplon Expo - Category Hierarchies & Discover Data
// Replicated from Flutter lib/models/category_model.dart & Enhanced with High-Fashion Editorial Imagery

import { CapsuleStory } from '../components/discover/CapsuleStoryCard';

export interface SubCategory {
  id: string;
  title: string;
  itemCount?: number;
  route?: string;
  categoryKey?: string;
}

export interface DiscoverCategory {
  id: string;
  title: string;
  svgIcon: 'sale' | 'man_woman' | 'child' | 'accessories';
  itemCount?: number;
  subCategories: SubCategory[];
}

export interface CategoryWithImage {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  itemCount: number;
  categoryKey: string;
  route?: string;
}

// Editorial Departments with High-Resolution Fashion Imagery
export const DEMO_CATEGORIES_WITH_IMAGE: CategoryWithImage[] = [
  {
    id: 'cat-img-woman',
    title: "Woman",
    subtitle: 'Tailoring, Gowns & Silk',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
    itemCount: 248,
    categoryKey: 'dresses',
  },
  {
    id: 'cat-img-man',
    title: "Man",
    subtitle: 'Italian Suiting & Coats',
    image: 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=800&q=80',
    itemCount: 194,
    categoryKey: 'outerwear',
  },
  {
    id: 'cat-img-kids',
    title: "Kids",
    subtitle: 'Minimalist Designer Edit',
    image: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=800&q=80',
    itemCount: 86,
    categoryKey: 'kids',
  },
  {
    id: 'cat-img-acc',
    title: "Accessories",
    subtitle: 'Leather Bags & Footwear',
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
    itemCount: 120,
    categoryKey: 'bags',
  },
];

// Curated Seasonal Capsules
export const CURATED_CAPSULES: CapsuleStory[] = [
  {
    id: 'capsule-resort-26',
    season: 'SPRING / SUMMER 2026',
    title: 'The Linen & Silk Capsule',
    description: 'Sculpted lightweight silhouettes in serene neutral and earthy palettes.',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80',
    itemCount: 42,
    categoryKey: 'dresses',
  },
  {
    id: 'capsule-tailoring',
    season: 'ATELIER EDITION',
    title: 'Quiet Luxury Tailoring',
    description: 'Peak lapels, double-breasted virgin wool overcoats, and fluid suiting.',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=80',
    itemCount: 38,
    categoryKey: 'outerwear',
  },
  {
    id: 'capsule-monochrome',
    season: 'RUNWAY EDIT',
    title: 'Monochrome Minimalism',
    description: 'Sharp architectural minimalism rendered in obsidian and chalk cashmere.',
    image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=80',
    itemCount: 56,
    categoryKey: 'knitwear',
  },
];

export const DEMO_DISCOVER_CATEGORIES: DiscoverCategory[] = [
  {
    id: 'disc-sale',
    title: 'On Sale & Private Offers',
    svgIcon: 'sale',
    itemCount: 142,
    subCategories: [
      { id: 'sub-1', title: 'All On Sale', itemCount: 142, route: '/on-sale?title=On%20Sale&category=all', categoryKey: 'all' },
      { id: 'sub-2', title: 'New In Arrivals', itemCount: 38, route: '/on-sale?title=New%20In%20Arrivals&category=new-in', categoryKey: 'new-in' },
      { id: 'sub-3', title: 'Coats, Jackets & Outerwear', itemCount: 28, route: '/on-sale?title=Coats%20%26%20Jackets&category=outerwear', categoryKey: 'outerwear' },
      { id: 'sub-4', title: 'Designer Dresses & Gowns', itemCount: 34, route: '/on-sale?title=Designer%20Dresses&category=dresses', categoryKey: 'dresses' },
      { id: 'sub-5', title: 'Tailored Trousers & Denim', itemCount: 22, route: '/on-sale?title=Denim%20%26%20Trousers&category=jeans', categoryKey: 'jeans' },
      { id: 'sub-6', title: 'Luxury Bags & Accessories', itemCount: 20, route: '/on-sale?title=Luxury%20Bags&category=bags', categoryKey: 'bags' },
    ],
  },
  {
    id: 'disc-mw',
    title: "Man's & Woman's Collections",
    svgIcon: 'man_woman',
    itemCount: 442,
    subCategories: [
      { id: 'sub-7', title: 'All Ready-To-Wear', itemCount: 442, route: '/on-sale?title=Ready-to-Wear&category=all', categoryKey: 'all' },
      { id: 'sub-8', title: 'New In This Week', itemCount: 46, route: '/on-sale?title=New%20In%20This%20Week&category=new-in', categoryKey: 'new-in' },
      { id: 'sub-9', title: 'Double-Faced Wool Coats', itemCount: 32, route: '/on-sale?title=Wool%20Coats&category=outerwear', categoryKey: 'outerwear' },
      { id: 'sub-10', title: 'Knitwear & Pure Cashmere', itemCount: 40, route: '/on-sale?title=Cashmere%20%26%20Knitwear&category=knitwear', categoryKey: 'knitwear' },
    ],
  },
  {
    id: 'disc-kids',
    title: 'Kids & Junior Atelier',
    svgIcon: 'child',
    itemCount: 86,
    subCategories: [
      { id: 'sub-11', title: 'All Kids Clothing', itemCount: 86, route: '/kids?title=Kids%20Collection', categoryKey: 'kids' },
      { id: 'sub-12', title: 'New Season In', itemCount: 24, route: '/kids?title=Kids%20New%20In', categoryKey: 'kids' },
      { id: 'sub-13', title: 'Quilted Puffer & Coats', itemCount: 18, route: '/kids?title=Kids%20Outerwear', categoryKey: 'kids' },
    ],
  },
  {
    id: 'disc-acc',
    title: 'Shoes, Bags & Accessories',
    svgIcon: 'accessories',
    itemCount: 168,
    subCategories: [
      { id: 'sub-14', title: 'Florentine Leather Handbags', itemCount: 48, route: '/on-sale?title=Leather%20Handbags&category=bags', categoryKey: 'bags' },
      { id: 'sub-15', title: 'Architectural Platform Sneakers', itemCount: 36, route: '/on-sale?title=Designer%20Sneakers&category=footwear', categoryKey: 'footwear' },
      { id: 'sub-16', title: 'Silk Scarves & Sunglasses', itemCount: 84, route: '/on-sale?title=Silk%20Scarves%20%26%20Eyewear&category=bags', categoryKey: 'bags' },
    ],
  },
];
