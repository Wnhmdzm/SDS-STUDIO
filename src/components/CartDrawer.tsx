import React, { useState, useEffect } from 'react';
import { CartItem, Order, DeveloperConfig } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (id: string, newQty: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  devConfig: DeveloperConfig;
  onPlaceOrder: (order: Order) => void;
}

function Icon({ icon, className }: { icon: string; className?: string }) {
  // @ts-ignore
  return <iconify-icon icon={icon} class={className}></iconify-icon>;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  devConfig,
  onPlaceOrder,
}: CartDrawerProps) {
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [isOrdered, setIsOrdered] = useState(false);
  const [orderId, setOrderId] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [postal, setPostal] = useState('');
  const [city, setCity] = useState('');
  const [payment, setPayment] = useState('creditcard');
  const [paymentProofUrl, setPaymentProofUrl] = useState<string | null>(null);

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

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const isFreeShipping = subtotal >= 250;
  const shippingCost = subtotal === 0 ? 0 : isFreeShipping ? 0 : 29.95;
  const total = subtotal + shippingCost;
  const freeShippingThreshold = 250;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const freeShippingPercent = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  const handleLocalProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setPaymentProofUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectSampleProof = (url: string) => {
    setPaymentProofUrl(url);
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !address || !postal || !city) return;

    if (payment === 'manual' && !paymentProofUrl) {
      alert('Please select or upload a payment receipt proof before submitting.');
      return;
    }

    const generatedId = `#AB-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderId(generatedId);

    const newOrder: Order = {
      id: generatedId,
      customerName: name,
      customerEmail: email,
      customerAddress: address,
      customerPostal: postal,
      customerCity: city,
      items: [...cartItems],
      subtotal,
      shipping: shippingCost,
      total,
      paymentMethod: payment as any,
      paymentProofUrl: payment === 'manual' ? paymentProofUrl : null,
      paymentStatus: payment === 'manual' ? 'proof_submitted' : 'approved',
      orderStatus: 'pending',
      date: new Date().toISOString().replace('T', ' ').slice(0, 16),
      notificationLogs: [
        'Order created successfully.',
        payment === 'manual'
          ? 'Manual Bank Transfer chosen. Receipt uploaded and pending developer validation.'
          : 'Card Payment approved automatically. Order sent to production.'
      ],
    };

    onPlaceOrder(newOrder);
    setIsOrdered(true);
  };

  const handleDone = () => {
    onClearCart();
    setIsCheckingOut(false);
    setIsOrdered(false);
    setPaymentProofUrl(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex">
        {/* Panel */}
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col h-full transform transition-all">
          {/* Header */}
          <div className="px-6 py-6 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-xl font-manrope font-bold text-slate-900 flex items-center gap-2">
              <Icon icon="solar:cart-large-minimalistic-linear" className="text-orange-500" />
              <span>Your Shopping Cart</span>
            </h2>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <span className="text-xl">×</span>
            </button>
          </div>

          {isOrdered ? (
            /* Success screen */
            <div className="flex-1 overflow-y-auto px-6 py-12 flex flex-col items-center justify-center text-center">
              <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 border ${
                payment === 'manual' 
                  ? 'bg-orange-50 text-orange-500 border-orange-100'
                  : 'bg-emerald-50 text-emerald-500 border-emerald-100'
              }`}>
                <span className="text-4xl">{payment === 'manual' ? '⏳' : '✓'}</span>
              </div>
              <h3 className="text-2xl font-manrope font-bold text-slate-900 mb-2">
                {payment === 'manual' ? 'Order Under Review' : 'Thank you for your order!'}
              </h3>
              <p className="text-slate-500 text-sm max-w-xs mb-8">
                {payment === 'manual' ? (
                  <>
                    We have received your custom order and manual payment slip. Our developers are verifying your transfer. We sent a notification to <span className="font-semibold text-slate-800">{email}</span>.
                  </>
                ) : (
                  <>
                    We have successfully received your order and our workshop is starting production immediately. A confirmation and tracking code has been sent to <span className="font-semibold text-slate-800">{email}</span>.
                  </>
                )}
              </p>
              <div className="bg-slate-50 rounded-2xl p-4 w-full max-w-xs border border-slate-100 text-left mb-8 text-xs space-y-2">
                <div className="flex justify-between text-slate-500">
                  <span>Order Number:</span>
                  <span className="font-mono font-bold text-slate-800">{orderId}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Payment Type:</span>
                  <span className="font-semibold text-slate-800 uppercase text-[10px]">{payment}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Logistics Carrier:</span>
                  <span className="font-semibold text-slate-800">DHL Cargo Pro</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Total Amount:</span>
                  <span className="font-extrabold text-orange-600">€{total.toFixed(2)}</span>
                </div>
              </div>
              <button
                onClick={handleDone}
                className="w-full max-w-xs py-3 px-6 rounded-full bg-slate-950 text-white font-semibold hover:bg-orange-600 hover:scale-102 transition-all duration-200 cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : isCheckingOut ? (
            /* Checkout form */
            <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col justify-between">
              <div>
                <button
                  onClick={() => setIsCheckingOut(false)}
                  className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-950 mb-6 group font-medium cursor-pointer"
                >
                  <span className="group-hover:-translate-x-0.5 transition-transform">←</span> Back to Cart
                </button>

                <h3 className="text-lg font-manrope font-bold text-slate-900 mb-4">Shipping Information</h3>

                <form onSubmit={handleSubmitOrder} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Alif Amin"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-orange-500 transition-all"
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
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-orange-500 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                      Street Address & Unit Number
                    </label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="e.g. 12 Edisonweg"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-orange-500 transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                        Postal / Zip Code
                      </label>
                      <input
                        type="text"
                        required
                        value={postal}
                        onChange={(e) => setPostal(e.target.value)}
                        placeholder="e.g. 3404 LC"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-orange-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                        City / State
                      </label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g. IJsselstein"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-orange-500 transition-all"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                      Payment Method
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[
                        { id: 'creditcard', label: 'Card' },
                        { id: 'paypal', label: 'PayPal' },
                        { id: 'stripe', label: 'Stripe' },
                        { id: 'manual', label: 'Manual QR' }
                      ].map((method) => (
                        <label
                          key={method.id}
                          className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-center cursor-pointer transition-all ${
                            payment === method.id
                              ? 'border-orange-500 bg-orange-50/40 text-orange-950 font-bold'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="payment"
                            value={method.id}
                            checked={payment === method.id}
                            onChange={() => setPayment(method.id)}
                            className="sr-only"
                          />
                          <span className="text-[10px] font-extrabold uppercase tracking-wider">{method.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Manual Payment Fields */}
                  {payment === 'manual' && (
                    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/60 space-y-4 animate-fadeIn text-left text-xs">
                      <div className="space-y-1 bg-white p-3 rounded-xl border border-slate-100">
                        <span className="text-[9px] text-orange-600 font-extrabold uppercase tracking-wider">Bank Transfer Details</span>
                        <div className="text-[11px] text-slate-700 space-y-1 mt-1 leading-normal">
                          <div>Bank: <strong className="font-bold text-slate-900">{devConfig.bankName}</strong></div>
                          <div>Holder: <strong className="font-bold text-slate-900">{devConfig.accountHolder}</strong></div>
                          <div>Account Number: <strong className="font-mono font-bold text-slate-900">{devConfig.accountNo}</strong></div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-100">
                        <div className="w-14 h-14 bg-slate-50 rounded border border-slate-200 flex-shrink-0 p-1 flex items-center justify-center">
                          <img src={devConfig.qrCodeUrl} alt="QR Code" className="max-w-full max-h-full object-contain" />
                        </div>
                        <div className="leading-normal">
                          <span className="text-[9px] text-orange-600 font-extrabold uppercase tracking-wider block">Scan Business QR</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Scan to pay exactly €{total.toFixed(2)} instantly.</span>
                        </div>
                      </div>

                      {/* Payment Proof Upload */}
                      <div className="space-y-2">
                        <span className="text-[10px] text-slate-500 font-bold uppercase block">Upload Receipt / Payment Proof</span>
                        {paymentProofUrl ? (
                          <div className="relative rounded-xl border border-slate-200 bg-white p-2.5 flex items-center gap-2">
                            <div className="w-10 h-10 bg-slate-50 rounded border overflow-hidden">
                              <img src={paymentProofUrl} alt="Proof Thumbnail" className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <span className="text-[11px] font-bold text-slate-900 block truncate">receipt_payment_proof.png</span>
                              <span className="text-[9px] text-emerald-600 font-bold uppercase tracking-wider">✓ File Ready</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setPaymentProofUrl(null)}
                              className="text-red-500 hover:text-red-700 text-base font-bold cursor-pointer"
                            >
                              ×
                            </button>
                          </div>
                        ) : (
                          <div className="border border-dashed border-slate-300 rounded-xl bg-white p-4 text-center space-y-2 relative">
                            <Icon icon="solar:upload-linear" className="text-xl text-slate-400 mx-auto" />
                            <div className="text-[11px] text-slate-500">
                              Drag & drop or{' '}
                              <label className="text-orange-600 font-bold underline cursor-pointer">
                                browse files
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={handleLocalProofUpload}
                                  className="hidden"
                                />
                              </label>
                            </div>
                            <span className="text-[9px] text-slate-400 block">PNG, JPG formats accepted</span>
                          </div>
                        )}
                      </div>

                      {/* Fast-Testing Receipt Sandbox Selector */}
                      <div className="space-y-1.5 pt-1 border-t border-slate-200/60">
                        <span className="text-[9px] text-slate-400 font-extrabold uppercase block">⚡ Fast testing receipt slips:</span>
                        <div className="flex gap-2">
                          {[
                            { name: 'Receipt Sample 1', url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=800' },
                            { name: 'Receipt Sample 2', url: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=800' }
                          ].map((sample, sIdx) => (
                            <button
                              key={sIdx}
                              type="button"
                              onClick={() => handleSelectSampleProof(sample.url)}
                              className="bg-white hover:bg-orange-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[9px] font-extrabold text-slate-700 hover:border-orange-500 cursor-pointer transition-colors"
                            >
                              {sample.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full mt-6 py-3.5 bg-orange-500 text-white font-semibold rounded-full hover:bg-orange-600 active:scale-98 transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{payment === 'manual' ? `Submit Manual Payment €${total.toFixed(2)}` : `Pay €${total.toFixed(2)}`}</span>
                  </button>

                </form>
              </div>
            </div>
          ) : (
            /* Items list */
            <div className="flex-1 flex flex-col overflow-hidden">
              {cartItems.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mb-4">
                    <Icon icon="solar:cart-large-minimalistic-linear" className="text-2xl" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-1">Your cart is empty</h3>
                  <p className="text-sm text-slate-500 max-w-xs mb-6">
                    Add customizable foldable business stalls to kickstart your night market, bazaar, or popup business!
                  </p>
                  <button
                    onClick={onClose}
                    className="py-2.5 px-6 rounded-full bg-slate-950 text-white font-semibold text-xs hover:bg-orange-600 hover:scale-102 transition-all cursor-pointer"
                  >
                    Browse Our Collection
                  </button>
                </div>
              ) : (
                <div className="flex-1 flex flex-col overflow-hidden">
                  {/* Shipping promotion */}
                  <div className="bg-orange-50 px-6 py-4 border-b border-orange-100">
                    {isFreeShipping ? (
                      <div className="flex items-center gap-2 text-orange-950 text-xs">
                        <span className="w-5 h-5 bg-orange-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold">✓</span>
                        <span className="font-semibold">Congratulations! Your order qualifies for free shipping.</span>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs text-orange-950 font-medium">
                          <span>Only <strong>€{remainingForFreeShipping.toFixed(2)}</strong> away from free premium shipping!</span>
                          <span>{freeShippingPercent.toFixed(0)}%</span>
                        </div>
                        <div className="w-full bg-orange-200/50 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-orange-500 h-1.5 rounded-full transition-all duration-500"
                            style={{ width: `${freeShippingPercent}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Scrollable list */}
                  <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 divide-y divide-slate-100 no-scrollbar">
                    {cartItems.map((item, idx) => (
                      <div
                        key={item.id}
                        className={`flex gap-4 ${idx > 0 ? 'pt-4' : ''}`}
                      >
                        {/* Image */}
                        <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 flex-shrink-0">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Details */}
                        <div className="flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-start gap-1">
                              <h4 className="text-sm font-manrope font-bold text-slate-900 leading-tight">
                                {item.name}
                              </h4>
                              <button
                                onClick={() => onRemoveItem(item.id)}
                                className="text-slate-400 hover:text-red-500 transition-colors p-1 cursor-pointer"
                                aria-label="Remove"
                              >
                                <span className="text-lg">×</span>
                              </button>
                            </div>
                            <p className="text-[11px] text-slate-500 font-medium mt-1">
                              Size: {item.profile} • {item.finish}
                            </p>
                          </div>

                          <div className="flex justify-between items-end">
                            {/* Quantity buttons */}
                            <div className="flex items-center border border-slate-200 rounded-full bg-slate-50">
                              <button
                                onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                                className="w-7 h-7 flex items-center justify-center text-slate-500 hover:text-slate-900 font-semibold cursor-pointer"
                              >
                                -
                              </button>
                              <span className="text-xs font-semibold text-slate-800 w-6 text-center">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                                className="w-7 h-7 flex items-center justify-center text-slate-500 hover:text-slate-900 font-semibold cursor-pointer"
                              >
                                +
                              </button>
                            </div>

                            {/* Price */}
                            <span className="text-sm font-manrope font-bold text-slate-900">
                              €{(item.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Summary Footer */}
                  <div className="p-6 bg-slate-50 border-t border-slate-100 space-y-4">
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between text-slate-500">
                        <span>Subtotal</span>
                        <span className="font-semibold text-slate-800">€{subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>Shipping</span>
                        <span className="font-semibold text-slate-800">
                          {shippingCost === 0 ? 'Free' : `€${shippingCost.toFixed(2)}`}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-900 font-bold text-base pt-2 border-t border-slate-200">
                        <span>Total</span>
                        <span className="text-orange-600 font-manrope font-extrabold">€{total.toFixed(2)}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => setIsCheckingOut(true)}
                      className="w-full py-3.5 bg-slate-950 text-white font-semibold rounded-full hover:bg-orange-600 active:scale-98 transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
                    >
                      <span>Proceed to Checkout</span>
                      <span>→</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
