"use client";
import React, { useState, Suspense, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Search, Flame, Droplets, Receipt, Clock } from 'lucide-react';
import { supabase } from './lib/supabase';

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  is_available: boolean;
}

function MenuContent() {
  const searchParams = useSearchParams();
  const tableId = searchParams.get('table') || "01";
  
  // States for live data
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<string[]>(["Popular"]);
  const [activeCat, setActiveCat] = useState("Popular");
  const [search, setSearch] = useState("");
  const [isCalling, setIsCalling] = useState(false);
  const [showActions, setShowActions] = useState(false);

  // 1. FETCH LIVE DATA
  useEffect(() => {
    const fetchLiveMenu = async () => {
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .order('category', { ascending: true });

      if (data) {
        setMenuItems(data);
        // Extract unique categories from the database
       const dbCategories = Array.from(
    new Set(data.map((item: MenuItem) => item.category)));
        setCategories(["Popular", ...dbCategories]);
      }
    };

    fetchLiveMenu();

    // Optional: Subscribe to real-time changes so the guest sees price updates instantly
    const channel = supabase
      .channel('guest_menu_sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'menu_items' }, () => fetchLiveMenu())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const sendSpecificRequest = async (requestType: string) => {
    setIsCalling(true);
    setShowActions(false);
    
    try {
      const { error } = await supabase
        .from('service_requests')
        .insert([{ 
          table_number: tableId, 
          status: 'pending',
          type: requestType.toUpperCase() // Adjusted to match your Staff Dashboard "WATER/BILL/SERVICE"
        }]);

      if (error) throw error;
      setTimeout(() => setIsCalling(false), 5000);
    } catch (err) {
      alert("Connection error. Please try again.");
      setIsCalling(false);
    }
  };

  // 2. FILTER LOGIC (Now uses menuItems from state)
  const filtered = menuItems.filter(item => {
    const matchesCat = activeCat === "Popular" ? true : item.category === activeCat;
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch && item.is_available; // Only show available items
  });

  return (
    <div className="min-h-screen bg-[#080808] text-white pb-40">
      {/* Header */}
      <div className="p-8 pt-16">
        <span className="text-[#C5A059] text-[10px] tracking-[0.5em] font-bold uppercase">Table {tableId}</span>
        <h1 className="text-5xl font-serif italic mt-2 leading-none">Yoki Digital</h1>
      </div>

      {/* Search */}
      <div className="px-6 mb-8">
        <div className="bg-[#111] border border-white/10 rounded-2xl flex items-center px-4 py-4 gap-3 shadow-inner">
          <Search size={18} className="text-gray-500" />
          <input 
            className="bg-transparent outline-none text-sm w-full placeholder:text-zinc-700" 
            placeholder="Search cuisine..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Categories */}
      <nav className="sticky top-0 z-50 bg-[#080808]/90 backdrop-blur-md flex gap-8 overflow-x-auto px-8 py-5 no-scrollbar border-b border-white/5">
        {categories.map(cat => (
          <button key={cat} onClick={() => setActiveCat(cat)} className={`text-[10px] font-black uppercase tracking-widest whitespace-nowrap relative transition-colors ${activeCat === cat ? "text-[#C5A059]" : "text-gray-500"}`}>
            {cat}
            {activeCat === cat && <motion.div layoutId="underline" className="h-0.5 bg-[#C5A059] mt-1" />}
          </button>
        ))}
      </nav>

      {/* Menu List */}
      <div className="px-6 mt-10 space-y-12">
        {filtered.map(item => (
          <div key={item.id} className="flex justify-between items-start border-b border-white/5 pb-8 mb-8 last:border-0">
            <div className="flex-1 pr-4">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold tracking-tight">{item.name}</h3>
                {/* Optional: You can add a 'spicy' boolean to your database later if needed */}
              </div>
              <p className="text-[11px] text-gray-500 mt-2 italic leading-relaxed font-medium">
                {item.description}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[#C5A059] font-mono font-black text-lg">
                {item.price} <span className="text-[10px]">ETB</span>
              </span>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-20 text-zinc-700 italic text-sm">No items found in this category</div>
        )}
      </div>

      {/* Floating Action Menu */}
      <div className="fixed bottom-8 inset-x-6 z-[100]">
        <AnimatePresence>
          {showActions && (
            <motion.div 
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="bg-[#111] border border-white/10 p-4 rounded-[2.5rem] mb-4 grid grid-cols-3 gap-2 shadow-2xl backdrop-blur-xl"
            >
              <button onClick={() => sendSpecificRequest('Water')} className="flex flex-col items-center gap-2 p-4 hover:bg-white/5 rounded-2xl transition-colors">
                <div className="w-10 h-10 bg-blue-500/20 text-blue-400 rounded-full flex items-center justify-center"><Droplets size={18}/></div>
                <span className="text-[9px] font-bold uppercase">Water</span>
              </button>
              <button onClick={() => sendSpecificRequest('Service')} className="flex flex-col items-center gap-2 p-4 hover:bg-white/5 rounded-2xl transition-colors">
                <div className="w-10 h-10 bg-[#C5A059]/20 text-[#C5A059] rounded-full flex items-center justify-center"><Bell size={18}/></div>
                <span className="text-[9px] font-bold uppercase">Service</span>
              </button>
              <button onClick={() => sendSpecificRequest('Bill')} className="flex flex-col items-center gap-2 p-4 hover:bg-white/5 rounded-2xl transition-colors">
                <div className="w-10 h-10 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center"><Receipt size={18}/></div>
                <span className="text-[9px] font-bold uppercase">The Bill</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <button 
          onClick={() => setShowActions(!showActions)}
          disabled={isCalling}
          className={`w-full py-5 rounded-full font-black text-[10px] tracking-widest uppercase flex items-center justify-center gap-3 transition-all duration-500 shadow-2xl border ${
            isCalling 
            ? "bg-[#C5A059]/20 text-[#C5A059] border-[#C5A059]/50" 
            : "bg-white text-black active:scale-95 border-transparent"
          }`}
        >
          {isCalling ? <Clock size={16} className="animate-spin"/> : <Bell size={16} />}
          {isCalling ? "Request Sent" : "Request Service"}
        </button>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <MenuContent />
    </Suspense>
  );
}