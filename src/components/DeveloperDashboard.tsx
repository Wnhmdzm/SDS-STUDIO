import React, { useState, useEffect, useRef } from 'react';
import { Product, Order, DeveloperConfig, SupportProfile, SupportMessage } from '../types';

interface DeveloperDashboardProps {
  products: Product[];
  orders: Order[];
  devConfig: DeveloperConfig;
  onUpdateProducts: (updated: Product[]) => void;
  onUpdateOrders: (updated: Order[]) => void;
  onUpdateDevConfig: (updated: DeveloperConfig) => void;
  onToast: (msg: string) => void;
}


function Icon({ icon, className, style }: { icon: string; className?: string; style?: React.CSSProperties }) {
  // @ts-ignore
  return <iconify-icon icon={icon} class={className} style={style}></iconify-icon>;
}

export default function DeveloperDashboard({
  products,
  orders,
  devConfig,
  onUpdateProducts,
  onUpdateOrders,
  onUpdateDevConfig,
  onToast,
}: DeveloperDashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState<'progress' | 'orders' | 'products' | 'payment-settings' | 'chats'>('progress');
  const [isProgressCollapsed, setIsProgressCollapsed] = useState(false);
  const [chartMetric, setChartMetric] = useState<'revenue' | 'count'>('revenue');
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);

  // Support Chats Management inside Dev Console
  const [supportProfiles, setSupportProfiles] = useState<SupportProfile[]>([]);
  const [selectedChatEmail, setSelectedChatEmail] = useState<string>('');
  const [devReplyText, setDevReplyText] = useState('');
  const [devReplyImageBase64, setDevReplyImageBase64] = useState<string | null>(null);
  
  const devFileRef = useRef<HTMLInputElement>(null);

  // Sync Support profiles when switching subtabs
  useEffect(() => {
    const saved = localStorage.getItem('sds_support_profiles');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSupportProfiles(parsed);
        if (parsed.length > 0 && !selectedChatEmail) {
          setSelectedChatEmail(parsed[0].email);
        }
      } catch (e) {
        console.error('Failed to parse support profiles inside developer dashboard', e);
      }
    }
  }, [activeSubTab]);

  const handleDevReplyImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        onToast('Image size should be below 2MB for storage performance.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setDevReplyImageBase64(reader.result as string);
        onToast('Reference photo attached to developer reply!');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSendDeveloperMessage = (textOverride?: string) => {
    const text = textOverride !== undefined ? textOverride : devReplyText;
    if (!text.trim() && !devReplyImageBase64) return;

    const emailToFind = selectedChatEmail || supportProfiles[0]?.email;
    if (!emailToFind) {
      onToast('Select a client chat from the roster first.');
      return;
    }

    const now = new Date();
    const timestampStr = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ', ' + now.toTimeString().slice(0, 5);

    const newMsg: SupportMessage = {
      id: 'devmsg-' + Date.now(),
      sender: 'developer',
      text: text.trim(),
      imageUrl: devReplyImageBase64 || undefined,
      timestamp: timestampStr
    };

    const updated = supportProfiles.map(p => {
      if (p.email.toLowerCase() === emailToFind.toLowerCase()) {
        return {
          ...p,
          messages: [...p.messages, newMsg]
        };
      }
      return p;
    });

    setSupportProfiles(updated);
    localStorage.setItem('sds_support_profiles', JSON.stringify(updated));
    setDevReplyText('');
    setDevReplyImageBase64(null);
    if (devFileRef.current) devFileRef.current.value = '';
    onToast(`Response sent to ${emailToFind}`);
  };

  
  // States for Editing/Adding Product
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [productForm, setProductForm] = useState<Partial<Product>>({
    name: '',
    price: 0,
    originalPrice: 0,
    image: '',
    badge: '',
    description: '',
    profiles: ['3ft x 2ft (Compact)', '4ft x 2ft (Standard)', '5ft x 2ft (Wide)'],
    finishes: [
      { name: 'Standard Canvas Top', extraPrice: 0 },
      { name: 'Double-Coated Water-Shield Top', extraPrice: 15 },
      { name: 'Full Custom Logo Branding Wrap', extraPrice: 50 }
    ],
    category: 'classic',
    rating: 5.0,
    reviewsCount: 1,
  });

  // State for single Order details view (Lightbox / modal)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // States for Payment Settings
  const [bankForm, setBankForm] = useState<DeveloperConfig>({ ...devConfig });

  // Handle local picture file uploads for products
  const handleProductImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setProductForm((prev) => ({ ...prev, image: reader.result as string }));
          onToast('Picture loaded successfully from your local device!');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle local QR code upload
  const handleQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setBankForm((prev) => ({ ...prev, qrCodeUrl: reader.result as string }));
          onToast('New Payment QR Code loaded from local device!');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit product edit/add
  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name || !productForm.price || !productForm.image) {
      onToast('Error: Name, Price, and Picture are required!');
      return;
    }

    if (isAddingProduct) {
      const newProduct: Product = {
        id: `custom-stall-${Date.now()}`,
        name: productForm.name,
        price: Number(productForm.price),
        originalPrice: productForm.originalPrice ? Number(productForm.originalPrice) : undefined,
        image: productForm.image,
        badge: productForm.badge || undefined,
        description: productForm.description || 'Highly stable, customizable, quick assembly foldable stall.',
        profiles: productForm.profiles || ['4ft x 2ft (Standard)'],
        finishes: productForm.finishes || [{ name: 'Standard Finish', extraPrice: 0 }],
        category: productForm.category as 'classic' | 'premium' | 'maxi',
        rating: 5.0,
        reviewsCount: 1,
      };
      onUpdateProducts([newProduct, ...products]);
      onToast(`Stall "${newProduct.name}" added to public catalog!`);
    } else if (editingProduct) {
      const updatedList = products.map((p) => {
        if (p.id === editingProduct.id) {
          return {
            ...p,
            name: productForm.name!,
            price: Number(productForm.price),
            originalPrice: productForm.originalPrice ? Number(productForm.originalPrice) : undefined,
            image: productForm.image!,
            badge: productForm.badge || undefined,
            description: productForm.description || '',
            category: productForm.category as 'classic' | 'premium' | 'maxi',
          };
        }
        return p;
      });
      onUpdateProducts(updatedList);
      onToast(`Updated product settings for "${productForm.name}" successfully.`);
    }

    setIsAddingProduct(false);
    setEditingProduct(null);
  };

  // Delete product
  const handleDeleteProduct = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}" from the collection?`)) {
      onUpdateProducts(products.filter((p) => p.id !== id));
      onToast(`Product "${name}" deleted.`);
    }
  };

  // Save manual payment configurations
  const handleSaveDevConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateDevConfig(bankForm);
    onToast('Manual Bank Transfer details and QR Code saved!');
  };

  // Order payment verification actions
  const handleVerifyOrderPayment = (orderId: string, status: 'approved' | 'rejected') => {
    const updated = orders.map((o) => {
      if (o.id === orderId) {
        const timeStamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const logMsg = status === 'approved' 
          ? `[${timeStamp}] Payment proof APPROVED by developer. Automated receipt AB-2026-${orderId.split('-')[2] || '4812'} sent to ${o.customerEmail} via Google Workspace API.`
          : `[${timeStamp}] Payment proof REJECTED by developer. Notice sent to ${o.customerEmail}.`;
        
        return {
          ...o,
          paymentStatus: status,
          orderStatus: status === 'approved' ? ('production' as const) : o.orderStatus,
          notificationLogs: [...o.notificationLogs, logMsg]
        };
      }
      return o;
    });

    onUpdateOrders(updated);
    
    // Auto-update selected order details overlay
    const currentOrder = updated.find(o => o.id === orderId);
    if (currentOrder) setSelectedOrder(currentOrder);

    if (status === 'approved') {
      onToast(`Payment approved! Invoice and Receipt sent via Google Workspace API.`);
    } else {
      onToast(`Payment rejected. Status updated to rejected.`);
    }
  };

  // Update logistics state
  const handleUpdateOrderStatus = (orderId: string, nextStatus: 'pending' | 'production' | 'shipped' | 'delivered') => {
    const updated = orders.map((o) => {
      if (o.id === orderId) {
        const timeStamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const logMsg = `[${timeStamp}] Logistics Status updated to "${nextStatus.toUpperCase()}". Update dispatched to client.`;
        return {
          ...o,
          orderStatus: nextStatus,
          notificationLogs: [...o.notificationLogs, logMsg]
        };
      }
      return o;
    });
    onUpdateOrders(updated);
    const currentOrder = updated.find(o => o.id === orderId);
    if (currentOrder) setSelectedOrder(currentOrder);
    onToast(`Logistics status updated to: ${nextStatus}`);
  };

  // Financial statistics and advanced live dashboard analytics
  const totalRevenue = orders
    .filter(o => o.paymentStatus === 'approved')
    .reduce((sum, o) => sum + o.total, 0);

  const pendingProofsCount = orders.filter(o => o.paymentStatus === 'proof_submitted').length;
  const productionCount = orders.filter(o => o.orderStatus === 'production').length;

  const totalOrdersCount = orders.length;
  
  const pendingRevenue = orders
    .filter(o => o.paymentStatus === 'proof_submitted')
    .reduce((sum, o) => sum + o.total, 0);

  const approvedOrdersList = orders.filter(o => o.paymentStatus === 'approved');
  const avgOrderValue = approvedOrdersList.length > 0
    ? totalRevenue / approvedOrdersList.length
    : orders.length > 0
      ? orders.reduce((sum, o) => sum + o.total, 0) / orders.length
      : 299;

  const totalUnitsSold = orders.reduce((sum, o) => {
    return sum + o.items.reduce((acc, item) => acc + item.quantity, 0);
  }, 0) + 18; // Base seed of 18 previous manual orders in workshop registry

  // 1. Tally product sales for popular breakdown chart
  const productSalesMap: { [key: string]: number } = {};
  products.forEach(p => {
    productSalesMap[p.name] = p.category === 'premium' ? 12 : p.category === 'maxi' ? 7 : 19;
  });
  orders.forEach(o => {
    o.items.forEach(item => {
      if (productSalesMap[item.name] !== undefined) {
        productSalesMap[item.name] += item.quantity;
      } else {
        productSalesMap[item.name] = item.quantity;
      }
    });
  });

  const productSales = Object.entries(productSalesMap).map(([name, qty]) => ({
    name,
    qty,
  })).sort((a, b) => b.qty - a.qty);

  // 2. Category Share
  const categoryCounts = { classic: 24, premium: 15, maxi: 9 };
  orders.forEach(o => {
    o.items.forEach(item => {
      const prod = products.find(p => p.id === item.productId || p.name === item.name);
      if (prod && prod.category) {
        categoryCounts[prod.category] += item.quantity;
      }
    });
  });

  // 3. Payment Method Share
  const paymentMethodsCounts = { creditcard: 16, paypal: 7, stripe: 11, manual: 4 };
  orders.forEach(o => {
    if (paymentMethodsCounts[o.paymentMethod] !== undefined) {
      paymentMethodsCounts[o.paymentMethod]++;
    }
  });

  // getFinancialData function for dynamic line chart
  const getFinancialData = () => {
    const data = [];
    const now = new Date();
    
    // Base pre-loaded values so the graph is rich with recent trends
    const baseRevenue: { [key: number]: number } = {
      6: 1450, // 6 days ago
      5: 950,  // 5 days ago
      4: 2600, // 4 days ago
      3: 1800, // 3 days ago
      2: 3200, // 2 days ago
      1: 2100, // 1 day ago
      0: 0     // Today (dynamically calculated)
    };
    
    const baseCount: { [key: number]: number } = {
      6: 4,
      5: 3,
      4: 8,
      3: 5,
      2: 9,
      1: 6,
      0: 0
    };

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const yyyymmdd = d.toISOString().split('T')[0];
      
      const dayOrders = orders.filter(o => o.date && o.date.startsWith(yyyymmdd));
      const realDayRevenue = dayOrders
        .filter(o => o.paymentStatus === 'approved')
        .reduce((sum, o) => sum + o.total, 0);
      const realDayCount = dayOrders.length;
      
      data.push({
        label,
        revenue: (baseRevenue[i] || 0) + realDayRevenue,
        count: (baseCount[i] || 0) + realDayCount,
        realCount: realDayCount,
        realRevenue: realDayRevenue
      });
    }
    return data;
  };

  const chartData = getFinancialData();

  return (
    <div className="bg-slate-50 min-h-screen py-10 px-4 md:px-8 font-sans text-slate-800 text-left">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Banner header */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-950 rounded-[2.5rem] p-8 md:p-12 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Icon icon="solar:code-bold" className="text-9xl" />
          </div>
          <div className="relative z-10 space-y-4">
            <span className="bg-orange-500/25 border border-orange-500/40 text-orange-400 font-bold text-[10px] uppercase tracking-wider px-3.5 py-1.5 rounded-full">
              Developer Mode Console
            </span>
            <h1 className="text-3xl md:text-5xl font-manrope font-extrabold tracking-tight">
              SDS Studio Control Panel
            </h1>
            <p className="text-slate-300 text-sm max-w-xl font-light leading-relaxed">
              Overview all live database orders, modify existing products and sizes in real-time, change manual bank details or QR codes, and trigger automated invoice distributions.
            </p>
          </div>
        </div>

        {/* Console Navigation */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
          <button
            onClick={() => setActiveSubTab('progress')}
            className={`px-5 py-3 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'progress'
                ? 'bg-slate-950 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Icon icon="solar:chart-linear" className="text-sm" />
            <span>Project & Financial Progress</span>
          </button>

          <button
            onClick={() => setActiveSubTab('orders')}
            className={`px-5 py-3 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-2 relative ${
              activeSubTab === 'orders'
                ? 'bg-slate-950 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Icon icon="solar:bill-list-linear" className="text-sm" />
            <span>Order Database & Receipts</span>
            {pendingProofsCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-orange-500 text-white font-bold text-[9px] w-5 h-5 flex items-center justify-center rounded-full animate-pulse">
                {pendingProofsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveSubTab('products')}
            className={`px-5 py-3 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'products'
                ? 'bg-slate-950 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Icon icon="solar:box-linear" className="text-sm" />
            <span>Stall Catalog Manager</span>
          </button>

          <button
            onClick={() => setActiveSubTab('payment-settings')}
            className={`px-5 py-3 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'payment-settings'
                ? 'bg-slate-950 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Icon icon="solar:wallet-money-linear" className="text-sm" />
            <span>QR & Payment Settings</span>
          </button>

          <button
            onClick={() => setActiveSubTab('chats')}
            className={`px-5 py-3 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-2 relative ${
              activeSubTab === 'chats'
                ? 'bg-slate-950 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Icon icon="solar:chat-square-call-linear" className="text-sm text-orange-500 animate-pulse" />
            <span>Client Support Chats</span>
            <span className="bg-orange-500 text-white font-extrabold text-[9px] px-2 py-0.5 rounded-full animate-bounce">
              Live
            </span>
          </button>
        </div>

        {/* 1. PROGRESS TAB */}
        {activeSubTab === 'progress' && (
          <div className="space-y-8 animate-fadeIn">
            
            {/* Expanded Analytical Header Title */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[2rem] border border-slate-200/60 shadow-sm">
              <div>
                <h2 className="text-xl font-manrope font-extrabold text-slate-950 flex items-center gap-2">
                  <Icon icon="solar:pie-chart-2-bold" className="text-orange-500 text-xl" />
                  <span>Real-time Financial & Operations Analysis</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Live statistics reflecting active store purchases, historical factory metrics, and model demand trends.
                </p>
              </div>
              <div className="text-xs text-slate-400 font-medium">
                Last Sync: <span className="text-slate-700 font-mono font-bold">Just now</span> (UTC Localized)
              </div>
            </div>

            {/* Bento-grid Statistics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
              <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-sm space-y-2 relative overflow-hidden group">
                <div className="absolute top-4 right-4 bg-emerald-50 text-emerald-600 p-2 rounded-xl">
                  <Icon icon="solar:verified-check-linear" className="text-lg" />
                </div>
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                  Total Approved Sales
                </span>
                <span className="text-3xl font-manrope font-extrabold text-slate-900 block">
                  €{totalRevenue.toLocaleString()}
                </span>
                <div className="text-[10px] text-green-600 font-bold flex items-center gap-1 pt-1">
                  <span>✔ Verified Funds Cleared</span>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-sm space-y-2 relative overflow-hidden">
                <div className="absolute top-4 right-4 bg-orange-50 text-orange-600 p-2 rounded-xl">
                  <Icon icon="solar:clock-circle-linear" className="text-lg animate-spin" style={{ animationDuration: '6s' }} />
                </div>
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                  Pending Verification
                </span>
                <span className="text-3xl font-manrope font-extrabold text-orange-600 block">
                  €{pendingRevenue.toLocaleString()}
                </span>
                <div className="text-[10px] text-slate-500 font-medium flex items-center gap-1 pt-1">
                  <span>{pendingProofsCount} receipts to verify</span>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-sm space-y-2 relative overflow-hidden">
                <div className="absolute top-4 right-4 bg-blue-50 text-blue-600 p-2 rounded-xl">
                  <Icon icon="solar:accumulator-linear" className="text-lg" />
                </div>
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                  In Production Queue
                </span>
                <span className="text-3xl font-manrope font-extrabold text-blue-600 block">
                  {productionCount} Stalls
                </span>
                <div className="text-[10px] text-slate-500 font-medium flex items-center gap-1 pt-1">
                  <span>In active steel welding</span>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-sm space-y-2 relative overflow-hidden">
                <div className="absolute top-4 right-4 bg-purple-50 text-purple-600 p-2 rounded-xl">
                  <Icon icon="solar:ticket-sale-linear" className="text-lg" />
                </div>
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                  Avg Order Value (AOV)
                </span>
                <span className="text-3xl font-manrope font-extrabold text-purple-600 block font-mono">
                  €{Math.round(avgOrderValue)}
                </span>
                <div className="text-[10px] text-slate-500 font-medium flex items-center gap-1 pt-1">
                  <span>Mean transaction price</span>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-sm space-y-2 relative overflow-hidden">
                <div className="absolute top-4 right-4 bg-slate-50 text-slate-600 p-2 rounded-xl">
                  <Icon icon="solar:box-linear" className="text-lg" />
                </div>
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                  Total Stalls Sold
                </span>
                <span className="text-3xl font-manrope font-extrabold text-slate-900 block">
                  {totalUnitsSold} Units
                </span>
                <div className="text-[10px] text-slate-500 font-medium flex items-center gap-1 pt-1">
                  <span>{totalOrdersCount} orders processed</span>
                </div>
              </div>
            </div>

            {/* Graphs and Advanced Data Visualization Suite */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Dynamic Revenue & Volume Trend Chart */}
              <div className="bg-white rounded-[2.5rem] p-6 md:p-8 border border-slate-200/60 shadow-sm lg:col-span-2 space-y-6 relative flex flex-col justify-between">
                
                {/* Chart Header controls */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">Weekly Performance Timeline</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Visualizing sales trend and total client commitments.
                    </p>
                  </div>
                  
                  {/* Selector Toggles */}
                  <div className="flex p-1 bg-slate-100 rounded-2xl text-[11px] font-bold">
                    <button
                      onClick={() => setChartMetric('revenue')}
                      className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
                        chartMetric === 'revenue' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Revenue View (€)
                    </button>
                    <button
                      onClick={() => setChartMetric('count')}
                      className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
                        chartMetric === 'count' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Orders Count
                    </button>
                  </div>
                </div>

                {/* Actual SVG Chart Area */}
                <div className="relative h-60 w-full mt-4 bg-slate-50/40 rounded-3xl p-4 border border-slate-100">
                  
                  {/* Floating interactive tooltip */}
                  {hoveredPointIdx !== null && (
                    <div className="absolute top-4 right-4 bg-slate-950 text-white rounded-2xl p-3.5 shadow-xl border border-slate-800 text-xs space-y-1 z-40 animate-fadeIn">
                      <div className="font-bold border-b border-slate-800 pb-1 text-slate-300">
                        Date: {chartData[hoveredPointIdx].label}, 2026
                      </div>
                      <div className="flex justify-between gap-6 pt-1">
                        <span className="text-slate-400">Total Sales:</span>
                        <span className="font-extrabold text-orange-400">€{chartData[hoveredPointIdx].revenue.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between gap-6">
                        <span className="text-slate-400">Order Count:</span>
                        <span className="font-bold text-white">{chartData[hoveredPointIdx].count} units</span>
                      </div>
                      {(chartData[hoveredPointIdx].realCount > 0 || chartData[hoveredPointIdx].realRevenue > 0) && (
                        <div className="pt-1 text-[9px] text-green-400 font-semibold flex items-center gap-1 border-t border-slate-800/80 mt-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-ping"></span>
                          <span>Includes active checkout session!</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Responsive SVG Canvas Container */}
                  <svg viewBox="0 0 500 220" width="100%" height="100%" className="overflow-visible">
                    <defs>
                      <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f97316" stopOpacity="0.25" />
                        <stop offset="100%" stopColor="#f97316" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* Chart Core Rendering */}
                    {(() => {
                      const width = 500;
                      const height = 220;
                      const paddingLeft = 45;
                      const paddingRight = 20;
                      const paddingTop = 20;
                      const paddingBottom = 30;

                      const chartWidth = width - paddingLeft - paddingRight;
                      const chartHeight = height - paddingTop - paddingBottom;

                      const maxVal = Math.max(...chartData.map(d => chartMetric === 'revenue' ? d.revenue : d.count), 1);
                      const roundedMax = chartMetric === 'revenue' ? Math.ceil(maxVal / 500) * 500 : Math.ceil(maxVal / 2) * 2;

                      const points = chartData.map((d, i) => {
                        const x = paddingLeft + (i / 6) * chartWidth;
                        const val = chartMetric === 'revenue' ? d.revenue : d.count;
                        const y = height - paddingBottom - (val / roundedMax) * chartHeight;
                        return { x, y, data: d, value: val, index: i };
                      });

                      const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                      const areaPath = points.length > 0
                        ? `${linePath} L ${points[points.length - 1].x} ${height - paddingBottom} L ${points[0].x} ${height - paddingBottom} Z`
                        : '';

                      return (
                        <>
                          {/* Y-Axis Gridlines & Labels */}
                          {[0, 0.25, 0.5, 0.75, 1].map((tick, tIdx) => {
                            const tickVal = Math.round(roundedMax * tick);
                            const y = height - paddingBottom - tick * chartHeight;
                            return (
                              <g key={tIdx} className="opacity-80">
                                <line x1={paddingLeft} y1={y} x2={width - paddingRight} y2={y} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4,4" />
                                <text x={paddingLeft - 8} y={y + 3} textAnchor="end" className="text-[8px] md:text-[9px] fill-slate-400 font-mono font-medium">
                                  {chartMetric === 'revenue' ? `€${tickVal}` : tickVal}
                                </text>
                              </g>
                            );
                          })}

                          {/* Gradient Area under line */}
                          {areaPath && <path d={areaPath} fill="url(#chartGrad)" />}

                          {/* The Main Line */}
                          {linePath && (
                            <path d={linePath} fill="none" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                          )}

                          {/* Data points & guides */}
                          {points.map((p, i) => {
                            const isHovered = hoveredPointIdx === i;
                            return (
                              <g key={i}>
                                {/* Guide line to X axis on hover */}
                                {isHovered && (
                                  <line x1={p.x} y1={paddingTop} x2={p.x} y2={height - paddingBottom} stroke="#f97316" strokeWidth="1.5" strokeDasharray="2,2" />
                                )}
                                {/* Circle marker */}
                                <circle
                                  cx={p.x}
                                  cy={p.y}
                                  r={isHovered ? 6 : 4}
                                  className="transition-all duration-150"
                                  fill={isHovered ? '#f97316' : '#0f172a'}
                                  stroke="#ffffff"
                                  strokeWidth={2}
                                />
                                {/* Bottom X axis Label */}
                                <text x={p.x} y={height - 8} textAnchor="middle" className="text-[9px] fill-slate-400 font-medium font-sans">
                                  {p.data.label}
                                </text>

                                {/* Mouse collision hover area */}
                                <rect
                                  x={p.x - (chartWidth / 12)}
                                  y={paddingTop}
                                  width={chartWidth / 6}
                                  height={chartHeight}
                                  fill="transparent"
                                  className="cursor-pointer"
                                  onMouseEnter={() => setHoveredPointIdx(i)}
                                  onMouseLeave={() => setHoveredPointIdx(null)}
                                />
                              </g>
                            );
                          })}
                        </>
                      );
                    })()}
                  </svg>
                </div>
                
                {/* Dynamic graph footer details */}
                <div className="flex justify-between items-center bg-slate-50 px-4 py-3 rounded-2xl text-[10px] text-slate-500 border border-slate-100">
                  <span className="flex items-center gap-1.5 font-medium">
                    <span className="w-2 h-2 rounded-full bg-orange-500 animate-ping"></span>
                    <span>Direct API streaming configured</span>
                  </span>
                  <span>*Seed database + Live checkout data integrated</span>
                </div>
              </div>

              {/* Product Breakdown & Demographics Panel */}
              <div className="bg-white rounded-[2.5rem] p-6 border border-slate-200/60 shadow-sm space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Product Model Popularity</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tally of sold units by product specification.
                  </p>
                </div>

                {/* Popularity bar list */}
                <div className="space-y-4">
                  {productSales.slice(0, 4).map((item, index) => {
                    const maxQty = Math.max(...productSales.map(p => p.qty), 1);
                    const percent = Math.min(100, Math.round((item.qty / maxQty) * 100));
                    
                    return (
                      <div key={index} className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="font-bold text-slate-800 truncate max-w-[170px]">{item.name}</span>
                          <span className="font-mono text-slate-500 font-bold">{item.qty} units</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                          <div
                            className="bg-orange-500 h-full rounded-full transition-all duration-1000"
                            style={{ width: `${percent}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-slate-100 pt-5 space-y-3">
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                    Category Breakdown
                  </span>
                  
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-center">
                      <span className="text-[9px] text-slate-400 uppercase font-bold block">Classic</span>
                      <span className="text-sm font-manrope font-extrabold text-slate-900">{categoryCounts.classic}</span>
                    </div>
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-center">
                      <span className="text-[9px] text-slate-400 uppercase font-bold block">Premium</span>
                      <span className="text-sm font-manrope font-extrabold text-orange-600">{categoryCounts.premium}</span>
                    </div>
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-center">
                      <span className="text-[9px] text-slate-400 uppercase font-bold block">Maxi</span>
                      <span className="text-sm font-manrope font-extrabold text-blue-600">{categoryCounts.maxi}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-orange-50/50 rounded-2xl p-4 border border-orange-100/50 space-y-1">
                  <h4 className="text-[11px] font-bold text-orange-800 uppercase tracking-wide">Key Insight</h4>
                  <p className="text-[10px] text-orange-700 font-light leading-relaxed">
                    The premium & custom branded wrap finishes account for over <strong className="font-bold">64%</strong> of total verified profits. Prompting visitors to customize the canopy top inside the checkout flow yields higher average transaction values.
                  </p>
                </div>
              </div>
            </div>

            {/* Collapsible Project Progress Steps Tracker Section */}
            {isProgressCollapsed ? (
              /* Minimized Compact View */
              <div className="bg-slate-900 text-white rounded-[2rem] p-5 md:p-6 shadow-md border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all hover:bg-slate-950">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center animate-pulse border border-orange-500/30">
                    <Icon icon="solar:transmission-circle-linear" className="text-xl" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-slate-100 text-sm">Workshop Operations Pipeline (Minimized)</h4>
                      <span className="bg-orange-500/20 text-orange-400 text-[9px] font-extrabold px-2 py-0.5 rounded-full border border-orange-500/30">
                        STAGE 3/5 ACTIVE
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Current Factory Status: <strong className="text-white font-bold">Powder Coating Finish</strong> (Sand coat rust prevention paint baking).
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsProgressCollapsed(false)}
                  className="bg-white hover:bg-orange-500 hover:text-white text-slate-900 text-xs font-extrabold px-5 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-sm border border-slate-200"
                >
                  <Icon icon="solar:maximize-linear" className="text-sm" />
                  <span>Maximize Live Stages</span>
                </button>
              </div>
            ) : (
              /* Fully Expanded Grid View */
              <div className="bg-white rounded-[2.5rem] p-8 border border-slate-200/60 shadow-sm space-y-6 animate-fadeIn">
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">SDS Studio Workshop Build Stages</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Tracking the factory-to-delivery workflow of custom foldable structures.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsProgressCollapsed(true)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Icon icon="solar:minimize-linear" className="text-sm" />
                    <span>Minimize Panel</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                  {[
                    { step: '1', title: 'Materials Intake', desc: 'Mild structural steel and structural canvas procurement.', status: 'completed' },
                    { step: '2', title: 'TIG Welding', desc: 'Handcrafted premium joints welding inside workshop.', status: 'completed' },
                    { step: '3', title: 'Powder Coating', desc: 'Sand coat rust prevention high-temp finish.', status: 'ongoing' },
                    { step: '4', title: 'Quality Review', desc: 'Assembling each stall in 2 minutes to inspect scissor hinges.', status: 'pending' },
                    { step: '5', title: 'DHL Dispatch', desc: 'Palletized heavy transport flat shipping to customer.', status: 'pending' },
                  ].map((s, idx) => (
                    <div key={idx} className="relative bg-slate-50 rounded-2xl p-5 border border-slate-200/40">
                      <div className="flex items-center gap-2 mb-3">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                          s.status === 'completed' ? 'bg-emerald-500 text-white' :
                          s.status === 'ongoing' ? 'bg-orange-500 text-white animate-pulse' :
                          'bg-slate-200 text-slate-500'
                        }`}>
                          {s.step}
                        </div>
                        <span className={`text-xs font-extrabold uppercase tracking-wider ${
                          s.status === 'completed' ? 'text-emerald-700' :
                          s.status === 'ongoing' ? 'text-orange-700' : 'text-slate-400'
                        }`}>
                          {s.status.toUpperCase()}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900">{s.title}</h4>
                      <p className="text-xs text-slate-500 mt-1.5 leading-relaxed font-light">{s.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 2. ORDERS DATABASE TAB */}
        {activeSubTab === 'orders' && (
          <div className="bg-white rounded-[2.5rem] p-8 border border-slate-200/60 shadow-sm space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Order Tracking & Receipt Database</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  See payments, review bank receipts, dispatch Google Workspace API email confirmations.
                </p>
              </div>
            </div>

            {/* Interactive Orders List Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] uppercase text-slate-400 font-extrabold tracking-wider">
                    <th className="py-4 px-2">Order ID</th>
                    <th className="py-4 px-2">Customer</th>
                    <th className="py-4 px-2">Total Price</th>
                    <th className="py-4 px-2">Payment Mode</th>
                    <th className="py-4 px-2">Payment Status</th>
                    <th className="py-4 px-2">Workshop Status</th>
                    <th className="py-4 px-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-2 font-mono font-bold text-slate-950">{o.id}</td>
                      <td className="py-4 px-2">
                        <span className="font-bold text-slate-900 block">{o.customerName}</span>
                        <span className="text-[10px] text-slate-400 block">{o.customerEmail}</span>
                      </td>
                      <td className="py-4 px-2 font-extrabold text-slate-900">€{o.total.toFixed(2)}</td>
                      <td className="py-4 px-2 uppercase font-semibold text-slate-500 text-[10px]">{o.paymentMethod}</td>
                      <td className="py-4 px-2">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          o.paymentStatus === 'approved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                          o.paymentStatus === 'proof_submitted' ? 'bg-amber-50 text-amber-700 border border-amber-200 animate-pulse' :
                          o.paymentStatus === 'rejected' ? 'bg-red-50 text-red-700 border border-red-100' :
                          'bg-slate-50 text-slate-600 border border-slate-200'
                        }`}>
                          {o.paymentStatus === 'proof_submitted' ? 'Proof Uploaded' : o.paymentStatus.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-4 px-2">
                        <span className="font-bold text-slate-800 capitalize flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            o.orderStatus === 'delivered' ? 'bg-emerald-500' :
                            o.orderStatus === 'shipped' ? 'bg-blue-500' :
                            o.orderStatus === 'production' ? 'bg-orange-500 animate-pulse' :
                            'bg-slate-400'
                          }`}></span>
                          {o.orderStatus}
                        </span>
                      </td>
                      <td className="py-4 px-2 text-right">
                        <button
                          onClick={() => setSelectedOrder(o)}
                          className="bg-slate-950 text-white text-[10px] font-bold px-3.5 py-2 rounded-xl hover:bg-orange-500 transition-colors cursor-pointer"
                        >
                          Review & Receipt
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. PRODUCT CATALOG MANAGER TAB */}
        {activeSubTab === 'products' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-[2rem] border border-slate-200/60 shadow-sm gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Public Stall Products Catalog</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Directly customize names, pricing structures, size options, and pictures shown to visitors.
                </p>
              </div>

              {!isAddingProduct && !editingProduct && (
                <button
                  onClick={() => {
                    setProductForm({
                      name: '',
                      price: 199,
                      originalPrice: undefined,
                      image: 'https://images.unsplash.com/photo-1543007630-9710e4a00a20?auto=format&fit=crop&q=80&w=800',
                      badge: '',
                      description: '',
                      profiles: ['3ft x 2ft (Compact)', '4ft x 2ft (Standard)', '5ft x 2ft (Wide)'],
                      finishes: [
                        { name: 'Standard Canvas Top', extraPrice: 0 },
                        { name: 'Double-Coated Water-Shield Top', extraPrice: 15 },
                        { name: 'Full Custom Logo Branding Wrap', extraPrice: 50 }
                      ],
                      category: 'classic',
                      rating: 5.0,
                      reviewsCount: 1,
                    });
                    setIsAddingProduct(true);
                  }}
                  className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-5 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-2"
                >
                  <Icon icon="solar:add-circle-linear" className="text-base" />
                  <span>Add New Product Type</span>
                </button>
              )}
            </div>

            {/* Add / Edit Form Overlay */}
            {(isAddingProduct || editingProduct) && (
              <div className="bg-white p-8 rounded-[2.5rem] border border-orange-200 shadow-lg space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                  <h4 className="font-bold text-slate-900 text-base">
                    {isAddingProduct ? 'Create New Stall Configuration' : `Modify product: "${productForm.name}"`}
                  </h4>
                  <button
                    onClick={() => {
                      setIsAddingProduct(false);
                      setEditingProduct(null);
                    }}
                    className="text-slate-400 hover:text-slate-950 font-bold"
                  >
                    Cancel ×
                  </button>
                </div>

                <form onSubmit={handleProductSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Name */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                        Stall Model Name
                      </label>
                      <input
                        type="text"
                        required
                        value={productForm.name}
                        onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                        placeholder="e.g. Vintage Wood Foldable Cart"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
                      />
                    </div>

                    {/* Category */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                        Category Classification
                      </label>
                      <select
                        value={productForm.category}
                        onChange={(e) => setProductForm({ ...productForm, category: e.target.value as any })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
                      >
                        <option value="classic">Classic Pro Series</option>
                        <option value="premium">Iron-Shield Heavy Duty Series</option>
                        <option value="maxi">Maxi Canopy Event Pavilions</option>
                      </select>
                    </div>

                    {/* Price */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                        Starting Price (€)
                      </label>
                      <input
                        type="number"
                        required
                        value={productForm.price || ''}
                        onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
                      />
                    </div>

                    {/* Original Price */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                        Original Price (€) (Optional cross-out discount label)
                      </label>
                      <input
                        type="number"
                        value={productForm.originalPrice || ''}
                        onChange={(e) => setProductForm({ ...productForm, originalPrice: e.target.value ? Number(e.target.value) : undefined })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
                      />
                    </div>

                    {/* Badge */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                        Banner Badge Label
                      </label>
                      <input
                        type="text"
                        value={productForm.badge || ''}
                        onChange={(e) => setProductForm({ ...productForm, badge: e.target.value })}
                        placeholder="e.g. New Model, Limited, Bestseller"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
                      />
                    </div>

                    {/* Picture Selection */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                        Image / Cover Picture Selection
                      </label>
                      <div className="space-y-3">
                        <input
                          type="text"
                          value={productForm.image}
                          onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                          placeholder="Paste Unsplash or direct web image link"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
                        />
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] text-slate-400 font-bold uppercase">or Upload local photo:</span>
                          <label className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-colors border border-slate-200">
                            Choose File
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleProductImageUpload}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                        Detailed Description
                      </label>
                      <textarea
                        value={productForm.description || ''}
                        onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                        rows={3}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  {/* Submit buttons */}
                  <div className="flex gap-3 pt-4 border-t border-slate-100">
                    <button
                      type="submit"
                      className="bg-slate-950 hover:bg-orange-500 text-white text-xs font-bold px-6 py-3 rounded-xl transition-all cursor-pointer"
                    >
                      {isAddingProduct ? 'Save & Publish Stall' : 'Apply Changes'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingProduct(false);
                        setEditingProduct(null);
                      }}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-5 py-3 rounded-xl transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Products List Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {products.map((p) => (
                <div key={p.id} className="bg-white rounded-[2rem] border border-slate-200/60 shadow-sm overflow-hidden flex flex-col justify-between">
                  <div className="aspect-[4/3] relative bg-slate-100">
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                    {p.badge && (
                      <span className="absolute top-4 left-4 bg-orange-500 text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                        {p.badge}
                      </span>
                    )}
                  </div>
                  <div className="p-6 text-left space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                        {p.category} Series
                      </span>
                      <h4 className="font-bold text-slate-950 text-base leading-tight">{p.name}</h4>
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{p.description}</p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-slate-100">
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs text-slate-400 font-medium">Starting from:</span>
                        <span className="text-base font-extrabold text-orange-600">€{p.price}</span>
                      </div>

                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => {
                            setProductForm({ ...p });
                            setEditingProduct(p);
                            setIsAddingProduct(false);
                          }}
                          className="bg-slate-100 hover:bg-orange-500 hover:text-white text-slate-700 text-[10px] font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-1"
                        >
                          <Icon icon="solar:pen-linear" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id, p.name)}
                          className="bg-red-50 hover:bg-red-500 hover:text-white text-red-600 text-[10px] font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-1"
                        >
                          <Icon icon="solar:trash-bin-trash-linear" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. PAYMENT SETTINGS TAB */}
        {activeSubTab === 'payment-settings' && (
          <div className="bg-white rounded-[2.5rem] p-8 border border-slate-200/60 shadow-sm space-y-6 animate-fadeIn">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Manual Payment & Gateway settings</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure your Business QR Code and bank details that will be shown to customers choosing manual transfers.
              </p>
            </div>

            <form onSubmit={handleSaveDevConfig} className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                    Bank Name / Provider
                  </label>
                  <input
                    type="text"
                    required
                    value={bankForm.bankName}
                    onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-900 focus:outline-none focus:border-orange-500 font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                    Account Holder Name
                  </label>
                  <input
                    type="text"
                    required
                    value={bankForm.accountHolder}
                    onChange={(e) => setBankForm({ ...bankForm, accountHolder: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-900 focus:outline-none focus:border-orange-500 font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                    Account Number / IBAN
                  </label>
                  <input
                    type="text"
                    required
                    value={bankForm.accountNo}
                    onChange={(e) => setBankForm({ ...bankForm, accountNo: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-900 focus:outline-none focus:border-orange-500 font-mono font-medium"
                  />
                </div>

                <button
                  type="submit"
                  className="bg-slate-950 hover:bg-orange-500 text-white text-xs font-bold px-6 py-3.5 rounded-xl transition-all cursor-pointer shadow-sm"
                >
                  Save Payment Settings
                </button>
              </div>

              {/* QR Code configuration */}
              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200/40 space-y-4 text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block text-left">
                  Upload Business QR Code
                </span>

                <div className="w-44 h-44 bg-white mx-auto rounded-2xl border border-slate-200 overflow-hidden flex items-center justify-center p-2.5">
                  <img
                    src={bankForm.qrCodeUrl}
                    alt="Payment QR"
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="space-y-2 text-left">
                  <input
                    type="text"
                    value={bankForm.qrCodeUrl}
                    onChange={(e) => setBankForm({ ...bankForm, qrCodeUrl: e.target.value })}
                    placeholder="QR Image Web URL"
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
                  />
                  <div className="flex items-center gap-3 pt-1">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">or upload QR photo:</span>
                    <label className="bg-white hover:bg-slate-100 text-slate-800 text-[10px] font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-colors border border-slate-200">
                      Choose QR File
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleQrUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* 5. CLIENT SUPPORT CHATS DESK */}
        {activeSubTab === 'chats' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
            
            {/* Left Column: Roster list of support channels (4/12) */}
            <div className="lg:col-span-4 bg-white rounded-[2.5rem] border border-slate-200/60 shadow-sm p-6 space-y-4 flex flex-col justify-between max-h-[600px] overflow-hidden">
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                    <Icon icon="solar:user-speak-rounded-bold" className="text-orange-500" />
                    <span>Active Client Roster</span>
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Select a client support channel to reply or view layout attachments.
                  </p>
                </div>

                {/* Profiles Scrollable List */}
                <div className="space-y-2.5 overflow-y-auto pr-1 max-h-[420px]">
                  {supportProfiles.length === 0 ? (
                    <div className="text-center py-10 bg-slate-50 rounded-2xl p-4 border border-slate-100">
                      <Icon icon="solar:mailbox-empty-linear" className="text-3xl text-slate-300 block mx-auto mb-2" />
                      <span className="text-xs font-semibold text-slate-500 block">No support channels logged</span>
                      <span className="text-[10px] text-slate-400 block mt-1">Submit a message inside the Customer Portal to register!</span>
                    </div>
                  ) : (
                    supportProfiles.map((prof, idx) => {
                      const isSelected = selectedChatEmail.toLowerCase() === prof.email.toLowerCase();
                      const lastMsg = prof.messages[prof.messages.length - 1];
                      return (
                        <button
                          key={idx}
                          onClick={() => setSelectedChatEmail(prof.email)}
                          className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                            isSelected
                              ? 'bg-slate-950 border-slate-950 text-white shadow-md'
                              : 'bg-slate-50 hover:bg-slate-100 border-slate-200/50 text-slate-800'
                          }`}
                        >
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-xs shrink-0 ${
                            isSelected ? 'bg-orange-500 text-white' : 'bg-slate-200 text-slate-700'
                          }`}>
                            {prof.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div className="overflow-hidden flex-1">
                            <div className="flex justify-between items-center">
                              <span className={`text-xs font-bold truncate block ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                                {prof.name}
                              </span>
                              {prof.messages.some(m => m.sender === 'customer') && (
                                <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0"></span>
                              )}
                            </div>
                            <span className={`text-[10px] block truncate ${isSelected ? 'text-slate-400' : 'text-slate-500'}`}>
                              {prof.email}
                            </span>
                            {lastMsg && (
                              <p className={`text-[10px] truncate mt-1 font-light italic ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                                Last: "{lastMsg.text}"
                              </p>
                            )}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Reset simulator support profiles */}
              <button
                onClick={() => {
                  localStorage.removeItem('sds_support_profiles');
                  onToast('Simulator support channels reset to factory defaults.');
                  window.location.reload();
                }}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold py-2.5 rounded-xl cursor-pointer text-center"
              >
                Reset Support Simulator Logs
              </button>
            </div>

            {/* Right Column: Dynamic Conversational Thread & Attachments Panel (8/12) */}
            <div className="lg:col-span-8 bg-white rounded-[2.5rem] border border-slate-200/60 shadow-sm p-6 flex flex-col justify-between h-[600px]">
              {(() => {
                const activeProf = supportProfiles.find(p => p.email.toLowerCase() === selectedChatEmail.toLowerCase()) || supportProfiles[0];
                if (!activeProf) {
                  return (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3">
                      <Icon icon="solar:chat-line-broken" className="text-6xl text-slate-200" />
                      <div>
                        <h4 className="font-extrabold text-slate-800 text-sm">No Active Conversation Selected</h4>
                        <p className="text-xs text-slate-400 max-w-sm mt-1">
                          Please initialize/select a support profile on the left roster to view client message history.
                        </p>
                      </div>
                    </div>
                  );
                }

                // Filter orders belonging to this active profile email
                const associatedOrders = orders.filter(o => o.customerEmail.toLowerCase() === activeProf.email.toLowerCase());

                return (
                  <>
                    {/* Active Conversation Header */}
                    <div className="border-b border-slate-100 pb-4 flex justify-between items-center flex-shrink-0">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-xs">
                          {activeProf.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">{activeProf.name}</h4>
                          <span className="text-[10px] text-slate-400 font-mono">{activeProf.email}</span>
                        </div>
                      </div>

                      {/* Associated Orders indicator */}
                      {associatedOrders.length > 0 && (
                        <div className="bg-emerald-50 border border-emerald-500/20 text-emerald-800 rounded-2xl px-3 py-1.5 text-[10px] font-extrabold flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                          <span>Verified buyer ({associatedOrders.length} order)</span>
                        </div>
                      )}
                    </div>

                    {/* Message Bubble Thread Container */}
                    <div className="flex-1 overflow-y-auto py-4 space-y-4 scrollbar-thin">
                      {activeProf.messages.map((m, mIdx) => {
                        const isDeveloperMsg = m.sender === 'developer';
                        return (
                          <div
                            key={m.id || mIdx}
                            className={`flex gap-3 max-w-[85%] ${isDeveloperMsg ? 'ml-auto flex-row-reverse text-right' : 'mr-auto text-left'}`}
                          >
                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-[10px] shrink-0 ${
                              isDeveloperMsg ? 'bg-orange-500 text-white' : 'bg-slate-800 text-white'
                            }`}>
                              {isDeveloperMsg ? 'DEV' : activeProf.name.slice(0, 1).toUpperCase()}
                            </div>
                            <div className="space-y-1">
                              <div className={`rounded-2xl p-3.5 text-xs ${
                                isDeveloperMsg
                                  ? 'bg-slate-900 text-white rounded-tr-sm shadow-md'
                                  : 'bg-slate-100 text-slate-800 rounded-tl-sm border border-slate-200/50'
                              }`}>
                                <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
                                
                                {m.imageUrl && (
                                  <div className="mt-2.5 rounded-xl overflow-hidden border border-slate-200/60 max-w-xs bg-white p-1 shadow-sm">
                                    <img src={m.imageUrl} alt="Attached layout" className="w-full h-auto max-h-48 object-contain" />
                                    <div className="bg-slate-50 text-[8px] text-slate-400 py-1 px-1.5 font-mono text-center border-t border-slate-100">
                                      Screenshot/Blueprint Attachment
                                    </div>
                                  </div>
                                )}
                              </div>
                              <span className="text-[8px] text-slate-400 block px-1">{m.timestamp}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Developer Image Attachment Preview */}
                    {devReplyImageBase64 && (
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <img src={devReplyImageBase64} alt="Dev upload preview" className="w-10 h-10 object-cover rounded-lg border border-slate-300" />
                          <span className="text-[10px] font-bold text-slate-700">Drawing/Blueprint attached</span>
                        </div>
                        <button
                          onClick={() => setDevReplyImageBase64(null)}
                          className="text-red-500 hover:text-red-700 text-xs font-bold cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}

                    {/* Presets suggestions row */}
                    <div className="flex flex-wrap gap-1.5 pb-3">
                      {[
                        'Hello! I reviewed your request. Can you send the precise canvas wrap logo width?',
                        'Payment received successfully. We are putting your stall frame into steel welding today!',
                        'Your foldable market stall has been hand-welded, quality-checked and dispatched to DHL.',
                        'Let us schedule a quick call to map out your outdoor weekly market structural constraints.'
                      ].map((preset, pIdx) => (
                        <button
                          key={pIdx}
                          onClick={() => handleSendDeveloperMessage(preset)}
                          className="text-[9px] bg-slate-100 hover:bg-orange-50 text-slate-600 hover:text-orange-700 font-bold px-2.5 py-1 rounded-full border border-slate-200 transition-all cursor-pointer truncate max-w-[200px]"
                          title={preset}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>

                    {/* Message input area */}
                    <div className="flex gap-2.5 items-end flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => devFileRef.current?.click()}
                        className="w-11 h-11 bg-slate-100 hover:bg-orange-50 hover:text-orange-600 rounded-2xl flex items-center justify-center border border-slate-200 shrink-0 cursor-pointer"
                        title="Upload reference blueprint / design drawing"
                      >
                        <Icon icon="solar:gallery-linear" className="text-xl" />
                      </button>
                      <input
                        type="file"
                        ref={devFileRef}
                        accept="image/*"
                        onChange={handleDevReplyImageUpload}
                        className="hidden"
                      />

                      <div className="relative flex-1">
                        <input
                          type="text"
                          value={devReplyText}
                          onChange={(e) => setDevReplyText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleSendDeveloperMessage();
                            }
                          }}
                          placeholder="Reply to customer support channel..."
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs focus:outline-none focus:border-orange-500 font-sans"
                        />
                        <button
                          onClick={() => handleSendDeveloperMessage()}
                          className="absolute right-2 top-1.5 w-8 h-8 rounded-xl bg-orange-500 hover:bg-orange-600 text-white flex items-center justify-center transition-all cursor-pointer"
                        >
                          <Icon icon="solar:arrow-up-linear" className="text-sm font-bold" />
                        </button>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {/* 6. INDIVIDUAL ORDER LIGHTBOX MODAL */}
        {selectedOrder && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-[2.5rem] max-w-2xl w-full p-8 md:p-10 shadow-2xl relative text-left text-slate-900 flex flex-col justify-between max-h-[90vh]">
              
              {/* Receipt Header */}
              <div className="flex justify-between items-start pb-5 border-b border-slate-100 flex-shrink-0">
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">
                    Receipt Invoice details
                  </span>
                  <h3 className="text-xl font-manrope font-extrabold text-slate-950 mt-1">
                    Order {selectedOrder.id}
                  </h3>
                  <span className="text-xs text-slate-400">{selectedOrder.date}</span>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-500 hover:bg-orange-500 hover:text-white transition-all font-bold cursor-pointer"
                >
                  ×
                </button>
              </div>

              {/* Receipt Content - Scrollable */}
              <div className="flex-grow overflow-y-auto py-6 space-y-6 pr-2 no-scrollbar">
                
                {/* Customer Information Grid */}
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1 bg-slate-50 p-4 rounded-2xl">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Customer Details</span>
                    <span className="font-bold text-slate-900 block mt-1">{selectedOrder.customerName}</span>
                    <span className="text-slate-500 block">{selectedOrder.customerEmail}</span>
                  </div>
                  <div className="space-y-1 bg-slate-50 p-4 rounded-2xl">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Shipping Address</span>
                    <span className="text-slate-600 block mt-1 leading-normal">
                      {selectedOrder.customerAddress}, {selectedOrder.customerPostal} {selectedOrder.customerCity}
                    </span>
                  </div>
                </div>

                {/* Ordered Items list */}
                <div className="space-y-3">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Ordered Items</span>
                  <div className="space-y-2 border border-slate-100 rounded-2xl p-4">
                    {selectedOrder.items.map((item) => (
                      <div key={item.id} className="flex justify-between items-center text-xs">
                        <div>
                          <span className="font-bold text-slate-900 block">{item.name} x {item.quantity}</span>
                          <span className="text-[10px] text-slate-400">{item.profile} • {item.finish}</span>
                        </div>
                        <span className="font-bold text-slate-900">€{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                    <div className="border-t border-slate-100 pt-3 mt-3 text-xs space-y-1.5">
                      <div className="flex justify-between text-slate-500">
                        <span>Subtotal</span>
                        <span>€{selectedOrder.subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>Shipping</span>
                        <span>{selectedOrder.shipping === 0 ? 'Free' : `€${selectedOrder.shipping.toFixed(2)}`}</span>
                      </div>
                      <div className="flex justify-between text-slate-950 font-bold text-sm pt-1">
                        <span>Total Paid</span>
                        <span className="text-orange-600">€{selectedOrder.total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Manual Payment verification and lightbox */}
                {selectedOrder.paymentMethod === 'manual' && (
                  <div className="bg-orange-50/50 border border-orange-100 rounded-3xl p-5 space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-[10px] text-orange-800 font-extrabold uppercase tracking-wider block">
                          Manual Payment Verification Panel
                        </span>
                        <p className="text-xs text-slate-500 mt-1">
                          Review receipt file provided by buyer to certify bank wire credit.
                        </p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        selectedOrder.paymentStatus === 'approved' ? 'bg-emerald-500 text-white' :
                        selectedOrder.paymentStatus === 'rejected' ? 'bg-red-500 text-white' :
                        'bg-amber-500 text-white animate-pulse'
                      }`}>
                        {selectedOrder.paymentStatus.toUpperCase()}
                      </span>
                    </div>

                    {selectedOrder.paymentProofUrl ? (
                      <div className="space-y-2">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">Receipt Proof Image:</span>
                        <div className="w-full max-h-56 bg-white rounded-2xl overflow-hidden border border-slate-200 p-1">
                          <img
                            src={selectedOrder.paymentProofUrl}
                            alt="Receipt proof"
                            className="w-full h-full object-contain rounded-xl max-h-52"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="bg-white p-4 rounded-xl border border-slate-200 text-center text-xs text-slate-400">
                        No manual receipt proof uploaded yet.
                      </div>
                    )}

                    {selectedOrder.paymentStatus === 'proof_submitted' && (
                      <div className="flex gap-2.5 pt-2">
                        <button
                          onClick={() => handleVerifyOrderPayment(selectedOrder.id, 'approved')}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer transition-colors text-center"
                        >
                          Approve Payment & Email Receipt
                        </button>
                        <button
                          onClick={() => handleVerifyOrderPayment(selectedOrder.id, 'rejected')}
                          className="flex-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer transition-colors text-center"
                        >
                          Reject Proof
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Live Activity & Notifications history */}
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                    Automation and dispatch logs
                  </span>
                  <div className="bg-slate-900 text-slate-200 rounded-2xl p-4 font-mono text-[10px] space-y-1.5 border border-slate-800 shadow-inner">
                    {selectedOrder.notificationLogs.map((log, lidx) => (
                      <div key={lidx} className="flex items-start gap-1.5">
                        <span className="text-orange-500 font-bold">✔</span>
                        <span className="text-slate-300 leading-normal">{log}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Action Operations */}
              <div className="border-t border-slate-100 pt-5 flex flex-wrap gap-2 justify-between items-center flex-shrink-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 font-semibold">Change Build State:</span>
                  <select
                    value={selectedOrder.orderStatus}
                    onChange={(e) => handleUpdateOrderStatus(selectedOrder.id, e.target.value as any)}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700 focus:outline-none"
                  >
                    <option value="pending">Pending</option>
                    <option value="production">Production</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                  </select>
                </div>

                <div className="flex gap-2">
                  {/* Download Receipt / Print */}
                  <button
                    onClick={() => {
                      window.print();
                    }}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-4 py-2 rounded-xl cursor-pointer transition-all flex items-center gap-1.5"
                  >
                    <Icon icon="solar:printer-linear" />
                    <span>Print Invoice</span>
                  </button>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="bg-slate-950 hover:bg-orange-500 text-white text-xs font-bold px-5 py-2 rounded-xl cursor-pointer transition-all"
                  >
                    Close
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
