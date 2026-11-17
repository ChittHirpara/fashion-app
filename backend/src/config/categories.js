/**
 * ReWear AI - Authoritative E-Commerce Categories Configuration
 */

const CATEGORIES_CONFIG = [
  {
    id: 'all',
    name: 'All',
    slug: 'all',
    description: 'The complete ReWear AI editorial fashion archive',
    subcategories: [],
  },
  {
    id: 'new-arrivals',
    name: 'New Arrivals',
    slug: 'new-arrivals',
    description: 'Weekly drops and latest seasonal additions',
    subcategories: [],
  },
  {
    id: 'women',
    name: 'Women',
    slug: 'women',
    description: 'Sculptural tailoring, pure silks, and refined silhouettes',
    subcategories: [
      { id: 'dresses', name: 'Dresses', slug: 'dresses' },
      { id: 'skirts', name: 'Skirts', slug: 'skirts' },
      { id: 'jackets', name: 'Jackets & Blazers', slug: 'jackets' },
      { id: 'shirts', name: 'Shirts & Blouses', slug: 'shirts' },
      { id: 'trousers', name: 'Trousers', slug: 'trousers' },
      { id: 'jeans', name: 'Denim', slug: 'jeans' },
      { id: 't-shirts', name: 'T-Shirts & Tops', slug: 't-shirts' },
    ],
  },
  {
    id: 'men',
    name: 'Men',
    slug: 'men',
    description: 'Structured overcoats, relaxed knits, and precision trousers',
    subcategories: [
      { id: 'jackets', name: 'Jackets & Coats', slug: 'jackets' },
      { id: 'shirts', name: 'Shirts', slug: 'shirts' },
      { id: 'trousers', name: 'Trousers', slug: 'trousers' },
      { id: 'jeans', name: 'Jeans & Denim', slug: 'jeans' },
      { id: 't-shirts', name: 'T-Shirts', slug: 't-shirts' },
    ],
  },
  {
    id: 'clothing',
    name: 'Clothing',
    slug: 'clothing',
    description: 'Wardrobe foundation pieces across outerwear, tailoring, and knitwear',
    subcategories: [
      { id: 'jackets', name: 'Jackets & Blazers', slug: 'jackets' },
      { id: 'shirts', name: 'Shirts', slug: 'shirts' },
      { id: 't-shirts', name: 'T-Shirts', slug: 't-shirts' },
      { id: 'trousers', name: 'Trousers', slug: 'trousers' },
      { id: 'jeans', name: 'Jeans', slug: 'jeans' },
      { id: 'dresses', name: 'Dresses', slug: 'dresses' },
      { id: 'skirts', name: 'Skirts', slug: 'skirts' },
    ],
  },
  {
    id: 'shoes',
    name: 'Shoes',
    slug: 'shoes',
    description: 'Artisan footwear forged in calfskin, suede, and supple leather',
    subcategories: [
      { id: 'sneakers', name: 'Sneakers', slug: 'sneakers' },
      { id: 'formal-shoes', name: 'Formal Shoes & Loafers', slug: 'formal-shoes' },
    ],
  },
  {
    id: 'accessories',
    name: 'Accessories',
    slug: 'accessories',
    description: 'Structured leather goods, brass hardware, and mulberry silk carrés',
    subcategories: [
      { id: 'bags', name: 'Bags & Totes', slug: 'bags' },
      { id: 'accessories', name: 'Belts & Scarves', slug: 'accessories' },
    ],
  },
];

const ALL_SUBCATEGORIES = [
  't-shirts',
  'shirts',
  'trousers',
  'jeans',
  'jackets',
  'dresses',
  'skirts',
  'sneakers',
  'formal-shoes',
  'bags',
  'accessories',
];

module.exports = {
  CATEGORIES_CONFIG,
  ALL_SUBCATEGORIES,
};
