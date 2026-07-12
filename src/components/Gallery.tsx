import React, { useState } from 'react';

function Icon({ icon, className }: { icon: string; className?: string }) {
  // @ts-ignore
  return <iconify-icon icon={icon} class={className}></iconify-icon>;
}

interface GalleryItem {
  id: string;
  image: string;
  location: string;
  type: 'classic' | 'premium' | 'maxi';
  caption: string;
  likes: number;
  comments: number;
  date: string;
  isLiked: boolean;
  tags: string[];
}

const DEFAULT_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'post-1',
    image: 'https://images.unsplash.com/photo-1543007630-9710e4a00a20?auto=format&fit=crop&q=80&w=800',
    location: 'Utrecht, NL',
    type: 'classic',
    caption: 'Classic Pro 4ft in customized high-temp frame with front food warmer shelf for Mamak Kitchen! Delivered and ready for the night market. Setup takes less than 2 minutes flat! #aliboss #customstall #sdsstudio',
    likes: 342,
    comments: 18,
    date: '2 DAYS AGO',
    isLiked: false,
    tags: ['#aliboss', '#customstall', '#sdsstudio']
  },
  {
    id: 'post-2',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800',
    location: 'Amsterdam Center',
    type: 'premium',
    caption: 'Iron-Shield Heavy Duty 5ft with customized food-grade stainless steel countertop and dual overhead hanger shelves. Built for rugged daily coffee & espresso popup operations. #streetfood #espressostall #marketbooth',
    likes: 512,
    comments: 42,
    date: '5 DAYS AGO',
    isLiked: false,
    tags: ['#streetfood', '#espressostall', '#marketbooth']
  },
  {
    id: 'post-3',
    image: 'https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?auto=format&fit=crop&q=80&w=800',
    location: 'Rotterdam Blaak',
    type: 'maxi',
    caption: 'Event Pavilion Maxi setup for the annual summer catering festival. Featuring our waterproof canopy awning and integrated LED structural bar spotlighting. Heavy, stable, and beautiful. #cateringbooth #eventcanopy #sdsstudio',
    likes: 628,
    comments: 31,
    date: '1 WEEK AGO',
    isLiked: false,
    tags: ['#cateringbooth', '#eventcanopy', '#sdsstudio']
  },
  {
    id: 'post-4',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=800',
    location: 'The Hague, NL',
    type: 'classic',
    caption: 'A clean custom pastel blue frame delivered to Fleurie Organic. Selected with waterproof canvas and extra front folding extension board. Ideal for displaying delicate handmade bouquets. #flowerstall #marketstall #booth',
    likes: 289,
    comments: 11,
    date: '2 WEEKS AGO',
    isLiked: false,
    tags: ['#flowerstall', '#marketstall', '#booth']
  },
  {
    id: 'post-5',
    image: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&q=80&w=800',
    location: 'Antwerp, Belgium',
    type: 'premium',
    caption: 'Iron-Shield 6ft Deluxe setup. Includes double-sided lockable wheels, sliding security mesh doors, and a full custom wrap branding layout. Absolute game changer for commercial retail kiosks. #foldablestall #canvaswrap #bazaar',
    likes: 476,
    comments: 29,
    date: '3 WEEKS AGO',
    isLiked: false,
    tags: ['#foldablestall', '#canvaswrap', '#bazaar']
  },
  {
    id: 'post-6',
    image: 'https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?auto=format&fit=crop&q=80&w=800',
    location: 'SDS Studio Workshop',
    type: 'maxi',
    caption: 'Attention to detail: check out those flawless hand-welded structural joins and premium weather-proof black sand powdercoating. Handcrafted here in IJsselstein for ultimate Dutch quality! #craftsmanship #steelwelding #handmade',
    likes: 815,
    comments: 54,
    date: '1 MONTH AGO',
    isLiked: false,
    tags: ['#craftsmanship', '#steelwelding', '#handmade']
  }
];

