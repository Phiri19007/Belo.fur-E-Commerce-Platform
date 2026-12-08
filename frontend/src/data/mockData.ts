export interface Category {
  id: number;
  title: string;
  image: string;
  colSpan?: string;
}

export interface Product {
  id: number;
  name: string;
  category: string; // Added category to map with mock categories
  price: number;
  originalPrice: number | null;
  onSale: boolean;
  image: string;
}

export const CATEGORIES: Category[] = [
  {
    id: 1,
    title: 'Seating',
    image: 'https://images.unsplash.com/photo-1567016432779-094069958ea5?auto=format&fit=crop&q=80&w=600',
  },
  {
    id: 2,
    title: 'Tables',
    image: 'https://images.unsplash.com/photo-1519947486511-46149fa0a254?auto=format&fit=crop&q=80&w=600',
  },
  {
    id: 3,
    title: 'Dining',
    image: 'https://images.unsplash.com/photo-1532323544230-7191fd51bc1b?auto=format&fit=crop&q=80&w=600',
  },
  {
    id: 4,
    title: 'Lighting',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&q=80&w=600',
  },
  {
    id: 5,
    title: 'Storage',
    image: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&q=80&w=600',
    colSpan: 'sm:col-span-2 lg:col-span-1',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Rune 38' Boucle Accent Chair",
    category: 'Seating',
    price: 449.95,
    originalPrice: null,
    onSale: false,
    image: 'https://images.unsplash.com/photo-1567016432779-094069958ea5?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 2,
    name: 'Aurelia Living Chair',
    category: 'Seating',
    price: 699.95,
    originalPrice: 799.95,
    onSale: true,
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 3,
    name: 'Lilania Armrest Fur',
    category: 'Seating',
    price: 459.95,
    originalPrice: null,
    onSale: false,
    image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 4,
    name: 'Petit 3 Chair',
    category: 'Dining',
    price: 389.95,
    originalPrice: null,
    onSale: false,
    image: 'https://images.unsplash.com/photo-1532323544230-7191fd51bc1b?auto=format&fit=crop&q=80&w=400',
  },
];