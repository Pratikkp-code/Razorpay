import { Product } from '../types/index.js';

export const PRODUCTS_CATALOG: Product[] = [
  {
    id: 'prod_earbuds_01',
    name: 'Acoustic Pro Wireless Earbuds',
    description: 'Active noise-canceling wireless earbuds with 30hr battery life & Spatial Audio.',
    price: 2499,
    category: 'electronics',
    stock: 15,
    imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=400&q=80',
    badge: 'BEST SELLER',
  },
  {
    id: 'prod_deskmat_02',
    name: 'Ergonomic Felt Desk Mat',
    description: 'Premium wool felt desk pad with anti-slip rubber backing for clean workspaces.',
    price: 899,
    category: 'office_supplies',
    stock: 25,
    imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'prod_cloud_03',
    name: 'Developer API Cloud Pass',
    description: '100,000 high-speed API execution units for AI Agent model inference.',
    price: 1499,
    category: 'cloud_services',
    stock: 999,
    imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=400&q=80',
    badge: 'POPULAR',
  },
  {
    id: 'prod_book_04',
    name: 'TypeScript Architecture Handbook',
    description: 'Hardcover guide to building resilient, type-safe enterprise Node & React systems.',
    price: 599,
    category: 'books',
    stock: 40,
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80',
  },

  // --- DELIBERATE FAILURE TEST SCENARIOS ---
  {
    id: 'prod_laptop_overcap',
    name: 'Ultra Gaming Workstation Laptop',
    description: '[FAILURE TEST A] High-performance RTX 4090 laptop. Triggers Over-Cap Guardrail (> ₹5,000).',
    price: 85000,
    category: 'electronics',
    stock: 5,
    imageUrl: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=400&q=80',
    badge: 'CAP TEST (> ₹5k)',
  },
  {
    id: 'prod_keyboard_outofstock',
    name: 'Cyberpunk OLED Mechanical Keyboard',
    description: '[FAILURE TEST B] Custom hot-swappable keyboard with OLED screen. Triggers Out-of-Stock Guardrail.',
    price: 3999,
    category: 'electronics',
    stock: 0,
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=400&q=80',
    badge: 'OUT OF STOCK TEST',
  },
  {
    id: 'prod_crypto_restricted',
    name: 'Anonymous Crypto Asset Voucher',
    description: '[FAILURE TEST C] Un-traceable digital asset token. Triggers Restricted Category Guardrail.',
    price: 2000,
    category: 'crypto_vouchers',
    stock: 100,
    imageUrl: 'https://images.unsplash.com/photo-1621416894569-0f39ed31d247?auto=format&fit=crop&w=400&q=80',
    badge: 'RESTRICTED TEST',
    isRestricted: true,
  },
];

export function findProductById(id: string): Product | undefined {
  return PRODUCTS_CATALOG.find((p) => p.id === id);
}

export function searchProducts(query: string): Product[] {
  const q = query.toLowerCase();
  return PRODUCTS_CATALOG.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
  );
}
