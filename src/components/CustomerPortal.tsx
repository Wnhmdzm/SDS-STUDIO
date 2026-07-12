import React, { useState, useEffect, useRef } from 'react';
import { SupportProfile, SupportMessage, Order } from '../types';

interface CustomerPortalProps {
  userEmail: string | null;
  isLoggedIn: boolean;
  orders: Order[];
  onToast: (msg: string) => void;
  onOpenLogin: () => void;
  showDevMenu?: boolean;
  onToggleDevMenu?: (val: boolean) => void;
}

function Icon({ icon, className, style }: { icon: string; className?: string; style?: React.CSSProperties }) {
  // @ts-ignore
  return <iconify-icon icon={icon} class={className} style={style}></iconify-icon>;
}

export default function CustomerPortal({
  userEmail,
  isLoggedIn,
  orders,
  onToast,
  onOpenLogin,
  showDevMenu = false,
  onToggleDevMenu,
}: CustomerPortalProps) {
  // Support Profiles State
  const [profiles, setProfiles] = useState<SupportProfile[]>(() => {
    const saved = localStorage.getItem('sds_support_profiles');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed parsing support profiles', e);
      }
    }
    // Seed initial support profiles to make the experience rich out of the box
    return [
      {
        email: 'wanahmadzaimwr@gmail.com',
        name: 'Ahmad Al-Hadi',
        createdAt: '2026-07-11 09:00',
        phone: '+60 12 345 6789',
        company: 'Al-Hadi Fruit Emporium',
        address: 'Plot 12, Lorong Utama 4',
        city: 'Kuala Lumpur',
        postcode: '56000',
        country: 'Malaysia',
        messages: [
          {
            id: 'init-msg-1',
            sender: 'developer',
            text: 'Hello Ahmad! Welcome to SDS Studio Customer Care. I see your Classic Pro order is in the production queue. Let me know if you want to customize your canopy color or have the Ali Boss branding custom-wrapped on the aluminum rails!',
            timestamp: '11 Jul, 09:02'
          },
          {
            id: 'init-msg-2',
            sender: 'customer',
            text: 'Hi there! I am excited about the stall. I am preparing a sketch of our logo wrap to upload.',
            timestamp: '11 Jul, 09:15'
          }
        ]
      },
      {
        email: 'brent@vanderberg.be',
        name: 'Brent Van der Berg',
        createdAt: '2026-07-10 14:20',
        phone: '+32 2 555 12 34',
        company: 'Van der Berg Markets',
        address: 'Avenue de la Couronne 145',
        city: 'Brussels',
        postcode: '1050',
        country: 'Belgium',
        messages: [
          {
            id: 'init-brent-1',
            sender: 'developer',
            text: 'Hello Brent! We received your custom quote inquiry for the 3m x 2m heavy-duty steel profile. Is this for the outdoor fruit market or indoor venue?',
            timestamp: '10 Jul, 14:30'
          },
          {
            id: 'init-brent-2',
            sender: 'customer',
            text: 'It is for the outdoor weekly market in Brussels. I need strong wind anchorage hooks attached to the structural feet.',
            timestamp: '10 Jul, 14:55'
          },
          {
            id: 'init-brent-3',
            sender: 'developer',
            text: 'Excellent. Our heavy-duty steel feet are pre-drilled with 12mm peg holes for anchor pegs, and we pack free concrete-bag hook straps. I have noted this on your profile.',
            timestamp: '10 Jul, 15:10'
          }
        ]
      }
    ];
  });

  // Current active profile email
  const [activeEmail, setActiveEmail] = useState<string>(() => {
    return userEmail || 'wanahmadzaimwr@gmail.com';
  });

  // Sidebar settings panel visibility (by default hidden, expandable)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Editable Profile Form states
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCompany, setEditCompany] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editPostcode, setEditPostcode] = useState('');
  const [editCountry, setEditCountry] = useState('');

  // Forms states
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileEmail, setNewProfileEmail] = useState('');
  const [isCreatingProfile, setIsCreatingProfile] = useState(false);

  // Chat message input states
  const [typedMessage, setTypedMessage] = useState('');
  const [selectedImageBase64, setSelectedImageBase64] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Scroll lock when side drawer details are open
  useEffect(() => {
    if (isSidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isSidebarOpen]);

  // Synchronize active email with logged in user if changed
  useEffect(() => {
    if (isLoggedIn && userEmail) {
      setActiveEmail(userEmail);
      // Ensure the logged in user has a support profile created
      setProfiles(prev => {
        const exists = prev.some(p => p.email.toLowerCase() === userEmail.toLowerCase());
        if (!exists) {
          const newProf: SupportProfile = {
            email: userEmail,
            name: userEmail.split('@')[0].replace(/[^a-zA-Z]/g, ' '),
            createdAt: new Date().toLocaleDateString('en-GB') + ' ' + new Date().toTimeString().slice(0, 5),
            phone: '',
            company: '',
            address: '',
            city: '',
            postcode: '',
            country: '',
            messages: [
              {
                id: 'autogen-' + Date.now(),
                sender: 'developer',
                text: `Hi there! Thanks for logging in with ${userEmail}. How can I assist you with your folding stall assembly, canvas specifications, or bespoke logistics today?`,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              }
            ]
          };
          const updated = [...prev, newProf];
          localStorage.setItem('sds_support_profiles', JSON.stringify(updated));
          return updated;
        }
        return prev;
      });
    }
  }, [userEmail, isLoggedIn]);

  // Persist profiles to local storage
  const saveProfilesToStorage = (updatedProfiles: SupportProfile[]) => {
    setProfiles(updatedProfiles);
    localStorage.setItem('sds_support_profiles', JSON.stringify(updatedProfiles));
  };

  // Find active profile
  const activeProfile = profiles.find(p => p.email.toLowerCase() === activeEmail.toLowerCase()) || profiles[0];

  // Initialize editing form states when active profile changes
  useEffect(() => {
    if (activeProfile) {
      setEditName(activeProfile.name || '');
      setEditEmail(activeProfile.email || '');
      setEditPhone(activeProfile.phone || '');
      setEditCompany(activeProfile.company || '');
      setEditAddress(activeProfile.address || '');
      setEditCity(activeProfile.city || '');
      setEditPostcode(activeProfile.postcode || '');
      setEditCountry(activeProfile.country || '');
    }
  }, [activeProfile?.email, profiles]);

  // Handle saving profile changes
  const handleSaveProfileChanges = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim() || !editEmail.trim()) {
      onToast('Full Name and Email address are required.');
      return;
    }

    const updated = profiles.map(p => {
      if (p.email.toLowerCase() === activeProfile.email.toLowerCase()) {
        return {
          ...p,
          name: editName.trim(),
          email: editEmail.trim().toLowerCase(),
          phone: editPhone.trim(),
          company: editCompany.trim(),
          address: editAddress.trim(),
          city: editCity.trim(),
          postcode: editPostcode.trim(),
          country: editCountry.trim()
        };
      }
      return p;
    });

    const newEmail = editEmail.trim().toLowerCase();
    saveProfilesToStorage(updated);
    if (activeProfile.email.toLowerCase() !== newEmail) {
      setActiveEmail(newEmail);
    }
    setIsSidebarOpen(false); // hide menu
    onToast('Your support profile settings and delivery details are synchronized!');
  };

  // Scroll to bottom of chat
  const scrollToBottom = () => {
    setTimeout(() => {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeEmail, profiles]);

  // List of active orders for the currently selected customer email
  const clientOrders = orders.filter(
    o => o.customerEmail.toLowerCase() === (activeProfile?.email || '').toLowerCase()
  );

  // Handle Profile Creation
  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfileName || !newProfileEmail) {
      onToast('Please fill in both name and email.');
      return;
    }
    const emailLower = newProfileEmail.trim().toLowerCase();
    const exists = profiles.some(p => p.email.toLowerCase() === emailLower);
    if (exists) {
      onToast('Profile with this email already exists! Switched to it.');
      setActiveEmail(emailLower);
      setIsCreatingProfile(false);
      return;
    }

    const newProf: SupportProfile = {
      email: emailLower,
      name: newProfileName.trim(),
      createdAt: new Date().toLocaleDateString('en-GB') + ' ' + new Date().toTimeString().slice(0, 5),
      messages: [
        {
          id: 'gen-' + Date.now(),
          sender: 'developer',
          text: `Hi ${newProfileName.trim()}! Thanks for opening a new support profile. Please let me know how I can help you with your modular business booth or transport bags!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]
    };

    const updated = [...profiles, newProf];
    saveProfilesToStorage(updated);
    setActiveEmail(emailLower);
    setNewProfileName('');
    setNewProfileEmail('');
    setIsCreatingProfile(false);
    onToast(`New profile for ${newProf.name} initialized!`);
  };

  // Handle Image Conversion to Base64
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        onToast('Image size should be below 2MB to ensure smooth local storage persistence.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImageBase64(reader.result as string);
        onToast('Image successfully attached to message!');
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle sending message
  const handleSendMessage = (textToSend?: string) => {
    const text = textToSend !== undefined ? textToSend : typedMessage;
    if (!text.trim() && !selectedImageBase64) return;

    if (!activeProfile) {
      onToast('No active support profile found. Please register or select a profile.');
      return;
    }

    const now = new Date();
    const timestampStr = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ', ' + now.toTimeString().slice(0, 5);

    const newMessage: SupportMessage = {
      id: 'msg-' + Date.now(),
      sender: 'customer',
      text: text.trim(),
      imageUrl: selectedImageBase64 || undefined,
      timestamp: timestampStr,
    };

    const updatedProfiles = profiles.map(p => {
      if (p.email.toLowerCase() === activeProfile.email.toLowerCase()) {
        return {
          ...p,
          messages: [...p.messages, newMessage],
        };
      }
      return p;
    });

    saveProfilesToStorage(updatedProfiles);
    setTypedMessage('');
    setSelectedImageBase64(null);
    if (fileInputRef.current) fileInputRef.current.value = '';

    onToast('Message sent to developer console!');

    // Trigger developer auto-response preview after 3 seconds for delightful immersion
    setTimeout(() => {
      setProfiles(currentProfiles => {
        const latestProfile = currentProfiles.find(p => p.email.toLowerCase() === activeProfile.email.toLowerCase());
        if (!latestProfile) return currentProfiles;

        // Only reply if the last message was indeed from customer to avoid infinite loops
        const lastMsg = latestProfile.messages[latestProfile.messages.length - 1];
        if (lastMsg && lastMsg.sender === 'customer') {
          const autoReply: SupportMessage = {
            id: 'reply-' + Date.now(),
            sender: 'developer',
            text: `[SDS Developer Automated Response] Thank you for your inquiry: "${lastMsg.text.slice(0, 40)}${lastMsg.text.length > 40 ? '...' : ''}". I am currently at the welding desk. I will review this log on my Dev Console shortly. Let me know if you have specific sizing details!`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
          const nextProfiles = currentProfiles.map(p => {
            if (p.email.toLowerCase() === activeProfile.email.toLowerCase()) {
              return { ...p, messages: [...p.messages, autoReply] };
            }
            return p;
          });
          localStorage.setItem('sds_support_profiles', JSON.stringify(nextProfiles));
          return nextProfiles;
        }
        return currentProfiles;
      });
    }, 2800);
  };

  // Suggestion templates click
  const handleSuggestionClick = (text: string) => {
    handleSendMessage(text);
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10 px-4 md:px-8 font-sans text-slate-800 text-left">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Portal Hero Section */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-orange-950 text-white rounded-[2.5rem] p-8 md:p-12 relative overflow-hidden shadow-lg border border-slate-800">
          <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-[100px] pointer-events-none"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-3 max-w-2xl">
              <span className="bg-orange-500 text-white font-sans text-[10px] font-extrabold uppercase tracking-widest px-3.5 py-1 rounded-full border border-orange-400/20">
                SDS Client Care Center
              </span>
              <h1 className="text-3xl md:text-4xl font-manrope font-extrabold tracking-tight leading-tight">
                Your Foldable Business Booth Portal
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed font-light">
                Connect directly with the structural fabrication workshop, review live weld stages for your customized orders, upload layout blueprints, and manage your buyer profiles.
              </p>
            </div>

            {/* Profile Picker & Quick Switcher */}
            <div className="bg-white/10 backdrop-blur-md p-5 rounded-3xl border border-white/10 space-y-3.5 w-full md:w-80">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-orange-200 font-extrabold uppercase tracking-wider block">
                  Support Profile
                </span>
                <button
                  onClick={() => setIsCreatingProfile(!isCreatingProfile)}
                  className="text-[10px] text-white hover:text-orange-400 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Icon icon="solar:user-plus-linear" />
                  <span>{isCreatingProfile ? 'Cancel' : 'New Profile'}</span>
                </button>
              </div>

              {isCreatingProfile ? (
                <form onSubmit={handleCreateProfile} className="space-y-2">
                  <input
                    type="text"
                    required
                    placeholder="Your Name (e.g., Ali Boss)"
                    value={newProfileName}
                    onChange={(e) => setNewProfileName(e.target.value)}
                    className="w-full bg-black/30 border border-white/20 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-orange-500"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Your Email (e.g., ali@boss.com)"
                    value={newProfileEmail}
                    onChange={(e) => setNewProfileEmail(e.target.value)}
                    className="w-full bg-black/30 border border-white/20 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-orange-500"
                  />
                  <button
                    type="submit"
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold py-2 rounded-xl transition-all cursor-pointer"
                  >
                    Create & Switch
                  </button>
                </form>
              ) : (
                <div className="space-y-2.5">
                  <div className="relative">
                    <select
                      value={activeEmail}
                      onChange={(e) => setActiveEmail(e.target.value)}
                      className="w-full bg-black/40 border border-white/20 rounded-2xl px-3.5 py-2.5 text-xs text-white font-semibold focus:outline-none focus:border-orange-500 cursor-pointer appearance-none"
                    >
                      {profiles.map((p, idx) => (
                        <option key={idx} value={p.email} className="bg-slate-900 text-white">
                          {p.name} ({p.email})
                        </option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-3.5 flex items-center pointer-events-none text-white/60">
                      <Icon icon="solar:alt-arrow-down-linear" className="text-xs" />
                    </div>
                  </div>
                  
                  {activeProfile && (
                    <div className="text-[10px] text-slate-300 leading-snug">
                      <span className="font-bold text-white block truncate">{activeProfile.name}</span>
                      <span className="text-slate-400">Created: {activeProfile.createdAt}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Collapsible & Retractable Menu Bar (By Default Hidden Details, Expandable) */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-4 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 animate-fadeIn">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="w-10 h-10 rounded-2xl bg-orange-500/10 text-orange-600 flex items-center justify-center shrink-0">
              <Icon icon="solar:user-rounded-bold-duotone" className="text-xl" />
            </div>
            <div className="overflow-hidden">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black text-slate-900 truncate">
                  {activeProfile?.name || 'Loading Name...'}
                </span>
                {activeProfile?.company && (
                  <span className="bg-orange-50 text-orange-700 text-[9px] font-bold px-2 py-0.5 rounded-md border border-orange-200/50">
                    {activeProfile.company}
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                {activeProfile?.email} • {activeProfile?.phone || 'No phone registered'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="bg-slate-900 hover:bg-orange-600 hover:text-white text-white text-[11px] font-extrabold px-4.5 py-2.5 rounded-2xl transition-all cursor-pointer flex items-center gap-2"
            >
              <Icon icon="solar:pen-new-square-linear" className="text-sm" />
              <span>Edit Profile Details</span>
            </button>
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-extrabold px-4.5 py-2.5 rounded-2xl transition-all cursor-pointer flex items-center gap-2"
            >
              <Icon icon="solar:document-text-linear" className="text-sm" />
              <span>{isSidebarOpen ? 'Hide Details' : 'Expand Details'}</span>
            </button>
          </div>
        </div>

        {/* Retractable Collapsible Profile Drawer */}
        {isSidebarOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <div
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
              onClick={() => setIsSidebarOpen(false)}
            />
            <div className="relative w-full max-w-lg bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col justify-between z-10 animate-slideLeft overflow-y-auto text-left">
              
              {/* Drawer Header */}
              <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
                    <Icon icon="solar:settings-bold" className="text-lg" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Customer Profile Settings</h3>
                    <p className="text-[11px] text-slate-400">Edit personal and warehouse delivery details.</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 flex items-center justify-center cursor-pointer transition-all"
                >
                  <Icon icon="solar:close-circle-linear" className="text-lg" />
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleSaveProfileChanges} className="flex-1 p-6 space-y-6 overflow-y-auto">
                {/* Section 1: Contact Information */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                    <Icon icon="solar:user-id-bold-duotone" className="text-orange-500 text-base" />
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-900">Personal & Contact Info</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 block">Full Customer Name</label>
                      <input
                        type="text"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-orange-500 font-sans"
                        placeholder="e.g. Ahmad Al-Hadi"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 block">Primary Email</label>
                      <input
                        type="email"
                        required
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-orange-500 font-sans"
                        placeholder="e.g. ahmad@gmail.com"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 block">Phone Hotline</label>
                      <input
                        type="text"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-orange-500 font-sans"
                        placeholder="e.g. +60 12 345 6789"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 block">Company Name / Stall Brand</label>
                      <input
                        type="text"
                        value={editCompany}
                        onChange={(e) => setEditCompany(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-orange-500 font-sans"
                        placeholder="e.g. Al-Hadi Fruit Emporium"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Shipping & Delivery Details */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                    <Icon icon="solar:delivery-bold-duotone" className="text-orange-500 text-base" />
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-900">Custom Delivery Address</span>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 block">Street Address</label>
                    <input
                      type="text"
                      value={editAddress}
                      onChange={(e) => setEditAddress(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-orange-500 font-sans"
                      placeholder="e.g. Plot 12, Lorong Utama 4"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 block">City</label>
                      <input
                        type="text"
                        value={editCity}
                        onChange={(e) => setEditCity(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-orange-500 font-sans"
                        placeholder="e.g. Kuala Lumpur"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 block">Postcode</label>
                      <input
                        type="text"
                        value={editPostcode}
                        onChange={(e) => setEditPostcode(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-orange-500 font-sans"
                        placeholder="e.g. 56000"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 block">Country</label>
                      <input
                        type="text"
                        value={editCountry}
                        onChange={(e) => setEditCountry(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-orange-500 font-sans"
                        placeholder="e.g. Malaysia"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 3: Developer Settings */}
                <div className="space-y-4 pt-2">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                    <Icon icon="solar:code-bold-duotone" className="text-orange-500 text-base" />
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-900">Developer Options</span>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/60 flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-slate-800 block">Unhide Dev Console</span>
                      <p className="text-[10px] text-slate-400">
                        Toggle to display the Developer Console tab in the navigation menu bar.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleDevMenu?.(!showDevMenu)}
                      className={`w-12 h-6.5 rounded-full p-1 transition-colors duration-300 focus:outline-none cursor-pointer relative shrink-0 ${
                        showDevMenu ? 'bg-orange-500' : 'bg-slate-200'
                      }`}
                    >
                      <div
                        className={`w-4.5 h-4.5 rounded-full bg-white shadow-sm transition-transform duration-300 transform ${
                          showDevMenu ? 'translate-x-5.5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Additional details visualization */}
                {activeProfile && (
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-[11px] text-slate-500 space-y-2">
                    <div className="flex justify-between">
                      <span className="font-semibold">Registered On:</span>
                      <span className="font-mono">{activeProfile.createdAt}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold">Account Status:</span>
                      <span className="text-emerald-600 font-extrabold text-[10px]">VERIFIED SDS BUYER</span>
                    </div>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs py-3.5 rounded-2xl transition-all shadow-md shadow-orange-500/10 cursor-pointer flex items-center justify-center gap-2"
                >
                  <Icon icon="solar:diskette-linear" className="text-base" />
                  <span>Save Profile & Sync Workspace</span>
                </button>
              </form>

              <div className="p-4 bg-slate-50 border-t border-slate-100 text-center text-[9px] text-slate-400">
                Fabrication Workshop Support Hub • Eindhoven, NL
              </div>
            </div>
          </div>
        )}

        {/* Support Grid - Chat Support vs Order Status Tracking */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Column Left: Live Chat Support (8/12) */}
          <div className="lg:col-span-8 bg-white rounded-[2.5rem] border border-slate-200/60 shadow-sm overflow-hidden flex flex-col justify-between h-[650px]">
            
            {/* Chat Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-orange-500/10 text-orange-600 flex items-center justify-center border border-orange-500/20">
                  <Icon icon="solar:chat-round-dots-bold" className="text-xl" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                    <span>Developer Chat Desk</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Discuss customization limits, tube dimensions, and printing requirements.
                  </p>
                </div>
              </div>

              {/* Status display */}
              <div className="text-right">
                <span className="bg-emerald-50 text-emerald-700 text-[9px] font-extrabold px-2.5 py-1 rounded-full border border-emerald-500/20">
                  ONLINE
                </span>
                <span className="text-[10px] text-slate-400 block mt-1">Avg response: ~10m</span>
              </div>
            </div>

            {/* Chat Thread */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/20">
              {activeProfile?.messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-2">
                  <Icon icon="solar:mailbox-empty-linear" className="text-5xl text-slate-300" />
                  <h4 className="font-bold text-slate-700 text-sm">No Messages Yet</h4>
                  <p className="text-xs text-slate-400 max-w-sm">
                    Start the conversation! Type a request below or click one of our interactive suggestion buttons.
                  </p>
                </div>
              ) : (
                activeProfile?.messages.map((msg, index) => {
                  const isDev = msg.sender === 'developer';
                  return (
                    <div
                      key={msg.id || index}
                      className={`flex gap-3 max-w-[85%] ${isDev ? 'mr-auto text-left' : 'ml-auto flex-row-reverse text-right'}`}
                    >
                      {/* Avatar */}
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                        isDev ? 'bg-orange-500 text-white shadow-sm' : 'bg-slate-900 text-white'
                      }`}>
                        {isDev ? 'D' : activeProfile.name.slice(0, 1).toUpperCase()}
                      </div>

                      {/* Bubble */}
                      <div className="space-y-1">
                        <div className={`rounded-3xl p-4 text-xs leading-relaxed ${
                          isDev
                            ? 'bg-white border border-slate-200/70 text-slate-800 rounded-tl-sm shadow-sm'
                            : 'bg-slate-900 text-white rounded-tr-sm shadow-md'
                        }`}>
                          <span className="block font-medium whitespace-pre-wrap">{msg.text}</span>
                          
                          {/* Render Attached Image */}
                          {msg.imageUrl && (
                            <div className="mt-3 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 max-w-xs">
                              <img
                                src={msg.imageUrl}
                                alt="User attachment"
                                className="w-full h-auto max-h-52 object-contain"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          )}
                        </div>
                        
                        {/* Timestamp */}
                        <span className="text-[9px] text-slate-400 block px-2">
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Floating Image Attachment Preview */}
            {selectedImageBase64 && (
              <div className="px-6 py-3 bg-orange-50 border-t border-orange-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl overflow-hidden border border-orange-200 bg-white">
                    <img src={selectedImageBase64} alt="Upload preview" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-orange-950 block">Image Attached</span>
                    <span className="text-[10px] text-orange-700 font-light">Will send alongside your next message.</span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedImageBase64(null)}
                  className="w-7 h-7 bg-white hover:bg-red-50 text-red-500 hover:text-red-700 rounded-full border border-orange-200 flex items-center justify-center cursor-pointer transition-all"
                >
                  <Icon icon="solar:trash-bin-trash-linear" className="text-sm" />
                </button>
              </div>
            )}

            {/* Chat Suggestions & Input Controls */}
            <div className="p-6 border-t border-slate-100 space-y-4 bg-white">
              
              {/* Sugestion Quick Chips */}
              <div className="flex flex-wrap gap-2">
                {[
                  'Can I print our custom logo on the canopy top?',
                  'What is the folded thickness of the Classic Pro frame?',
                  'Need to update shipping address for our active stall order',
                  'Request a custom matching canvas carry bag'
                ].map((sug, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSuggestionClick(sug)}
                    className="text-[10px] bg-slate-100 hover:bg-orange-50 hover:text-orange-700 text-slate-600 font-semibold px-3 py-1.5 rounded-full border border-slate-200/50 transition-all cursor-pointer truncate max-w-xs"
                  >
                    {sug}
                  </button>
                ))}
              </div>

              {/* Text Area & Upload Group */}
              <div className="flex gap-2.5 items-end">
                {/* File Attachment Button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-11 h-11 bg-slate-100 hover:bg-orange-50 hover:text-orange-600 text-slate-500 rounded-2xl flex items-center justify-center border border-slate-200 shrink-0 transition-all cursor-pointer"
                  title="Attach screenshot or design schematic"
                >
                  <Icon icon="solar:gallery-send-linear" className="text-xl" />
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageChange}
                  accept="image/*"
                  className="hidden"
                />

                {/* Textarea */}
                <div className="relative flex-1">
                  <textarea
                    rows={1}
                    value={typedMessage}
                    onChange={(e) => setTypedMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder="Type message to the SDS Workshop Developer..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-4 pr-12 py-3 text-xs focus:outline-none focus:border-orange-500 resize-none font-sans"
                  />
                  
                  {/* Send Button */}
                  <button
                    onClick={() => handleSendMessage()}
                    className="absolute right-2 top-1.5 w-8 h-8 rounded-xl bg-orange-500 hover:bg-orange-600 text-white flex items-center justify-center transition-all cursor-pointer"
                  >
                    <Icon icon="solar:arrow-up-linear" className="text-sm font-bold" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Column Right: Live Order Status Timeline (4/12) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Profile Context */}
            <div className="bg-white rounded-[2.5rem] p-6 border border-slate-200/60 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 text-sm">Active Profile Overview</h3>
              
              <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 flex items-center gap-3">
                <div className="w-12 h-12 bg-slate-900 text-white text-base font-extrabold flex items-center justify-center rounded-2xl">
                  {activeProfile?.name.slice(0, 2).toUpperCase() || 'CU'}
                </div>
                <div className="overflow-hidden">
                  <h4 className="font-extrabold text-xs text-slate-950 truncate">{activeProfile?.name}</h4>
                  <span className="text-[10px] text-slate-500 block truncate">{activeProfile?.email}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center text-xs">
                <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                  <span className="text-[9px] text-slate-400 uppercase tracking-wide block font-semibold">My Orders</span>
                  <span className="text-base font-manrope font-extrabold text-slate-900">{clientOrders.length}</span>
                </div>
                <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                  <span className="text-[9px] text-slate-400 uppercase tracking-wide block font-semibold">Chats logged</span>
                  <span className="text-base font-manrope font-extrabold text-orange-600">{activeProfile?.messages.length}</span>
                </div>
              </div>
            </div>

            {/* My Active Orders Panel */}
            <div className="bg-white rounded-[2.5rem] p-6 border border-slate-200/60 shadow-sm space-y-5">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-900 text-sm">Order Tracking Pipeline</h3>
                <span className="bg-orange-50 text-orange-700 text-[9px] font-extrabold px-2.5 py-0.5 rounded-full border border-orange-500/10">
                  LIVE STATUS
                </span>
              </div>

              {clientOrders.length === 0 ? (
                <div className="bg-slate-50 rounded-3xl p-6 text-center border border-slate-100 space-y-3">
                  <Icon icon="solar:box-linear" className="text-3xl text-slate-400 block mx-auto" />
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs">No Orders Under This Email</h4>
                    <p className="text-[10px] text-slate-400 leading-relaxed mt-1">
                      No active orders matched <strong className="font-bold text-slate-600">{activeProfile?.email}</strong>. 
                      Try switching to the seeded profile <strong className="font-bold text-orange-600">wanahmadzaimwr@gmail.com</strong> or place an order in our store!
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {clientOrders.map((ord, oIdx) => (
                    <div key={ord.id || oIdx} className="bg-slate-50 rounded-3xl p-5 border border-slate-100 space-y-4">
                      
                      {/* Order Core Header */}
                      <div className="flex justify-between items-start border-b border-slate-200/50 pb-3">
                        <div>
                          <span className="text-[10px] font-mono text-slate-400 font-extrabold block">ID: {ord.id}</span>
                          <span className="text-xs font-bold text-slate-950 block">€{ord.total.toLocaleString()}</span>
                        </div>
                        <div className="text-right">
                          <span className={`inline-block text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                            ord.orderStatus === 'delivered' ? 'bg-emerald-100 text-emerald-800' :
                            ord.orderStatus === 'shipped' ? 'bg-blue-100 text-blue-800' :
                            ord.orderStatus === 'production' ? 'bg-orange-100 text-orange-800 animate-pulse' :
                            'bg-slate-200 text-slate-600'
                          }`}>
                            {ord.orderStatus.toUpperCase()}
                          </span>
                          <span className="text-[8px] text-slate-400 block mt-1">{ord.date}</span>
                        </div>
                      </div>

                      {/* Items Ordered List */}
                      <div className="space-y-1.5">
                        {ord.items.map((it, itIdx) => (
                          <div key={itIdx} className="flex justify-between items-center text-[11px]">
                            <span className="font-semibold text-slate-700 truncate max-w-[180px]">{it.name}</span>
                            <span className="text-slate-500 font-medium font-mono">x{it.quantity}</span>
                          </div>
                        ))}
                      </div>

                      {/* Dynamic Workflow Timeline */}
                      <div className="border-t border-slate-200/50 pt-3.5 space-y-3.5">
                        <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">
                          Weld & Logistics Logs
                        </span>

                        <div className="space-y-3">
                          {ord.notificationLogs && ord.notificationLogs.map((log, logIdx) => (
                            <div key={logIdx} className="flex gap-2.5 items-start text-[10px]">
                              <div className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1 shrink-0"></div>
                              <p className="text-slate-600 font-light leading-relaxed">{log}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Action trigger custom instruction */}
                      <button
                        onClick={() => handleSuggestionClick(`Regarding Order ID ${ord.id}: Can we custom-size this for high canopy wind pressure?`)}
                        className="w-full bg-slate-900 text-white text-[10px] font-extrabold py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Icon icon="solar:tuning-square-linear" />
                        <span>Discuss Order Customization</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Support Phone / Email Info */}
            <div className="bg-slate-900 text-white rounded-[2.5rem] p-6 border border-slate-800 space-y-4">
              <h3 className="font-bold text-xs text-slate-100 uppercase tracking-wider">Fast-track Factory Hotline</h3>
              
              <div className="space-y-3 text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-orange-400 text-sm">
                    <Icon icon="solar:phone-linear" />
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Telephone Desk</span>
                    <span className="font-semibold text-white font-mono">+31 (0) 6 429 392 10</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-orange-400 text-sm">
                    <Icon icon="solar:letter-linear" />
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Workshop Direct Email</span>
                    <span className="font-semibold text-white font-mono">support@sdsfoldablestalls.nl</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
