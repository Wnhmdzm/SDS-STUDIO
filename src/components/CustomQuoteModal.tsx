import React, { useState, useEffect } from 'react';

interface CustomQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function Icon({ icon, className }: { icon: string; className?: string }) {
  // @ts-ignore
  return <iconify-icon icon={icon} class={className}></iconify-icon>;
}

export default function CustomQuoteModal({ isOpen, onClose }: CustomQuoteModalProps) {
  const [width, setWidth] = useState(120); // Width in cm
  const [height, setHeight] = useState(85); // Height in cm
  const [depth, setDepth] = useState(60); // Depth in cm
  const [frameType, setFrameType] = useState('Reinforced Mild Steel');
  const [canvasColor, setCanvasColor] = useState('Classic Navy Canvas');
  const [hasWheels, setHasWheels] = useState(false);
  const [notes, setNotes] = useState('');

  // Personal details
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // Live price estimate calculation for custom foldable stalls
  const basePrice = 220;
  const widthPrice = (width - 90) * 1.8; // €1.80 per extra cm
  const heightPrice = (height - 70) * 2.0; // €2.00 per extra cm
  const depthPrice = (depth - 50) * 1.5; // €1.50 per extra cm
  
  const frameMultiplier = 
    frameType === 'Reinforced Mild Steel' ? 1.0 : 
    frameType === 'Heavy-Duty Iron Frame' ? 1.25 : 
    1.5; // Stainless steel

  const canvasCost = 
    canvasColor === 'Classic Navy Canvas' ? 0 : 
    canvasColor === 'Waterproof Forest Green' ? 15 : 
    55; // Custom Logo Print Wrap

  const wheelsCost = hasWheels ? 35 : 0;

  const estimatedPrice = (basePrice + widthPrice + heightPrice + depthPrice) * frameMultiplier + canvasCost + wheelsCost;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone) return;

    setIsSubmitted(true);
  };

  const handleDone = () => {
    setName('');
    setEmail('');
    setPhone('');
    setNotes('');
    setIsSubmitted(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto px-4 py-8 flex items-center justify-center font-sans">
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
          className="absolute top-6 right-6 z-20 w-10 h-10 rounded-full flex items-center justify-center bg-slate-100 text-slate-800 shadow-sm hover:bg-orange-500 hover:text-white transition-all cursor-pointer"
        >
          <span className="text-2xl font-bold">×</span>
        </button>

        {isSubmitted ? (
          /* Success Screen */
          <div className="col-span-2 p-12 text-center flex flex-col items-center justify-center">
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 mb-6 border border-emerald-100">
              <span className="text-4xl">✓</span>
            </div>
            <h3 className="text-3xl font-manrope font-extrabold text-slate-900 mb-3">
              Quote Request Sent!
            </h3>
            <p className="text-slate-500 text-sm max-w-lg mb-8 leading-relaxed">
              Thank you for your custom configuration request, <span className="font-semibold text-slate-800">{name}</span>. Our design team at Ali Boss Enterprise is already reviewing your specs. We will reach back to you within <span className="font-semibold text-slate-800">24 hours</span> with a detailed pricing quote and a free 3D digital model in your inbox!
            </p>
            <div className="bg-slate-50 rounded-2xl p-6 w-full max-w-md border border-slate-100 text-left mb-8 space-y-3 text-xs">
              <h4 className="font-manrope font-bold text-slate-950 text-sm pb-1 border-b border-slate-200">Your Configuration Summary</h4>
              <div className="flex justify-between text-slate-500">
                <span>Dimensions (W x D x H):</span>
                <span className="font-semibold text-slate-800">{width} cm x {depth} cm x {height} cm</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Frame Material:</span>
                <span className="font-semibold text-slate-800">{frameType}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Canvas Color & Cover:</span>
                <span className="font-semibold text-slate-800">{canvasColor}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Mobility Upgrade:</span>
                <span className="font-semibold text-slate-800">{hasWheels ? 'Heavy Duty Lockable Wheels' : 'Regular Fixed Rubber Feet'}</span>
              </div>
              <div className="flex justify-between text-slate-500 pt-1.5 border-t border-slate-200">
                <span>Estimated Target Price:</span>
                <span className="font-bold text-orange-600 text-sm">approx. €{estimatedPrice.toFixed(2)}</span>
              </div>
            </div>
            <button
              onClick={handleDone}
              className="px-8 py-3.5 rounded-full bg-slate-950 text-white font-semibold hover:bg-orange-600 hover:scale-102 transition-all cursor-pointer"
            >
              Back to Store
            </button>
          </div>
        ) : (
          <>
            {/* Left Column: Dimensions & Customizer */}
            <div className="p-8 md:p-10 bg-slate-50 overflow-y-auto max-h-[80vh] md:max-h-[600px] no-scrollbar">
              <h3 className="text-xl font-manrope font-extrabold text-slate-950 mb-6 flex items-center gap-2">
                <Icon icon="solar:arrow-right-linear" className="text-orange-500 transform rotate-45" />
                <span>1. Configure Your Stall</span>
              </h3>

              <div className="space-y-6">
                {/* Width selection */}
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-500 uppercase mb-2">
                    <span>Width (Stall Front)</span>
                    <span className="text-orange-600 font-bold">{width} cm</span>
                  </div>
                  <input
                    type="range"
                    min="90"
                    max="220"
                    step="10"
                    value={width}
                    onChange={(e) => setWidth(Number(e.target.value))}
                    className="w-full accent-orange-500 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>90 cm (Compact)</span>
                    <span>150 cm (Standard)</span>
                    <span>220 cm (Deluxe)</span>
                  </div>
                </div>

                {/* Depth selection */}
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-500 uppercase mb-2">
                    <span>Depth (Counter Top)</span>
                    <span className="text-orange-600 font-bold">{depth} cm</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="90"
                    step="5"
                    value={depth}
                    onChange={(e) => setDepth(Number(e.target.value))}
                    className="w-full accent-orange-500 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>50 cm (Slim)</span>
                    <span>90 cm (Deep Cooking Space)</span>
                  </div>
                </div>

                {/* Height selection */}
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-500 uppercase mb-2">
                    <span>Height (Counter Level)</span>
                    <span className="text-orange-600 font-bold">{height} cm</span>
                  </div>
                  <input
                    type="range"
                    min="70"
                    max="110"
                    step="5"
                    value={height}
                    onChange={(e) => setHeight(Number(e.target.value))}
                    className="w-full accent-orange-500 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>70 cm (Seated Stall)</span>
                    <span>85 cm (Standard Counter)</span>
                    <span>110 cm (High Display Bar)</span>
                  </div>
                </div>

                {/* Steel/Frame type */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Frame Material & Grade
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Mild Steel', 'Heavy-Duty Iron', 'Stainless Steel'].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setFrameType(type)}
                        className={`py-2 px-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                          frameType === type
                            ? 'border-orange-500 bg-orange-50/50 text-orange-950'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Canvas/Banner options */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Canvas Top / Graphic Wrap
                  </label>
                  <select
                    value={canvasColor}
                    onChange={(e) => setCanvasColor(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:border-orange-500 cursor-pointer"
                  >
                    <option value="Classic Navy Canvas">Classic Navy Canvas (Included)</option>
                    <option value="Waterproof Forest Green">Waterproof Forest Green (+€15)</option>
                    <option value="Waterproof Crimson Red">Waterproof Crimson Red (+€15)</option>
                    <option value="Custom Graphic Wrap (+Logo Print)">Full Custom Printed Branding Wrap (+€55)</option>
                  </select>
                </div>

                {/* Castor wheels */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Mobility Upgrade
                  </label>
                  <button
                    type="button"
                    onClick={() => setHasWheels(!hasWheels)}
                    className={`w-full p-4.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                      hasWheels
                        ? 'border-orange-500 bg-orange-50/50 text-orange-950'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-left">
                      <span className="text-xs font-semibold block">Add Lockable Castor Wheels</span>
                      <span className="text-[10px] text-slate-400 mt-0.5">Heavy duty wheels for instant portable rolling (+€35)</span>
                    </div>
                    <span className={`w-5 h-5 rounded-md border flex items-center justify-center text-xs ${hasWheels ? 'bg-orange-500 border-orange-500 text-white' : 'border-slate-300'}`}>
                      {hasWheels && '✓'}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Contact Details & Price Box */}
            <div className="p-8 md:p-10 flex flex-col justify-between overflow-y-auto max-h-[80vh] md:max-h-[600px] no-scrollbar">
              <div>
                <h3 className="text-xl font-manrope font-extrabold text-slate-950 mb-6 flex items-center gap-2">
                  <Icon icon="solar:arrow-right-linear" className="text-orange-500 transform rotate-45" />
                  <span>2. Contact Details</span>
                </h3>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                      Your Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Alif Amin"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. alif@gmail.com"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +6012-3456789"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                      Special requests / Branding notes (Optional)
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={3}
                      placeholder="Describe your design needs, logo placement, specific power outlet holes, or custom shelving sizes here..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  {/* Pricing Box */}
                  <div className="bg-orange-50/50 rounded-2xl p-4 border border-orange-100 flex justify-between items-center mt-6">
                    <div>
                      <span className="text-[11px] text-slate-400 font-semibold block uppercase tracking-wider">
                        Estimated Target Price
                      </span>
                      <span className="text-2xl font-manrope font-extrabold text-orange-600">
                        €{estimatedPrice.toFixed(2)}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 max-w-[130px] text-right leading-tight font-medium">
                      Includes custom welding & finishing. Taxes excluded.
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-6 py-3.5 bg-slate-950 text-white font-semibold rounded-full hover:bg-orange-600 active:scale-98 transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
                  >
                    <Icon icon="solar:letter-linear" className="text-base" />
                    <span>Send Quote Request</span>
                  </button>
                </form>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
