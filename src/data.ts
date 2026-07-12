import { Product } from './types';

export const PRODUCTS: Product[] = [
  {
    id: 'classic-pro',
    name: 'Classic Pro Market Stall',
    price: 299,
    originalPrice: 349,
    image: 'https://images.unsplash.com/photo-1543007630-9710e4a00a20?auto=format&fit=crop&q=80&w=800',
    badge: 'Bestseller',
    description: 'Our standard foldable stall, perfect for night markets, morning markets, and promotional booths. Extremely easy to set up in under 2 minutes, highly portable, and built with solid, rust-resistant reinforced steel frames.',
    profiles: ['3ft x 2ft (Compact)', '4ft x 2ft (Standard)', '5ft x 2ft (Wide)'],
    finishes: [
      { name: 'Standard Canvas Top', extraPrice: 0 },
      { name: 'Double-Coated Water-Shield Top', extraPrice: 15 },
      { name: 'Full Custom Logo Branding Wrap', extraPrice: 50 },
      { name: 'Extended Canopy & Banner Bar', extraPrice: 40 }
    ],
    category: 'classic',
    rating: 4.9,
    reviewsCount: 142
  },
  {
    id: 'heavy-duty',
    name: 'Iron-Shield Heavy Duty Stall',
    price: 389,
    originalPrice: 429,
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800',
    description: 'Heavy duty commercial-grade foldable stall designed for daily rugged use. Built with a heavy industrial steel frame and a premium thick counter surface. Ideal for heavy kitchen equipment, small appliances, and high-frequency use.',
    profiles: ['4ft x 2ft (Heavy Duty)', '5ft x 2ft (Extra Space)', '6ft x 2.5ft (Maxi Pro)'],
    finishes: [
      { name: 'Industrial Black Powdercoat', extraPrice: 0 },
      { name: 'Heavy Stainless Steel Counter Top', extraPrice: 45 },
      { name: 'Integrated Overhead Storage Shelf', extraPrice: 30 },
      { name: 'Dual Canvas Side Wings (Pair)', extraPrice: 25 }
    ],
    category: 'premium',
    rating: 4.8,
    reviewsCount: 89
  },
  {
    id: 'maxi-canopy',
    name: 'Maxi Canopy Event Pavilion',
    price: 499,
    originalPrice: 569,
    image: 'https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?auto=format&fit=crop&q=80&w=800',
    description: 'Our ultimate flagship model featuring a full integrated roof pavilion canopy, professional structural truss, and extra front-facing display counters. Perfect for catering, outdoor festivals, corporate events, and wedding popups.',
    profiles: ['5ft x 2.5ft (Event Standard)', '6ft x 3ft (Festival Deluxe)'],
    finishes: [
      { name: 'Premium Flame-Retardant Canopy', extraPrice: 0 },
      { name: 'LED Spotlight Structural Kit', extraPrice: 35 },
      { name: 'Full Exterior Printed Graphic wrap', extraPrice: 65 },
      { name: 'Foldable Heavy Front Extension Shelf', extraPrice: 25 }
    ],
    category: 'maxi',
    rating: 4.9,
    reviewsCount: 76
  }
];

export const REVIEWS = [
  {
    name: 'Alif Amin',
    date: '3 weeks ago',
    stars: 5,
    title: 'Outstanding quality and very fast setup!',
    content: 'The Classic Pro Market Stall has completely changed our business. It folds down flat, fits perfectly in our sedan back seat, and takes less than 2 minutes to assemble! Highly recommended!'
  },
  {
    name: 'Sarah Tan',
    date: '1 month ago',
    stars: 5,
    title: 'Extremely durable, withstands wind and rain',
    content: 'Bought the Heavy Duty model for our outdoor durian and fruit pop-up. The heavy metal frame is highly stable and does not wobble even with heavy loads. The custom canvas logo printing looks top notch!'
  },
  {
    name: 'Michael & Wendy',
    date: '2 months ago',
    stars: 5,
    title: 'Excellent craftsmanship and custom sizing',
    content: 'We needed a custom-height coffee booth for a private catering event. SDS Studio delivered a flawless custom size stall ahead of schedule. The support was incredible throughout.'
  }
];

export const FAQS = [
  {
    question: 'How fast can I set up the foldable business stall?',
    answer: 'Our stalls are engineered for hassle-free assembly! No tools are required. The frame opens using smart scissor hinges, and the counter boards lock securely in place. On average, a single person can fully set up the Classic Stall in under 2 minutes!'
  },
  {
    question: 'Can the stalls fit in a standard passenger car?',
    answer: 'Yes! Portability is our core feature. When folded flat, the Classic and Heavy Duty stalls are only about 8cm thick, allowing them to slide easily into the backseat or trunk of most compact cars and sedans.'
  },
  {
    question: 'What materials are used for Ali Boss stalls?',
    answer: 'We use high-grade structural mild steel or premium rust-resistant galvanized iron for our frames, coated with high-temp weather-proof black powder coating. The counter boards are water-resistant and easy to clean.'
  },
  {
    question: 'Do you provide custom logo printing and branding?',
    answer: 'Absolutely! SDS Studio specializes in full-custom wrap branding. You can select the "Full Custom Logo Branding Wrap" finish when ordering or submit your specifications via our "Custom Quote Generator" to receive a 3D design proof within 24 hours.'
  }
];
