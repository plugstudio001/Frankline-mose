export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'Men' | 'Women' | 'Accessories';
  sizes: string[];
  colors: string[];
  imageUrl: string;
  ratingCount: number;
  flashSale?: {
    discountPercentage: number;
    expiresAt: string; // ISO string
  };
  relatedProductIds?: string[];
}

export interface UserProfile {
  uid: string;
  email: string;
  role: 'admin' | 'customer';
}

export interface CartItem extends Product {
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
}

export interface Rating {
  userId: string;
  productId: string;
}

export interface Comment {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
}

export interface Sale {
  id: string;
  userId: string;
  userEmail: string;
  items: CartItem[];
  totalAmount: number;
  createdAt: string;
  status: 'pending' | 'completed' | 'refunded';
}
