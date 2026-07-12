export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  badge?: string;
  description: string;
  profiles: string[]; // This will represent "Available Sizes"
  finishes: { name: string; extraPrice: number }[]; // This will represent "Frame & Banner Customizations"
  category: 'classic' | 'premium' | 'maxi';
  rating: number;
  reviewsCount: number;
}

export interface CartItem {
  id: string; // unique item id based on product + selection
  productId: string;
  name: string;
  image: string;
  price: number;
  profile: string; // Selected size
  finish: string; // Selected customization
  quantity: number;
}

export interface CustomQuote {
  name: string;
  email: string;
  phone: string;
  width: number; // in cm
  depth: number; // in cm
  height: number; // in cm
  frameType: string;
  canvasColor: string;
  isHeavyDuty: boolean;
  notes: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerAddress: string;
  customerPostal: string;
  customerCity: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: 'creditcard' | 'paypal' | 'stripe' | 'manual';
  paymentProofUrl: string | null;
  paymentStatus: 'pending' | 'proof_submitted' | 'approved' | 'rejected';
  orderStatus: 'pending' | 'production' | 'shipped' | 'delivered';
  date: string;
  notes?: string;
  notificationLogs: string[];
}

export interface DeveloperConfig {
  bankName: string;
  accountHolder: string;
  accountNo: string;
  qrCodeUrl: string;
}

export interface SupportMessage {
  id: string;
  sender: 'customer' | 'developer';
  text: string;
  imageUrl?: string;
  timestamp: string;
}

export interface SupportProfile {
  email: string;
  name: string;
  createdAt: string;
  messages: SupportMessage[];
  phone?: string;
  company?: string;
  address?: string;
  city?: string;
  postcode?: string;
  country?: string;
}


