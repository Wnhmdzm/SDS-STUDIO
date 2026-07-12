import React from 'react';

// Custom Icon wrapper to integrate Iconify with React & TypeScript
function Icon({ icon, className }: { icon: string; className?: string }) {
  // @ts-ignore
  return <iconify-icon icon={icon} class={className}></iconify-icon>;
}

interface HeaderNavProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  onOpenCustomQuote: () => void;
  currentTab: 'home' | 'gallery' | 'developer' | 'portal';
  onSetTab: (tab: 'home' | 'gallery' | 'developer' | 'portal') => void;
  onOpenLogin: () => void;
  isLoggedIn: boolean;
  userEmail: string | null;
  onLogout: () => void;
  isDeveloper?: boolean;
  showDevMenu?: boolean;
}

export default function HeaderNav({
  cartCount,
  onOpenCart,
  onOpenSearch,
  onOpenCustomQuote,
  currentTab,
  onSetTab,
  onOpenLogin,
  isLoggedIn,
  userEmail,
  onLogout,
  isDeveloper,
  showDevMenu,
}: HeaderNavProps) {
  const handleModelsClick = (e: React.MouseEvent) => {
    e.preventDefault();
    onSetTab('home');
    setTimeout(() => {
      const element = document.getElementById('product-grid');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  return (
    <nav className="absolute top-0 left-0 right-0 z-30 p-6 md:p-10 flex items-center justify-between text-white">
      {/* Brand Logo */}
      <button 
        onClick={() => onSetTab('home')}
        className="flex flex-col select-none text-left group focus:outline-none cursor-pointer"
      >
        <span className="font-manrope font-extrabold tracking-tighter text-xl md:text-2xl text-white group-hover:text-orange-500 transition-all leading-none">
          SDS Studio.
        </span>
        <span className="font-sans text-[9px] md:text-[10px] tracking-[0.3em] font-medium opacity-80 text-orange-100/90 group-hover:text-white transition-all">
          Ali Boss Enterprise
        </span>
      </button>

      {/* Nav Links */}
      <div className="hidden md:flex items-center gap-8 bg-black/20 backdrop-blur-md px-8 py-3.5 rounded-full border border-white/10 text-xs font-semibold tracking-wider">
        <button
          onClick={() => onSetTab('home')}
          className={`transition-colors duration-200 cursor-pointer ${
            currentTab === 'home' ? 'text-orange-500' : 'text-white hover:text-orange-500'
          }`}
        >
          Home
        </button>
        <button
          onClick={handleModelsClick}
          className="text-white hover:text-orange-500 transition-colors duration-200 cursor-pointer"
        >
          Stall Models
        </button>
        <button
          onClick={() => onSetTab('gallery')}
          className={`transition-colors duration-200 cursor-pointer ${
            currentTab === 'gallery' ? 'text-orange-500' : 'text-white hover:text-orange-500'
          }`}
        >
          Gallery
        </button>
        <button
          onClick={() => onSetTab('portal')}
          className={`transition-colors duration-200 cursor-pointer flex items-center gap-1.5 ${
            currentTab === 'portal' ? 'text-orange-400 font-bold' : 'text-white hover:text-orange-400'
          }`}
        >
          <Icon icon="solar:user-linear" className="text-orange-400" />
          <span>Customer Portal</span>
        </button>
        <button
          onClick={onOpenCustomQuote}
          className="text-white hover:text-orange-500 transition-colors duration-200 cursor-pointer tracking-wider text-xs font-semibold"
        >
          Custom Quote
        </button>
        {showDevMenu && (
          <button
            onClick={() => onSetTab('developer')}
            className={`transition-colors duration-200 cursor-pointer flex items-center gap-1.5 ${
              currentTab === 'developer' ? 'text-orange-400 font-bold' : 'text-orange-200 hover:text-orange-400'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-ping"></span>
            <span>Dev Console</span>
          </button>
        )}
      </div>

      {/* Action Icons */}
      <div className="flex items-center gap-4">
        {/* Cart Button placed at the very start where Search button was */}
        <button
          onClick={onOpenCart}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-all text-white border border-white/10 relative cursor-pointer"
          aria-label="Cart"
        >
          <Icon icon="solar:cart-large-minimalistic-linear" className="text-xl" />
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-orange-500 text-white font-sans text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full animate-bounce">
              {cartCount}
            </span>
          )}
        </button>

        {/* Login Button */}
        {isLoggedIn ? (
          <div className="flex items-center gap-2.5">
            {showDevMenu && (
              <button
                onClick={() => onSetTab('developer')}
                className={`px-3 py-2 text-[10px] font-extrabold uppercase rounded-full border transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentTab === 'developer'
                    ? 'bg-orange-500 border-orange-500 text-white'
                    : 'bg-white/10 hover:bg-white/20 text-orange-400 border-orange-400/30'
                }`}
              >
                <Icon icon="solar:code-linear" />
                <span>Console</span>
              </button>
            )}
            <button
              onClick={onLogout}
              className="px-4 py-2 text-xs font-semibold rounded-full bg-slate-900 hover:bg-orange-500 transition-all text-white border border-slate-800 cursor-pointer flex items-center gap-1.5 shadow-sm"
              title="Click to sign out"
            >
              <div className="w-4 h-4 rounded-full bg-white/25 flex items-center justify-center text-[9px] font-bold">
                {userEmail ? userEmail.slice(0, 2).toUpperCase() : 'U'}
              </div>
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenLogin}
            className="px-4 py-2 text-xs font-semibold rounded-full bg-white/10 hover:bg-white/20 hover:text-orange-500 hover:border-orange-500 transition-all text-white border border-white/10 cursor-pointer flex items-center gap-1.5"
          >
            <Icon icon="solar:user-linear" className="text-sm" />
            <span>Login</span>
          </button>
        )}
      </div>
    </nav>
  );
}

