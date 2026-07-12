import React, { useState, useEffect, useRef } from 'react';
import { Product } from '../types';
import { PRODUCTS } from '../data';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

function Icon({ icon, className }: { icon: string; className?: string }) {
  // @ts-ignore
  return <iconify-icon icon={icon} class={className}></iconify-icon>;
}

export default function SearchModal({ isOpen, onClose, onSelectProduct }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setQuery('');
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredProducts = PRODUCTS.filter((product) =>
    product.name.toLowerCase().includes(query.toLowerCase()) ||
    product.description.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto px-4 py-16 flex items-start justify-center font-sans">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/75 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Container */}
      <div className="bg-white rounded-[2rem] max-w-2xl w-full overflow-hidden shadow-2xl relative z-10 p-6 md:p-8 animate-fade-in border border-slate-100">
        {/* Input area */}
        <div className="relative flex items-center border-b border-slate-100 pb-4 mb-6">
          <Icon icon="solar:magnifer-linear" className="text-slate-400 text-2xl absolute left-3" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search stall models (e.g. Classic, Heavy Duty...)"
            className="w-full bg-transparent pl-12 pr-10 py-2.5 text-base text-slate-900 placeholder-slate-400 focus:outline-none font-medium"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-xs font-semibold text-slate-400 hover:text-slate-900 transition-colors absolute right-3"
            >
              Clear
            </button>
          )}
        </div>

        {/* Results */}
        <div>
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            {query ? 'Search Results' : 'Popular Suggestions'}
          </h4>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-10 text-slate-500">
              <p className="text-sm font-semibold">No custom stalls found for "{query}"</p>
              <p className="text-xs text-slate-400 mt-1">Try another search query like "Classic" or "Heavy Duty".</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  onClick={() => {
                    onSelectProduct(product);
                    onClose();
                  }}
                  className="flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 cursor-pointer transition-all duration-200 border border-transparent hover:border-slate-100 group"
                >
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-baseline">
                      <h5 className="text-sm font-manrope font-bold text-slate-900 leading-tight">
                        {product.name}
                      </h5>
                      <span className="text-sm font-manrope font-bold text-orange-600">
                        From €{product.price}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-1 mt-1 font-medium">
                      {product.description}
                    </p>
                    <div className="flex gap-1.5 mt-1.5">
                      {product.profiles.map((p) => (
                        <span key={p} className="text-[9px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center text-[11px] text-slate-400 font-medium">
          <span>Press [ESC] or click outside to close</span>
          <span className="text-orange-500 font-semibold cursor-pointer hover:text-orange-600" onClick={onClose}>Close ×</span>
        </div>
      </div>
    </div>
  );
}
