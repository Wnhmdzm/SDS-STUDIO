import React, { useState } from 'react';
import { Product, CartItem, Order, DeveloperConfig } from './types';
import { PRODUCTS } from './data';
import HeaderNav from './components/HeaderNav';
import CartDrawer from './components/CartDrawer';
import ProductDetailModal from './components/ProductDetailModal';
import CustomQuoteModal from './components/CustomQuoteModal';
import SearchModal from './components/SearchModal';
import ReviewsSection from './components/ReviewsSection';
import FaqSection from './components/FaqSection';
import Footer from './components/Footer';
import Gallery from './components/Gallery';
import LoginModal from './components/LoginModal';
import DeveloperDashboard from './components/DeveloperDashboard';
import CustomerPortal from './components/CustomerPortal';

// Iconify React wrapper
function Icon({ icon, className }: { icon: string; className?: string }) {
  // @ts-ignore
  return <iconify-icon icon={icon} class={className}></iconify-icon>;
}

export default function App() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [customQuoteOpen, setCustomQuoteOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'classic' | 'premium' | 'maxi'>('all');
  const [currentTab, setCurrentTab] = useState<'home' | 'gallery' | 'developer' | 'portal'>('home');

  // Interactive Login States
  const [loginOpen, setLoginOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('sds_is_logged_in') === 'true';
  });
  const [userEmail, setUserEmail] = useState<string | null>(() => {
    return localStorage.getItem('sds_user_email');
  });
  const [isDeveloper, setIsDeveloper] = useState(() => {
    return localStorage.getItem('sds_is_developer') === 'true';
  });
  const [showDevMenu, setShowDevMenu] = useState(() => {
    return localStorage.getItem('sds_show_dev_menu') === 'true';
  });

  const handleToggleDevMenu = (val: boolean) => {
    setShowDevMenu(val);
    localStorage.setItem('sds_show_dev_menu', val ? 'true' : 'false');
  };

  // Dynamic Products Database from localStorage
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('sds_products');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse products:', e);
      }
    }
    return PRODUCTS;
  });

  const saveProducts = (updated: Product[]) => {
    setProducts(updated);
    localStorage.setItem('sds_products', JSON.stringify(updated));
  };

  // Dynamic Orders Database from localStorage
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('sds_orders');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse orders:', e);
      }
    }
    return [
      {
        id: '#AB-2026-4029',
        customerName: 'Ahmad Al-Hadi',
        customerEmail: 'wanahmadzaimwr@gmail.com',
        customerAddress: 'Jalan Ampang, Block B-3',
        customerPostal: '50450',
        customerCity: 'Kuala Lumpur',
        items: [
          {
            id: 'classic-pro-4ftx2ft(Standard)-StandardCanvasTop',
            productId: 'classic-pro',
            name: 'Classic Pro Market Stall',
            image: 'https://images.unsplash.com/photo-1543007630-9710e4a00a20?auto=format&fit=crop&q=80&w=800',
            price: 299,
            profile: '4ft x 2ft (Standard)',
            finish: 'Standard Canvas Top',
            quantity: 1
          }
        ],
        subtotal: 299,
        shipping: 0,
        total: 299,
        paymentMethod: 'manual',
        paymentProofUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=800',
        paymentStatus: 'proof_submitted',
        orderStatus: 'pending',
        date: '2026-07-11 09:12',
        notificationLogs: ['Order created successfully.', 'Payment proof submitted by customer.']
      },
      {
        id: '#AB-2026-1934',
        customerName: 'Sarah Tan',
        customerEmail: 'sarah.tan@example.com',
        customerAddress: '15 Utrechtseweg',
        customerPostal: '3511 GG',
        customerCity: 'Utrecht',
        items: [
          {
            id: 'heavy-duty-5ftx2ft(ExtraSpace)-IntegratedOverheadStorageShelf',
            productId: 'heavy-duty',
            name: 'Iron-Shield Heavy Duty Stall',
            image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800',
            price: 389,
            profile: '5ft x 2ft (Extra Space)',
            finish: 'Integrated Overhead Storage Shelf',
            quantity: 1
          }
        ],
        subtotal: 389,
        shipping: 0,
        total: 389,
        paymentMethod: 'creditcard',
        paymentProofUrl: null,
        paymentStatus: 'approved',
        orderStatus: 'production',
        date: '2026-07-10 14:35',
        notificationLogs: ['Order created successfully.', 'Payment approved automatically via Credit Card gateway.', 'Sent receipt AB-2026-1934 to sarah.tan@example.com via Google Workspace API.']
      }
    ];
  });

  const saveOrders = (updated: Order[]) => {
    setOrders(updated);
    localStorage.setItem('sds_orders', JSON.stringify(updated));
  };

  const handlePlaceOrder = (newOrder: Order) => {
    const updated = [newOrder, ...orders];
    saveOrders(updated);
  };

  // Dynamic Developer/Manual Transfer setup configs
  const [devConfig, setDevConfig] = useState<DeveloperConfig>(() => {
    const saved = localStorage.getItem('sds_dev_config');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse dev config:', e);
      }
    }
    return {
      bankName: 'Maybank Islamic Berhad',
      accountHolder: 'Ali Boss Enterprise',
      accountNo: '5641 5562 1089',
      qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=AliBossEnterpriseManualPayment',
    };
  });

  const saveDevConfig = (updated: DeveloperConfig) => {
    setDevConfig(updated);
    localStorage.setItem('sds_dev_config', JSON.stringify(updated));
  };

  // Interactive Toast states
  const [toastMessage, setToastMessage] = useState('');
  const [toastOpen, setToastOpen] = useState(false);

  const triggerToast = (message: string) => {
    setToastMessage(message);
    setToastOpen(true);
    setTimeout(() => {
      setToastOpen(false);
    }, 2500);
  };

  const handleLoginSuccess = (email: string, isDev?: boolean) => {
    setIsLoggedIn(true);
    setUserEmail(email);
    localStorage.setItem('sds_is_logged_in', 'true');
    localStorage.setItem('sds_user_email', email);

    if (isDev) {
      setIsDeveloper(true);
      localStorage.setItem('sds_is_developer', 'true');
      setCurrentTab('developer');
      triggerToast(`Developer Mode Console activated!`);
    } else {
      setIsDeveloper(false);
      localStorage.removeItem('sds_is_developer');
      triggerToast(`Successfully logged in as ${email}!`);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserEmail(null);
    setIsDeveloper(false);
    localStorage.removeItem('sds_is_logged_in');
    localStorage.removeItem('sds_user_email');
    localStorage.removeItem('sds_is_developer');
    setCurrentTab('home');
    triggerToast("Successfully logged out.");
  };

  // Add customized item to the cart
  const handleAddToCart = (item: Omit<CartItem, 'id'>) => {
    const itemUniqueId = `${item.productId}-${item.profile.replace(/\s+/g, '')}-${item.finish.replace(/\s+/g, '')}`;
    
    setCart((prevCart) => {
      const existingIdx = prevCart.findIndex((i) => i.id === itemUniqueId);
      if (existingIdx > -1) {
        const updated = [...prevCart];
        updated[existingIdx].quantity += item.quantity;
        return updated;
      }
      return [...prevCart, { ...item, id: itemUniqueId }];
    });

    triggerToast(`"${item.name}" added to your shopping cart!`);
  };

  // Quick Add (using default options)
  const handleQuickAdd = (product: Product) => {
    handleAddToCart({
      productId: product.id,
      name: product.name,
      image: product.image,
      price: product.price,
      profile: product.profiles[0],
      finish: product.finishes[0].name,
      quantity: 1,
    });
  };

  const handleUpdateCartQty = (id: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveCartItem(id);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) => (item.id === id ? { ...item, quantity: newQty } : item))
    );
  };

  const handleRemoveCartItem = (id: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  };


  const handleClearCart = () => {
    setCart([]);
  };

  // Filter products
  const filteredProducts = products.filter((product) => {
    if (selectedCategory === 'all') return true;
    return product.category === selectedCategory;
  });

  const cartTotalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="bg-white min-h-screen font-sans selection:bg-orange-100 selection:text-orange-900 overflow-x-hidden antialiased flex flex-col justify-between">
      <div>
        {/* SECTION 1 - ANNOUNCEMENT BAR */}
        <div className="relative z-40 bg-slate-950 text-white text-[11px] md:text-xs py-3 text-center tracking-wider font-semibold px-4">
          Free premium shipping on all orders above €250!
        </div>

        {currentTab === 'home' ? (
          <>
            {/* SECTION 2 - IMMERSIVE HERO WITH FLOATING CONTAINER LOOK */}
            <header className="p-4 md:p-6 bg-white relative">
              <div className="relative h-[80vh] md:h-[90vh] min-h-[550px] w-full rounded-[2.5rem] overflow-hidden group">
                {/* Hero Image Layer */}
                <img
                  src="https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?auto=format&fit=crop&q=80&w=1920"
                  alt="Ali Boss Foldable Stall Hero"
                  className="absolute inset-0 w-full h-full object-cover z-0 transition-transform duration-[2s] group-hover:scale-105"
                />

                {/* Hero Overlay 1: Basic black screen */}
                <div className="absolute inset-0 bg-black/20 z-10" />

                {/* Hero Overlay 2: Premium linear gradient */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/40 z-15" />

                {/* Hero Navigation absolute overlayed */}
                <HeaderNav
                  cartCount={cartTotalItems}
                  onOpenCart={() => setCartOpen(true)}
                  onOpenSearch={() => setSearchOpen(true)}
                  onOpenCustomQuote={() => setCustomQuoteOpen(true)}
                  currentTab={currentTab}
                  onSetTab={setCurrentTab}
                  onOpenLogin={() => setLoginOpen(true)}
                  isLoggedIn={isLoggedIn}
                  userEmail={userEmail}
                  onLogout={handleLogout}
                  isDeveloper={isDeveloper}
                  showDevMenu={showDevMenu}
                />

                {/* Hero Content positioned at the bottom left with top padding to prevent overlap with logo */}
                <div className="absolute bottom-0 left-0 z-20 p-8 md:p-16 max-w-4xl text-left pt-28 md:pt-32">
                  <h1 className="text-white font-manrope font-bold leading-[1.05] mb-6 md:mb-8 fade-up text-4xl sm:text-5xl md:text-6xl lg:text-7xl drop-shadow-2xl">
                    The perfect foldable<br className="hidden sm:inline" /> business stall.
                  </h1>
                  
                  <p className="mt-4 text-sm md:text-base text-slate-200/95 max-w-lg leading-relaxed drop-shadow-md font-medium fade-up delay-200 mb-8">
                    Robust, highly portable, and assembled in under 2 minutes. Design your custom branded stall or choose from our top-selling models.
                  </p>

                  {/* CTA buttons - Editorial style */}
                  <div className="flex flex-wrap items-center gap-4 fade-up delay-300">
                    <a
                      href="#product-grid"
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById('product-grid')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="bg-white text-slate-900 px-8 py-4 rounded-full font-semibold text-sm uppercase tracking-wider hover:bg-orange-500 hover:text-white hover:scale-102 transition-all duration-300 flex items-center gap-2.5 shadow-sm"
                    >
                      <span>Explore Stall Models</span>
                      <Icon icon="solar:arrow-right-linear" className="text-base" />
                    </a>

                    <button
                      onClick={() => setCustomQuoteOpen(true)}
                      className="backdrop-blur-lg border border-white/20 text-white px-8 py-4 rounded-full font-semibold text-sm uppercase tracking-wider hover:bg-white/10 hover:scale-102 transition-all duration-300 cursor-pointer"
                    >
                      Customize Your Stall
                    </button>
                  </div>
                </div>
              </div>
            </header>

            {/* SECTION 3 - PRODUCT GRID (POPULAIRE ONDERSTELLEN) */}
            <section id="product-grid" className="py-20 px-6 max-w-7xl mx-auto font-sans scroll-mt-6">
              {/* Header Block */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-12">
                <div className="fade-up text-left">
                  <span className="text-orange-500 font-bold text-xs uppercase tracking-widest block mb-1">
                    OUR FAVORITES
                  </span>
                  <h2 className="text-3xl md:text-4xl font-manrope font-bold text-slate-900 leading-tight">
                    Popular Foldable Stalls
                  </h2>
                </div>

                <a
                  href="#product-grid"
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedCategory('all');
                  }}
                  className="group flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-900 hover:text-orange-600 transition-colors"
                >
                  <span>View All Models</span>
                  <Icon
                    icon="solar:arrow-right-linear"
                    className="text-base transform group-hover:translate-x-1 transition-transform duration-300"
                  />
                </a>
              </div>

              {/* Category filtering sub-navigation tabs */}
              <div className="flex flex-wrap gap-2.5 mb-10 border-b border-slate-100 pb-6">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`px-5 py-2.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    selectedCategory === 'all'
                      ? 'bg-slate-950 text-white'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  All Stalls
                </button>
                <button
                  onClick={() => setSelectedCategory('classic')}
                  className={`px-5 py-2.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    selectedCategory === 'classic'
                      ? 'bg-slate-950 text-white'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Classic Pro
                </button>
                <button
                  onClick={() => setSelectedCategory('premium')}
                  className={`px-5 py-2.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    selectedCategory === 'premium'
                      ? 'bg-slate-950 text-white'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Iron-Shield Heavy Duty
                </button>
                <button
                  onClick={() => setSelectedCategory('maxi')}
                  className={`px-5 py-2.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    selectedCategory === 'maxi'
                      ? 'bg-slate-950 text-white'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Maxi Canopy Pavilions
                </button>
                <button
                  onClick={() => setCustomQuoteOpen(true)}
                  className="px-5 py-2.5 rounded-full text-xs font-semibold bg-orange-50 text-orange-700 hover:bg-orange-100 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Icon icon="solar:add-linear" className="text-xs" />
                  <span>Customizer</span>
                </button>
              </div>

              {/* Grid Wrapper */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    onClick={() => setSelectedProduct(product)}
                    className="group/card cursor-pointer flex flex-col text-left"
                  >
                    {/* Product Image Card (4:5 Aspect Ratio & 2.5rem radius as requested) */}
                    <div className="relative aspect-[4/5] rounded-[2.5rem] overflow-hidden bg-slate-50 border border-slate-100/60 shadow-sm transition-shadow duration-300 group-hover/card:shadow-md">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-[1s] ease-out group-hover/card:scale-110"
                      />

                      {/* Bestseller Badge for first item */}
                      {product.badge && (
                        <div className="absolute top-4 left-4 z-10 bg-white/95 backdrop-blur-md px-3.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-slate-950 shadow-sm">
                          {product.badge}
                        </div>
                      )}

                      {/* Hover overlay spec button quick indicator */}
                      <div className="absolute inset-0 bg-black/10 opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <span className="bg-white/95 text-slate-900 text-xs font-bold px-5 py-2.5 rounded-full shadow-md transform translate-y-2 group-hover/card:translate-y-0 transition-all duration-300">
                          Configure Specs
                        </span>
                      </div>
                    </div>

                    {/* Product Info Beneath Card */}
                    <div className="pt-5 flex justify-between items-start">
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest block">
                          Customize Foldable Stall
                        </span>
                        <h3 className="font-manrope font-bold text-slate-950 text-lg md:text-xl leading-tight group-hover/card:text-orange-600 transition-colors">
                          {product.name}
                        </h3>
                        
                        {/* Rating */}
                        <div className="flex items-center gap-1 text-xs text-slate-400">
                          <span className="text-amber-400">★</span>
                          <span className="font-semibold text-slate-700">{product.rating}</span>
                          <span>({product.reviewsCount} reviews)</span>
                        </div>

                        {/* Pricing lines */}
                        <div className="flex items-baseline gap-2 pt-1">
                          <span className="text-base font-bold text-orange-600">
                            From €{product.price}
                          </span>
                          {product.originalPrice && (
                            <span className="text-slate-400 line-through text-xs font-light">
                              €{product.originalPrice}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Add Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation(); // Stop click from opening detail modal
                          handleQuickAdd(product);
                        }}
                        className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-slate-800 hover:bg-slate-950 hover:text-white hover:border-slate-950 transition-all duration-300 cursor-pointer bg-white flex-shrink-0"
                        title="Add with standard specs"
                        aria-label="Add with standard specs"
                      >
                        <Icon icon="solar:add-linear" className="text-lg" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* MID-BANNER: PREMIUM FEATURES IN-HOUSE MANUFACTURING */}
            <section className="bg-slate-950 text-white py-16 px-6 font-sans">
              <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-orange-500 flex-shrink-0">
                    <span className="text-xl">🛠</span>
                  </div>
                  <div className="text-left">
                    <h4 className="font-manrope font-bold text-lg mb-1 text-white">Hand-Welded Steel</h4>
                    <p className="text-xs text-slate-400 leading-relaxed font-light">
                      All frames are handcrafted from structural steel with certified tig welding inside our own manufacturing facility.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-orange-500 flex-shrink-0">
                    <span className="text-xl">✨</span>
                  </div>
                  <div className="text-left">
                    <h4 className="font-manrope font-bold text-lg mb-1 text-white">Weather-Shield Coating</h4>
                    <p className="text-xs text-slate-400 leading-relaxed font-light">
                      Premium high-temperature powdercoating provides scratch-resistant, flawless rust defense for intensive outdoor usage.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-orange-500 flex-shrink-0">
                    <span className="text-xl">🚚</span>
                  </div>
                  <div className="text-left">
                    <h4 className="font-manrope font-bold text-lg mb-1 text-white">Fast Free Cargo Shipping</h4>
                    <p className="text-xs text-slate-400 leading-relaxed font-light">
                      Complimentary fully tracked heavy delivery straight to your venue or shop across Netherlands and Belgium.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* CLIENT REVIEWS */}
            <ReviewsSection />

            {/* FAQ SECTION */}
            <FaqSection />
          </>
        ) : currentTab === 'developer' ? (
          <div className="relative bg-slate-50 min-h-screen">
            <div className="bg-slate-950 h-24 md:h-28 w-full relative z-30 flex items-center">
              <HeaderNav
                cartCount={cartTotalItems}
                onOpenCart={() => setCartOpen(true)}
                onOpenSearch={() => setSearchOpen(true)}
                onOpenCustomQuote={() => setCustomQuoteOpen(true)}
                currentTab={currentTab}
                onSetTab={setCurrentTab}
                onOpenLogin={() => setLoginOpen(true)}
                isLoggedIn={isLoggedIn}
                userEmail={userEmail}
                onLogout={handleLogout}
                isDeveloper={isDeveloper}
                showDevMenu={showDevMenu}
              />
            </div>
            
            <DeveloperDashboard
              products={products}
              orders={orders}
              devConfig={devConfig}
              onUpdateProducts={saveProducts}
              onUpdateOrders={saveOrders}
              onUpdateDevConfig={saveDevConfig}
              onToast={triggerToast}
            />
          </div>
        ) : currentTab === 'portal' ? (
          <div className="relative bg-slate-50 min-h-screen">
            <div className="bg-slate-950 h-24 md:h-28 w-full relative z-30 flex items-center">
              <HeaderNav
                cartCount={cartTotalItems}
                onOpenCart={() => setCartOpen(true)}
                onOpenSearch={() => setSearchOpen(true)}
                onOpenCustomQuote={() => setCustomQuoteOpen(true)}
                currentTab={currentTab}
                onSetTab={setCurrentTab}
                onOpenLogin={() => setLoginOpen(true)}
                isLoggedIn={isLoggedIn}
                userEmail={userEmail}
                onLogout={handleLogout}
                isDeveloper={isDeveloper}
                showDevMenu={showDevMenu}
              />
            </div>
            
            <CustomerPortal
              userEmail={userEmail}
              isLoggedIn={isLoggedIn}
              orders={orders}
              onToast={triggerToast}
              onOpenLogin={() => setLoginOpen(true)}
              showDevMenu={showDevMenu}
              onToggleDevMenu={handleToggleDevMenu}
            />
          </div>
        ) : (
          <div className="relative">
            {/* Header placeholder space so text stays white and accessible */}
            <div className="bg-slate-950 h-24 md:h-28 w-full relative z-30 flex items-center">
              <HeaderNav
                cartCount={cartTotalItems}
                onOpenCart={() => setCartOpen(true)}
                onOpenSearch={() => setSearchOpen(true)}
                onOpenCustomQuote={() => setCustomQuoteOpen(true)}
                currentTab={currentTab}
                onSetTab={setCurrentTab}
                onOpenLogin={() => setLoginOpen(true)}
                isLoggedIn={isLoggedIn}
                userEmail={userEmail}
                onLogout={handleLogout}
                isDeveloper={isDeveloper}
                showDevMenu={showDevMenu}
              />
            </div>
            
            {/* Gallery Page View */}
            <Gallery />
          </div>
        )}
      </div>

      {/* FOOTER */}
      {currentTab !== 'developer' && currentTab !== 'portal' && (
        <Footer onOpenCustomQuote={() => setCustomQuoteOpen(true)} />
      )}

      {/* SYSTEM OVERLAYS */}

      {/* 1. Shopping Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        devConfig={devConfig}
        onPlaceOrder={handlePlaceOrder}
      />

      {/* 2. Detailed Specifications / Customizer Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* 3. Custom Order Maatwerk Modal */}
      <CustomQuoteModal
        isOpen={customQuoteOpen}
        onClose={() => setCustomQuoteOpen(false)}
      />

      {/* 4. Instant Search Overlay */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(product) => setSelectedProduct(product)}
      />

      {/* 5. Interactive Login Modal */}
      <LoginModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* 5. Floating Success Toast */}
      {toastOpen && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs font-semibold px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 animate-bounce max-w-sm border border-slate-800">
          <span className="w-2 h-2 rounded-full bg-orange-500 animate-ping"></span>
          <span>{toastMessage}</span>
          <button onClick={() => setToastOpen(false)} className="text-slate-400 hover:text-white font-bold ml-2">
            ×
          </button>
        </div>
      )}
    </div>
  );
}
