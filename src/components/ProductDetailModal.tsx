import React, { useState, useEffect } from 'react';
import { Product, CartItem } from '../types';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (item: Omit<CartItem, 'id'>) => void;
}

function Icon({ icon, className }: { icon: string; className?: string }) {
  // @ts-ignore
  return <iconify-icon icon={icon} class={className}></iconify-icon>;
}

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedProfile, setSelectedProfile] = useState('');
  const [selectedFinish, setSelectedFinish] = useState<{ name: string; extraPrice: number } | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);

  // Synchronize options when product changes
  useEffect(() => {
    if (product) {
      setSelectedProfile(product.profiles[0]);
      setSelectedFinish(product.finishes[0]);
      setQuantity(1);
      setIsAdded(false);
    }
  }, [product]);

  // Scroll lock when product detail modal is open
  useEffect(() => {
    if (product) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [product]);

  if (!product) return null;

  const currentPrice = product.price + (selectedFinish?.extraPrice || 0);
  const totalCost = currentPrice * quantity;

  const handleAddToCart = () => {
    if (!selectedProfile || !selectedFinish) return;

    onAddToCart({
      productId: product.id,
      name: product.name,
      image: product.image,
      price: currentPrice,
      profile: selectedProfile,
      finish: selectedFinish.name,
      quantity,
    });

    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto px-4 py-12 flex items-center justify-center font-sans">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="bg-white rounded-[2.5rem] max-w-4xl w-full overflow-hidden shadow-2xl relative z-10 grid grid-cols-1 md:grid-cols-2">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 z-20 w-10 h-10 rounded-full flex items-center justify-center bg-white/90 backdrop-blur text-slate-800 shadow-md hover:bg-orange-500 hover:text-white transition-all cursor-pointer"
        >
          <span className="text-2xl font-bold">×</span>
        </button>

        {/* Left Side: Product Image (4:5 Aspect Ratio as requested) */}
        <div className="relative p-6 md:p-10 flex items-center justify-center bg-slate-50">
          <div className="w-full aspect-[4/5] rounded-[2rem] overflow-hidden shadow-md border border-slate-100 group">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-105"
            />
            {product.badge && (
              <span className="absolute top-12 left-12 bg-white/95 backdrop-blur text-slate-900 font-sans text-xs font-bold px-4 py-2 rounded-full shadow-md">
                {product.badge}
              </span>
            )}
          </div>
        </div>

        {/* Right Side: Options & Customizer */}
        <div className="p-8 md:p-10 flex flex-col justify-between overflow-y-auto max-h-[85vh] md:max-h-none no-scrollbar">
          <div>
            {/* Rating */}
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-2">
              <span className="flex text-amber-400">
                {'★'.repeat(Math.floor(product.rating))}
              </span>
              <span className="font-semibold text-slate-800">{product.rating}</span>
              <span>•</span>
              <span className="underline hover:text-orange-500 cursor-pointer">
                {product.reviewsCount} reviews
              </span>
            </div>

            {/* Title */}
            <h3 className="text-2xl md:text-3xl font-manrope font-extrabold text-slate-900 leading-tight mb-2">
              {product.name}
            </h3>

            {/* Price */}
            <div className="flex items-baseline gap-2 mb-6">
              <span className="text-2xl font-manrope font-bold text-orange-600">
                €{currentPrice.toFixed(2)}
              </span>
              {product.originalPrice && (
                <span className="text-slate-400 line-through text-sm">
                  €{product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>

            {/* Description */}
            <p className="text-sm text-slate-500 leading-relaxed mb-6">
              {product.description}
            </p>

            <hr className="border-slate-100 mb-6" />

            {/* Customizers */}
            <div className="space-y-5">
              {/* Profile Selection (Size) */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Select Stall Size
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {product.profiles.map((profile) => (
                    <button
                      key={profile}
                      onClick={() => setSelectedProfile(profile)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                        selectedProfile === profile
                          ? 'border-orange-500 bg-orange-50/40 text-orange-900'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50'
                      }`}
                    >
                      {profile}
                    </button>
                  ))}
                </div>
              </div>

              {/* Finish Selection (Customizations) */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Frame & Banner Customizations
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {product.finishes.map((finish) => (
                    <button
                      key={finish.name}
                      onClick={() => setSelectedFinish(finish)}
                      className={`px-3 py-2.5 rounded-xl border text-left flex flex-col transition-all cursor-pointer ${
                        selectedFinish?.name === finish.name
                          ? 'border-orange-500 bg-orange-50/40 text-orange-950'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <span className="text-xs font-semibold leading-tight">{finish.name}</span>
                      <span className="text-[10px] text-slate-400 mt-0.5 font-medium">
                        {finish.extraPrice === 0 ? 'Included' : `+ €${finish.extraPrice.toFixed(2)}`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Quantity
                </label>
                <div className="flex items-center border border-slate-200 rounded-full w-28 bg-slate-50">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-9 h-9 flex items-center justify-center text-slate-500 hover:text-slate-900 font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <span className="text-sm font-semibold text-slate-800 w-10 text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-9 h-9 flex items-center justify-center text-slate-500 hover:text-slate-900 font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-8 mt-8 border-t border-slate-100 flex items-center justify-between gap-4">
            <div className="flex flex-col">
              <span className="text-xs text-slate-400 font-medium">Total Price</span>
              <span className="text-2xl font-manrope font-extrabold text-slate-950">
                €{totalCost.toFixed(2)}
              </span>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={isAdded}
              className={`flex-1 py-3.5 rounded-full font-semibold text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer ${
                isAdded
                  ? 'bg-emerald-500 text-white shadow-emerald-200'
                  : 'bg-slate-950 text-white hover:bg-orange-500 hover:scale-102 active:scale-98'
              }`}
            >
              {isAdded ? (
                <>
                  <Icon icon="solar:check-circle-linear" className="text-base" />
                  <span>Added to Cart!</span>
                </>
              ) : (
                <>
                  <Icon icon="solar:cart-large-minimalistic-linear" className="text-base" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