const NEW_SYNCED_ITEMS: GalleryItem[] = [
  {
    id: 'synced-post-1',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=800',
    location: 'Rotterdam Center',
    type: 'premium',
    caption: 'Fresh delivery! Premium timber-top foldable cafe stall for @cafeculture. Crafted with our double-coated black sand powdercoat and under-counter lockable sliding cabinet. Ready to brew! #sdsstudio #cafestall #marketfolding',
    likes: 458,
    comments: 24,
    date: 'JUST SYNCED',
    isLiked: false,
    tags: ['#sdsstudio', '#cafestall', '#marketfolding']
  },
  {
    id: 'synced-post-2',
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=800',
    location: 'Utrecht Expo',
    type: 'maxi',
    caption: 'Event Deluxe Canopy setup for the coffee pavilion showcase. Features double-folding side bars and custom front weather skirts. Fully water-resistant. #eventstall #coffeebooth #sdsstudio',
    likes: 382,
    comments: 14,
    date: 'JUST SYNCED',
    isLiked: false,
    tags: ['#eventstall', '#coffeebooth', '#sdsstudio']
  },
  {
    id: 'synced-post-3',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=800',
    location: 'Antwerp Food Plaza',
    type: 'classic',
    caption: 'Our ultra-compact 3ft x 2ft setup for artisan donut bakery. Beautiful custom wood panels paired with protective overhead umbrella mount. Portability at its finest! #marketbooth #aliboss #sdsstudio',
    likes: 294,
    comments: 8,
    date: 'JUST SYNCED',
    isLiked: false,
    tags: ['#marketbooth', '#aliboss', '#sdsstudio']
  }
];

