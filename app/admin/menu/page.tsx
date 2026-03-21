"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/app/lib/supabase";

interface MenuItem {
  id: string;
  name: string;
  description:""
  price: number;
  category: string;
  is_available: boolean;
}

export default function AdminMenuPage() {
  // 1. States
  const [items, setItems] = useState<MenuItem[]>([]);
  const [newItem, setNewItem] = useState({ name: "", price: "",description: "", category: "Main" });
  const [loading, setLoading] = useState(true);

  // 2. Functions (Defined as Consts to avoid Hoisting errors)
  const fetchMenu = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("menu_items")
        .select("*")
        .order("category");
      
      if (error) throw error;
      if (data) setItems(data);
    } catch (err) {
      console.error("Yoki Menu Error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const addItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name || !newItem.price) return;

    const { error } = await supabase.from("menu_items").insert([
      { 
        name: newItem.name, 
        description: newItem.description,
        price: parseFloat(newItem.price), 
        category: newItem.category 
      }
    ]);

    if (!error) {
      setNewItem({ name: "",description:"", price: "", category: "Main" });
      fetchMenu();
    }
  };

  const toggleAvailability = async (id: string, currentStatus: boolean) => {
    const { error } = await supabase
      .from("menu_items")
      .update({ is_available: !currentStatus })
      .eq("id", id);
    
    if (!error) fetchMenu();
  };

  // 3. Effect (This will no longer be red because fetchMenu is defined above)
  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  if (loading) return <div className="min-h-screen bg-black flex items-center justify-center text-[#C5A059]">Syncing Menu...</div>;

  return (
    <div className="min-h-screen bg-black text-white p-6 pb-24 font-sans">
      <header className="mb-10">
        <h1 className="text-3xl font-black italic tracking-tighter text-[#C5A059]">MENU MANAGER</h1>
        <p className="text-[10px] text-zinc-500 font-bold tracking-[0.2em] mt-1">YOKI DIGITAL SYSTEMS</p>
      </header>

      {/* Add New Item Form */}
      <form onSubmit={addItem} className="bg-[#141414] p-6 rounded-[32px] mb-12 border border-white/5 space-y-4">
        <div className="space-y-1">
          <label className="text-[10px] font-black text-zinc-500 uppercase ml-2">Dish Name</label>
          <input 
            value={newItem.name}
            onChange={e => setNewItem({...newItem, name: e.target.value})}
            className="w-full bg-black border border-zinc-800 p-4 rounded-2xl outline-none focus:border-[#C5A059] transition-colors"
            placeholder="e.g. Wagyu Steak"
          />
        </div>

        {/* 2. THE NEW DESCRIPTION ROW (Put it right here) */}
  <div className="space-y-1">
    <label className="text-[10px] font-black text-zinc-500 uppercase ml-2">Description</label>
    <textarea 
      value={newItem.description}
      onChange={e => setNewItem({...newItem, description: e.target.value})}
      className="w-full bg-black border border-zinc-800 p-4 rounded-2xl outline-none focus:border-[#C5A059] h-24 resize-none transition-colors"
      placeholder="Describe the flavors, ingredients, or allergens..."
    />
  </div>

        <div className="flex gap-4">
          <div className="w-1/2 space-y-1">
            <label className="text-[10px] font-black text-zinc-500 uppercase ml-2">Price (birr)</label>
            <input 
              type="number"
              value={newItem.price}
              onChange={e => setNewItem({...newItem, price: e.target.value})}
              className="w-full bg-black border border-zinc-800 p-4 rounded-2xl outline-none"
              placeholder="0.00"
            />
          </div>
          <div className="w-1/2 space-y-1">
            <label className="text-[10px] font-black text-zinc-500 uppercase ml-2">Category</label>
            <select 
              value={newItem.category}
              onChange={e => setNewItem({...newItem, category: e.target.value})}
              className="w-full bg-black border border-zinc-800 p-4 rounded-2xl outline-none appearance-none"
            >
              <option value="Main">Main</option>
              <option value="Drinks">Drinks</option>
              <option value="Dessert">Dessert</option>
                  <option value="traditional">traditional</option>
              <option value="burgers">burgers</option>
              <option value="pizza">pizza</option>
              <option value="hot drinks">hot drinks</option>
              <option value="smoothies">smoothies</option>
            </select>
          </div>
        </div>

        <button type="submit" className="w-full bg-[#C5A059] text-black font-black p-4 rounded-2xl mt-2 active:scale-95 transition-transform">
          UPDATE LIVE MENU
        </button>
      </form>

      {/* Item List */}
      <div className="space-y-4">
        <h2 className="text-[10px] font-black text-zinc-600 uppercase tracking-widest ml-2 mb-2">Live Inventory</h2>
        {items.map(item => (
          <div key={item.id} className="flex items-center justify-between bg-[#141414] p-5 rounded-[24px] border border-white/5">
            <div>
              <h3 className="font-bold text-lg leading-none">{item.name}</h3>
              <p className="text-[#C5A059] font-bold mt-2 text-sm">{item.price} birr</p>
            </div>
            
            <button 
              onClick={() => toggleAvailability(item.id, item.is_available)}
              className={`px-5 py-2.5 rounded-full text-[10px] font-black transition-all ${
                item.is_available 
                ? 'bg-zinc-800 text-green-500 border border-green-500/20' 
                : 'bg-red-500/10 text-red-500 border border-red-500/20'
              }`}
            >
              {item.is_available ? 'Available' : 'Unavailable'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}