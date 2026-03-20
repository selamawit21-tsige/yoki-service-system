"use client";
import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Search, Flame, Droplets, Receipt, Clock } from 'lucide-react';
import { MENU_ITEMS, CATEGORIES } from './data/menuData';
import { supabase } from './lib/supabase';

function MenuContent() {
  const searchParams = useSearchParams();
  // tableId is defined here, so it works for everything below
  const tableId = searchParams.get('table') || "01";
  
  const [activeCat, setActiveCat] = useState("Popular");
  const [search, setSearch] = useState("");
  const [isCalling, setIsCalling] = useState(false);
  const [showActions, setShowActions] = useState(false);

  // 1. THE SEND FUNCTION (Uses tableId safely)
  const sendSpecificRequest = async (type: string) => {
    setIsCalling(true);
    setShowActions(false);
    
    try {
      const { error } = await supabase
        .from('service_requests')
        .insert([{ 
          table_number: tableId, 
          status: 'pending',
          request_type: type 
        }]);

      if (error) throw error;
      
      // Reset calling state after 5 seconds
      setTimeout(() => setIsCalling(false), 5000);
    } catch (err) {
      alert("Connection error. Please try again.");
      setIsCalling(false);
    }
  };

  const filtered = MENU_ITEMS.filter(item => {
    const matchesCat = activeCat === "Popular" ? true : item.cat === activeCat;
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#080808] text-white pb-40">
      {/* Header */}
      <div className="p-8 pt-16">
        <span className="text-hotel-gold text-[10px] tracking-[0.5em] font-bold uppercase">Table {tableId}</span>
        <h1 className="text-5xl font-serif italic mt-2">Yoki Digital</h1>
      </div>

      {/* Search */}
      <div className="px-6 mb-8">
        <div className="bg-[#111] border border-white/10 rounded-2xl flex items-center px-4 py-4 gap-3">
          <Search size={18} className="text-gray-500" />
          <input 
            className="bg-transparent outline-none text-sm w-full" 
            placeholder="Search cuisine..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Categories */}
      <nav className="sticky top-0 z-50 bg-[#080808]/90 backdrop-blur-md flex gap-8 overflow-x-auto px-8 py-5 no-scrollbar border-b border-white/5">
        {CATEGORIES.map(cat => (
          <button key={cat} onClick={() => setActiveCat(cat)} className={`text-[10px] font-black uppercase tracking-widest whitespace-nowrap relative ${activeCat === cat ? "text-hotel-gold" : "text-gray-500"}`}>
            {cat}
            {activeCat === cat && <motion.div layoutId="underline" className="h-0.5 bg-hotel-gold mt-1" />}
          </button>
        ))}
      </nav>

      {/* Menu List */}
      <div className="px-6 mt-10 space-y-12">
        {filtered.map(item => (
          <div key={item.id} className="flex justify-between items-start border-b border-white/5 pb-8 mb-8 last:border-0">
            <div className="flex-1 pr-4">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold">{item.name}</h3>
                {item.tags?.includes("Spicy") && <Flame size={14} className="text-red-500" />}
              </div>
              <p className="text-[11px] text-gray-500 mt-1 italic leading-relaxed">{item.desc}</p>
            </div>
            <div className="text-right">
              <span className="text-hotel-gold font-mono font-bold">{item.price} ETB</span>
            </div>
          </div>
        ))}
      </div>

      {/* Floating Action Menu (The Action Sheet) */}
      <div className="fixed bottom-8 inset-x-6 z-[100]">
        <AnimatePresence>
          {showActions && (
            <motion.div 
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="bg-[#111] border border-white/10 p-4 rounded-[2.5rem] mb-4 grid grid-cols-3 gap-2 shadow-2xl"
            >
              <button onClick={() => sendSpecificRequest('Water')} className="flex flex-col items-center gap-2 p-4 hover:bg-white/5 rounded-2xl transition-colors">
                <div className="w-10 h-10 bg-blue-500/20 text-blue-400 rounded-full flex items-center justify-center"><Droplets size={18}/></div>
                <span className="text-[9px] font-bold uppercase">Water</span>
              </button>
              <button onClick={() => sendSpecificRequest('Service')} className="flex flex-col items-center gap-2 p-4 hover:bg-white/5 rounded-2xl transition-colors">
                <div className="w-10 h-10 bg-hotel-gold/20 text-hotel-gold rounded-full flex items-center justify-center"><Bell size={18}/></div>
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
          className={`w-full py-5 rounded-full font-bold text-[10px] tracking-widest uppercase flex items-center justify-center gap-3 transition-all duration-500 shadow-2xl ${
            isCalling ? "bg-hotel-gold/20 text-hotel-gold border border-hotel-gold/50" : "bg-white text-black active:scale-95"
          }`}
        >
          {isCalling ? <Clock size={16} className="animate-spin"/> : <Bell size={16} />}
          {isCalling ? "Request Sent" : "Need Assistance?"}
        </button>
      </div>
    </div>
  );
}

// Final Export
export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <MenuContent />
    </Suspense>
  );
}