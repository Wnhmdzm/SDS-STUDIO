import React from 'react';

interface FooterProps {
  onOpenCustomQuote: () => void;
}

export default function Footer({ onOpenCustomQuote }: FooterProps) {
  return (
    <footer className="bg-slate-950 text-slate-400 pt-16 font-sans">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 pb-16">
        {/* Column 1: Brand & Logo */}
        <div className="space-y-4">
          <a href="#" className="flex flex-col select-none group">
            <span className="font-manrope font-extrabold tracking-tighter text-xl text-white group-hover:text-orange-500 transition-all leading-none">
              SDS Studio.
            </span>
            <span className="font-sans text-[9px] tracking-[0.3em] font-medium opacity-80 text-orange-100/90 group-hover:text-white transition-all">
              Ali Boss Enterprise
            </span>
          </a>
          <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
            Premium custom foldable business stalls engineered for night markets, morning markets, promotional exhibitions, and pop-up events. Robust, portable, and custom brandable.
          </p>
        </div>

        {/* Column 2: Quick Links */}
        <div>
          <h4 className="text-white font-manrope font-bold text-sm mb-4">Stall Models</h4>
          <ul className="space-y-2.5 text-xs">
            <li>
              <a href="#product-grid" className="hover:text-white transition-colors">
                Classic Pro Market Stall
              </a>
            </li>
            <li>
              <a href="#product-grid" className="hover:text-white transition-colors">
                Iron-Shield Heavy Duty Stall
              </a>
            </li>
            <li>
              <a href="#product-grid" className="hover:text-white transition-colors">
                Maxi Canopy Event Pavilion
              </a>
            </li>
            <li>
              <button
                onClick={onOpenCustomQuote}
                className="hover:text-white transition-colors cursor-pointer text-left"
              >
                Custom Design Generator
              </button>
            </li>
          </ul>
        </div>

        {/* Column 3: Quality Guarantee */}
        <div>
          <h4 className="text-white font-manrope font-bold text-sm mb-4">Our Commitment</h4>
          <ul className="space-y-2.5 text-xs">
            <li>
              <span className="text-slate-400">⚡ High-grade Structural Steel</span>
            </li>
            <li>
              <span className="text-slate-400">🎨 100% Weatherproof Custom Canvas</span>
            </li>
            <li>
              <span className="text-slate-400">📦 Setup in Under 2 Minutes (No Tools)</span>
            </li>
            <li>
              <span className="text-slate-400">🛡️ 1-Year Structural Frame Warranty</span>
            </li>
          </ul>
        </div>

        {/* Column 4: Contact & Socials */}
        <div className="space-y-4">
          <h4 className="text-white font-manrope font-bold text-sm">Get in Touch</h4>
          <p className="text-xs leading-relaxed">
            Edisonweg 12, 3404 LC<br />
            IJsselstein, Netherlands<br />
            <span className="text-orange-500 font-semibold">support@alibossenterprise.com</span>
          </p>
          <div className="flex gap-4">
            <a
              href="https://instagram.com/sds.studioo?igsh=amlwbTcxZHB0MDG"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center hover:bg-orange-500 hover:text-white transition-all text-slate-400"
              title="Follow us on Instagram"
            >
              <span className="text-xs font-bold font-mono">IG</span>
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center hover:bg-orange-500 hover:text-white transition-all text-slate-400"
            >
              <span className="text-xs font-bold font-mono">FB</span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom border & links */}
      <div className="border-t border-slate-900 py-8 text-[10px] uppercase tracking-widest text-slate-500">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-wrap justify-center md:justify-start gap-8">
            <span className="normal-case font-medium">© 2026 SDS Studio. Ali Boss Enterprise</span>
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
          <div className="flex gap-6">
            <span>NL / BE / EN</span>
            <span className="hover:text-white cursor-pointer transition-colors">Support</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