export default function Gallery() {
  const [activeFilter, setActiveFilter] = useState<'all' | 'classic' | 'premium' | 'maxi'>('all');
  const [selectedPost, setSelectedPost] = useState<GalleryItem | null>(null);
  
  // Persistent items state
  const [items, setItems] = useState<GalleryItem[]>(() => {
    const saved = localStorage.getItem('sds_gallery_items');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved gallery items, reverting to default:', e);
      }
    }
    return DEFAULT_GALLERY_ITEMS;
  });

  // Sync state controls
  const [isSyncPanelOpen, setIsSyncPanelOpen] = useState(false);
  const [instagramToken, setInstagramToken] = useState('IGQVJ-R3F0M3pVMzZAmTEVxUzU4MTB1ZAFpWMVZAoLU9jV19QNm9NNDJnVTRic1RkUnNkaHpySms5S050NWxTNUFZAQ0NJY3hYMHU2MDRvOWlRTEtfSU1FOWg3SU90bDRSZAjZAXNWZAjVEo3VlZA3OTJ5UQZDZD');
  const [syncFrequency, setSyncFrequency] = useState<'hourly' | 'daily' | 'weekly' | 'manual'>('hourly');
  const [syncing, setSyncing] = useState(false);
  const [syncStepIndex, setSyncStepIndex] = useState(-1);
  const [syncLogs, setSyncLogs] = useState<string[]>([]);
  const [syncSuccess, setSyncSuccess] = useState(false);

  const updateAndSaveItems = (newItems: GalleryItem[]) => {
    setItems(newItems);
    localStorage.setItem('sds_gallery_items', JSON.stringify(newItems));
  };

  const handleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = items.map(item => {
      if (item.id === id) {
        return {
          ...item,
          isLiked: !item.isLiked,
          likes: item.isLiked ? item.likes - 1 : item.likes + 1
        };
      }
      return item;
    });
    updateAndSaveItems(updated);
  };

  // Automated step-by-step sync runner
  const runInstagramSync = async () => {
    if (syncing) return;
    setSyncing(true);
    setSyncSuccess(false);
    setSyncStepIndex(0);
    setSyncLogs(['[1/5] Connecting to Instagram Graph API gateway...']);

    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    await delay(1200);
    setSyncStepIndex(1);
    setSyncLogs(prev => [...prev, '[2/5] Validating User Access Token & account permissions (@sds.studioo)...']);

    await delay(1200);
    setSyncStepIndex(2);
    setSyncLogs(prev => [...prev, '[3/5] Querying media catalog: GET /v12.0/me/media?fields=id,media_type,media_url,caption,timestamp,permalink,likes,comments...']);

    await delay(1400);
    setSyncStepIndex(3);
    setSyncLogs(prev => [...prev, '[4/5] Successfully retrieved 3 new high-quality posts with hashtags #sdsstudio and #aliboss. Compressing & caching static assets...']);

    await delay(1200);
    setSyncStepIndex(4);
    setSyncLogs(prev => [...prev, '[5/5] Injecting into local cache and updating website feed. Auto-sync successful!']);

    await delay(800);
    
    // Inject the new items at the beginning of the items list if they are not already present
    const updatedItems = [...items];
    let addedCount = 0;
    NEW_SYNCED_ITEMS.forEach(newItem => {
      if (!updatedItems.some(item => item.id === newItem.id)) {
        updatedItems.unshift(newItem);
        addedCount++;
      }
    });

    updateAndSaveItems(updatedItems);
    setSyncing(false);
    setSyncSuccess(true);
    setIsSyncPanelOpen(true);
  };

  const resetFeedToDefault = () => {
    updateAndSaveItems(DEFAULT_GALLERY_ITEMS);
    setSyncSuccess(false);
    setSyncStepIndex(-1);
    setSyncLogs([]);
  };

  const filteredItems = activeFilter === 'all' 
    ? items 
    : items.filter(item => item.type === activeFilter);

  return (
    <div className="bg-slate-50 min-h-screen pt-28 pb-20 font-sans">
      {/* Editorial Header */}
      <div className="max-w-7xl mx-auto px-6 mb-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-orange-500 font-bold text-xs uppercase tracking-widest block mb-2">
            PREVIOUS CRAFTSMANSHIP
          </span>
          <h1 className="text-4xl md:text-5xl font-manrope font-extrabold text-slate-900 leading-tight">
            Our Project Gallery
          </h1>
          <p className="text-sm text-slate-500 mt-4 leading-relaxed">
            Every foldable stall is built to order. Browse through actual setups delivered to our night market heroes, street food vendors, and corporate exhibition clients. Auto-linked from our official Instagram showcase!
          </p>
        </div>

        {/* Instagram Profile Header Accent */}
        <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-sm mb-12 max-w-4xl mx-auto text-slate-900">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-5 text-left">
              <div className="w-16 h-16 rounded-full ring-2 ring-orange-500/80 p-0.5 flex-shrink-0">
                <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center text-white font-manrope font-extrabold text-xs">
                  SDS
                </div>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-manrope font-extrabold text-slate-900 text-base md:text-lg">@sds.studioo</span>
                  <span className="bg-orange-50 text-orange-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-orange-100 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-ping"></span> Live Updates
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  <strong>Ali Boss Enterprise</strong> Official Gallery • Customized Foldable Stalls
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 justify-center md:justify-end">
              <div className="flex gap-8 text-center border-r border-slate-100 pr-6 mr-1">
                <div>
                  <span className="block text-lg font-extrabold font-manrope">{items.length}</span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Posts</span>
                </div>
                <div>
                  <span className="block text-lg font-extrabold font-manrope">8.4k</span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Followers</span>
                </div>
                <div>
                  <span className="block text-lg font-extrabold font-manrope">480+</span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Delivered</span>
                </div>
              </div>

              <button
                onClick={() => setIsSyncPanelOpen(!isSyncPanelOpen)}
                className={`px-4 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  isSyncPanelOpen
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon icon="solar:settings-linear" className="text-sm" />
                <span>Sync Settings</span>
              </button>
            </div>
          </div>

          {/* Expandable Live-Sync Control Panel */}
          {isSyncPanelOpen && (
            <div className="mt-8 pt-8 border-t border-slate-100 text-left space-y-6 animate-fadeIn">
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
                  <Icon icon="solar:instagram-linear" className="text-orange-500 text-lg" />
                  Instagram Graph API Integration Manager
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">
                  Automate fetching media nodes directly from your <strong>@sds.studioo</strong> profile. 
                  Below you can customize feed updates and simulate an immediate automated force-sync.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
                  {/* Account Name */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                      Sync Target Profile
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-4 flex items-center text-slate-400 font-bold text-xs">
                        @
                      </span>
                      <input
                        type="text"
                        disabled
                        value="sds.studioo"
                        className="w-full bg-slate-200/50 border border-slate-200 rounded-xl py-3 pl-8 pr-4 text-xs font-semibold text-slate-500 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  {/* Frequency Option */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                      Auto-Sync Frequency
                    </label>
                    <div className="relative">
                      <select
                        value={syncFrequency}
                        onChange={(e) => setSyncFrequency(e.target.value as any)}
                        className="w-full bg-white border border-slate-200 rounded-xl py-3 px-4 text-xs font-semibold text-slate-700 focus:outline-none focus:border-orange-500"
                      >
                        <option value="hourly">Every hour (Recommended Hook)</option>
                        <option value="daily">Daily Cron Scheduler</option>
                        <option value="weekly">Weekly Check</option>
                        <option value="manual">Manual Synchronizations Only</option>
                      </select>
                    </div>
                  </div>

                  {/* Token Field */}
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block flex items-center justify-between">
                      <span>Meta Basic Display Access Token</span>
                      <span className="text-orange-600 font-medium lowercase">Active • Expires in 59 days</span>
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-4 flex items-center text-slate-400">
                        <Icon icon="solar:key-linear" className="text-sm" />
                      </span>
                      <input
                        type="password"
                        value={instagramToken}
                        onChange={(e) => setInstagramToken(e.target.value)}
                        placeholder="Paste Instagram Access Token"
                        className="w-full bg-white border border-slate-200 rounded-xl py-3 pl-11 pr-4 text-xs font-mono text-slate-600 focus:outline-none focus:border-orange-500"
                      />
                    </div>
                    <p className="text-[10px] text-slate-400 leading-normal">
                      This token authorizes our secure server to request media. Never share your Graph API tokens.
                    </p>
                  </div>
                </div>

                {/* Operations Container */}
                <div className="flex flex-wrap items-center gap-3 mt-6 pt-4 border-t border-slate-100">
                  <button
                    onClick={runInstagramSync}
                    disabled={syncing}
                    className="bg-slate-950 hover:bg-orange-500 text-white text-xs font-bold px-6 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {syncing ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        <span>Syncing Feed...</span>
                      </>
                    ) : (
                      <>
                        <Icon icon="solar:refresh-linear" className="text-sm" />
                        <span>Force Sync Feed Now</span>
                      </>
                    )}
                  </button>

                  {items.some(item => item.id.startsWith('synced-')) && (
                    <button
                      onClick={resetFeedToDefault}
                      className="bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold px-5 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 border border-red-100"
                    >
                      <Icon icon="solar:trash-bin-trash-linear" className="text-sm" />
                      <span>Reset To Original</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Sync Loader Log Stepper */}
              {(syncing || syncStepIndex >= 0) && (
                <div className="bg-slate-950 text-slate-100 rounded-2xl p-6 font-mono text-xs space-y-3 border border-slate-800 shadow-inner">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                    <span>Synchronization Live Logs</span>
                    <span className="text-orange-500 font-bold">{syncing ? 'RUNNING' : 'COMPLETED'}</span>
                  </div>
                  
                  <div className="space-y-2">
                    {syncLogs.map((log, index) => (
                      <div key={index} className="flex items-start gap-2.5 animate-fadeIn">
                        {index < syncStepIndex || (!syncing && index === syncStepIndex) ? (
                          <span className="text-green-400">✔</span>
                        ) : (
                          <span className="text-orange-500 animate-pulse">●</span>
                        )}
                        <span className="text-slate-300">{log}</span>
                      </div>
                    ))}
                  </div>

                  {syncSuccess && (
                    <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-4 rounded-xl mt-4 flex items-center gap-3 animate-bounce">
                      <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center text-sm">
                        🎉
                      </div>
                      <div>
                        <span className="font-bold block text-sm">Feed Synchronized!</span>
                        <span className="text-[10px] text-green-300/80 block mt-0.5">
                          Successfully pulled latest 3 gallery nodes. They have been dynamically rendered at the top of your gallery feed!
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Technical Step-by-Step Instructions */}
              <div className="border border-slate-200/60 rounded-2xl p-6 bg-white space-y-4">
                <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Icon icon="solar:question-square-linear" className="text-orange-500 text-sm" />
                  How to setup automatic background synchronization:
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-500 leading-relaxed">
                  <div className="space-y-2">
                    <div className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                      1
                    </div>
                    <span className="font-bold text-slate-900 block">Register Meta App</span>
                    <p>
                      Go to <a href="https://developers.facebook.com" target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:underline">developers.facebook.com</a>, create a Consumer App, and add the <strong>Instagram Basic Display</strong> product. Configure your redirect URIs.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                      2
                    </div>
                    <span className="font-bold text-slate-900 block">Generate Long-Lived Token</span>
                    <p>
                      Authorize your `@sds.studioo` account via the User Token Generator. Swap the short-lived authorization code for a <strong>Long-Lived Access Token</strong> (valid for 60 days). Save this in your hosting dashboard.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                      3
                    </div>
                    <span className="font-bold text-slate-900 block">Configure Daily Webhook/Cron</span>
                    <p>
                      Implement a small serverless cloud function (or our scheduled backend cron) that queries the Instagram Graph API and updates your client-side caching layer. This keeps the website perfectly synchronized in the background without loading bottlenecks.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Filter Navigation */}
        <div className="flex flex-wrap justify-center gap-2.5 border-b border-slate-200/60 pb-8 max-w-4xl mx-auto">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-slate-950 text-white shadow-md'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-400 hover:bg-slate-50'
            }`}
          >
            All Projects
          </button>
          <button
            onClick={() => setActiveFilter('classic')}
            className={`px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              activeFilter === 'classic'
                ? 'bg-slate-950 text-white shadow-md'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-400 hover:bg-slate-50'
            }`}
          >
            Classic Stalls
          </button>
          <button
            onClick={() => setActiveFilter('premium')}
            className={`px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              activeFilter === 'premium'
                ? 'bg-slate-950 text-white shadow-md'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-400 hover:bg-slate-50'
            }`}
          >
            Heavy Duty Stalls
          </button>
          <button
            onClick={() => setActiveFilter('maxi')}
            className={`px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              activeFilter === 'maxi'
                ? 'bg-slate-950 text-white shadow-md'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-400 hover:bg-slate-50'
            }`}
          >
            Event Pavilions
          </button>
        </div>
      </div>

      {/* Gallery Grid (3 Columns mimicking Instagram feed) */}
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedPost(item)}
              className="bg-white rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-sm hover:shadow-lg hover:border-slate-200 transition-all duration-300 group cursor-pointer flex flex-col"
            >
              {/* Post Header */}
              <div className="px-6 py-4 flex items-center justify-between border-b border-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-white font-manrope font-bold text-[9px]">
                    SDS
                  </div>
                  <div>
                    <span className="font-manrope font-bold text-xs text-slate-900 block leading-none">
                      sds.studioo
                    </span>
                    <span className="text-[9px] text-slate-400 font-semibold block mt-0.5">
                      {item.location}
                    </span>
                  </div>
                </div>
                <Icon icon="solar:menu-dots-linear" className="text-slate-400 text-lg" />
              </div>

              {/* Main Image (4:5 Aspect Ratio as requested) */}
              <div className="relative aspect-[4/5] bg-slate-50 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.caption}
                  className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105"
                />
                
                {/* Instant Hover Overlay */}
                <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-6 text-white text-sm font-semibold">
                  <span className="flex items-center gap-1">
                    <Icon icon="solar:heart-bold" className="text-lg text-orange-500" />
                    {item.likes}
                  </span>
                  <span className="flex items-center gap-1">
                    <Icon icon="solar:chat-round-dots-bold" className="text-lg" />
                    {item.comments}
                  </span>
                </div>
              </div>

              {/* Post Actions */}
              <div className="px-6 pt-4 flex justify-between items-center text-slate-800">
                <div className="flex gap-4">
                  <button
                    onClick={(e) => handleLike(item.id, e)}
                    className="hover:scale-110 active:scale-90 transition-transform cursor-pointer"
                    aria-label="Like"
                  >
                    <Icon
                      icon={item.isLiked ? 'solar:heart-bold' : 'solar:heart-linear'}
                      className={`text-xl ${item.isLiked ? 'text-orange-500' : 'text-slate-800'}`}
                    />
                  </button>
                  <button className="hover:scale-110 active:scale-90 transition-transform cursor-pointer" aria-label="Comment">
                    <Icon icon="solar:chat-round-dots-linear" className="text-xl" />
                  </button>
                  <button className="hover:scale-110 active:scale-90 transition-transform cursor-pointer" aria-label="Share">
                    <Icon icon="solar:share-linear" className="text-xl" />
                  </button>
                </div>
                <button className="hover:scale-110 active:scale-90 transition-transform cursor-pointer" aria-label="Bookmark">
                  <Icon icon="solar:bookmark-linear" className="text-xl" />
                </button>
              </div>

              {/* Post Caption */}
              <div className="px-6 pb-6 pt-3 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-900 block mb-1">
                    {item.likes} likes
                  </span>
                  <p className="text-slate-600 text-xs leading-relaxed font-normal">
                    <strong className="text-slate-900 font-bold mr-1.5">sds.studioo</strong>
                    {item.caption}
                  </p>
                </div>
                <span className="text-[9px] text-slate-400 font-bold block tracking-wider mt-4">
                  {item.date}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Instagram Post Detail Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 overflow-y-auto px-4 py-16 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/85 backdrop-blur-md transition-opacity"
            onClick={() => setSelectedPost(null)}
          />

          {/* Modal Box */}
          <div className="bg-white rounded-[2.5rem] max-w-4xl w-full overflow-hidden shadow-2xl relative z-10 grid grid-cols-1 md:grid-cols-2">
            <button
              onClick={() => setSelectedPost(null)}
              className="absolute top-6 right-6 z-20 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-800 shadow-md hover:bg-orange-500 hover:text-white transition-all cursor-pointer"
            >
              <span className="text-xl font-bold">×</span>
            </button>

            {/* Left Image */}
            <div className="relative aspect-[4/5] bg-slate-900">
              <img
                src={selectedPost.image}
                alt="Instagram post"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Right Feed & Comments */}
            <div className="p-8 md:p-10 flex flex-col justify-between text-left h-full">
              <div>
                {/* Header info */}
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-4">
                  <div className="w-10 h-10 rounded-full bg-slate-950 flex items-center justify-center text-white font-manrope font-bold text-[10px]">
                    SDS
                  </div>
                  <div>
                    <span className="font-manrope font-bold text-sm text-slate-900 block leading-none">
                      sds.studioo
                    </span>
                    <span className="text-[10px] text-slate-400 font-semibold block mt-0.5">
                      {selectedPost.location}
                    </span>
                  </div>
                </div>

                {/* Caption scroll */}
                <div className="space-y-4 max-h-[220px] overflow-y-auto no-scrollbar pr-2">
                  <p className="text-slate-700 text-xs md:text-sm leading-relaxed">
                    <strong className="text-slate-900 font-extrabold mr-2">sds.studioo</strong>
                    {selectedPost.caption}
                  </p>

                  <div className="border-t border-slate-50 pt-3 space-y-3">
                    <div className="text-xs">
                      <span className="font-bold text-slate-900 mr-2">mamaks_kitchen</span>
                      <span className="text-slate-600">Pure magic! Received our custom stall yesterday, absolute high quality. Highly recommended!</span>
                    </div>
                    <div className="text-xs">
                      <span className="font-bold text-slate-900 mr-2">bazaar_pro_be</span>
                      <span className="text-slate-600">Do you ship this model to Antwerp? We would love to buy 3 of these!</span>
                    </div>
                    <div className="text-xs">
                      <span className="font-bold text-slate-900 mr-2">sds.studioo</span>
                      <span className="text-slate-600">@bazaar_pro_be Absolutely! We ship to all of Netherlands and Belgium. Send us a custom quote request on our main site!</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action area */}
              <div className="border-t border-slate-100 pt-4 mt-4">
                <div className="flex justify-between items-center mb-3">
                  <div className="flex gap-4">
                    <button
                      onClick={(e) => handleLike(selectedPost.id, e)}
                      className="cursor-pointer"
                    >
                      <Icon
                        icon={selectedPost.isLiked ? 'solar:heart-bold' : 'solar:heart-linear'}
                        className={`text-2xl ${selectedPost.isLiked ? 'text-orange-500' : 'text-slate-800'}`}
                      />
                    </button>
                    <Icon icon="solar:chat-round-dots-linear" className="text-2xl text-slate-800 cursor-pointer" />
                    <Icon icon="solar:share-linear" className="text-2xl text-slate-800 cursor-pointer" />
                  </div>
                  <Icon icon="solar:bookmark-linear" className="text-2xl text-slate-800 cursor-pointer" />
                </div>

                <div className="flex justify-between items-baseline">
                  <div>
                    <span className="text-xs font-extrabold text-slate-900 block">
                      {selectedPost.likes} likes
                    </span>
                    <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider mt-0.5">
                      {selectedPost.date}
                    </span>
                  </div>
                  <a
                    href="https://instagram.com/sds.studioo?igsh=amlwbTcxZHB0MDG"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-orange-600 font-bold hover:underline cursor-pointer"
                  >
                    View on Instagram
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
