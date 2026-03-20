"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Clock, ShieldAlert, BellRing } from 'lucide-react';
import { supabase } from '@/app/lib/supabase';

// 1. Define the Data Structure
interface ServiceRequest {
  id: string;
  table_number: string;
  request_type: string;
  status: 'pending' | 'accepted' | 'resolved';
  created_at: string;
}

export default function WaiterDashboard() {
  // --- AUTHENTICATION STATE ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pin, setPin] = useState("");
  const STAFF_PIN = "2026"; 

  // --- DASHBOARD STATE ---
  const [alerts, setAlerts] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // 2. Logic to "Accept" a table
  const acceptRequest = async (id: string) => {
    try {
      const { error } = await supabase
        .from('service_requests')
        .update({ status: 'accepted' })
        .eq('id', id);

      if (error) throw error;
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: 'accepted' } : a));
    } catch (err) {
      console.error("Failed to accept:", err);
    }
  };

  // 3. Logic to "Finish/Resolve" a table
  const markAsDone = async (id: string) => {
    try {
      const { error } = await supabase
        .from('service_requests')
        .update({ status: 'resolved' })
        .eq('id', id);

      if (error) throw error;
      setAlerts(prev => prev.filter(a => a.id !== id));
    } catch (err) {
      console.error("Failed to resolve:", err);
    }
  };

  // 4. Real-time Initializer & Listener
  useEffect(() => {
    if (!isAuthenticated) return;

    const initDashboard = async () => {
      const { data } = await supabase
        .from('service_requests')
        .select('*')
        .in('status', ['pending', 'accepted'])
        .order('created_at', { ascending: false });
      
      if (data) setAlerts(data as ServiceRequest[]);
      setLoading(false);
    };

    initDashboard();

    const channel = supabase
      .channel('live-floor')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'service_requests' }, 
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newAlert = payload.new as ServiceRequest;
            setAlerts(prev => [newAlert, ...prev]);
            
            // Notification Sound & Vibration
            new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3').play().catch(() => {});
            if ("vibrate" in navigator) navigator.vibrate([200, 100, 200]);

          } else if (payload.eventType === 'UPDATE') {
            const updated = payload.new as ServiceRequest;
            if (updated.status === 'resolved') {
              setAlerts(prev => prev.filter(a => a.id !== updated.id));
            } else {
              setAlerts(prev => prev.map(a => a.id === updated.id ? updated : a));
            }
          }
        }
      ).subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [isAuthenticated]);

  // --- LOGIN HANDLER ---
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === STAFF_PIN) {
      setIsAuthenticated(true);
    } else {
      alert("Access Denied: Invalid Staff Key");
      setPin("");
    }
  };

  // 5. SHOW KEYPAD IF NOT LOGGED IN
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 font-sans">
        <div className="w-full max-w-sm text-center">
          <div className="w-16 h-16 bg-hotel-gold/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-hotel-gold/20">
            <ShieldAlert size={28} className="text-hotel-gold" />
          </div>
          <h2 className="text-white text-2xl font-serif italic mb-2">Staff Portal</h2>
          <p className="text-gray-500 text-[10px] uppercase tracking-[0.3em] mb-8">Secure Access Required</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <input 
              type="password" 
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••"
              className="w-full bg-[#111] border border-white/10 p-5 rounded-2xl text-center text-3xl tracking-[0.5em] focus:border-hotel-gold outline-none transition-all text-hotel-gold"
            />
            <button className="w-full bg-white text-black py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-hotel-gold transition-colors">
              Authorize Access
            </button>
          </form>
        </div>
      </div>
    );
  }

  // 6. ACTUAL DASHBOARD UI
  if (loading) return <div className="min-h-screen bg-black flex items-center justify-center text-hotel-gold italic animate-pulse">Syncing Floor Data...</div>;

  return (
    <div className="min-h-screen bg-[#050505] text-white p-6 md:p-12">
      <header className="flex justify-between items-center mb-12 border-b border-white/5 pb-6">
        <h1 className="text-3xl font-black italic uppercase tracking-tighter">Floor <span className="text-hotel-gold">Live</span></h1>
        <div className="text-[10px] text-gray-500 tracking-widest uppercase font-bold">yoki Digital Agency</div>
      </header>

      <div className="grid gap-4 max-w-2xl mx-auto">
        <AnimatePresence mode="popLayout">
          {alerts.map((alert) => (
            <motion.div 
              key={alert.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, x: 50 }}
              className={`p-6 rounded-[2rem] flex justify-between items-center transition-all duration-500 border shadow-2xl ${
                alert.status === 'accepted' ? "bg-green-900/10 border-green-500/30" : "bg-[#111] border-white/5"
              }`}
            >
              <div className="flex items-center gap-6">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black transition-colors ${
                  alert.status === 'accepted' ? "bg-green-500 text-white" : "bg-hotel-gold text-black"
                }`}>
                  {alert.table_number}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-white">Table {alert.table_number}</h3>
                  <div className="mt-1 flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tighter ${
                      alert.request_type === 'Bill' ? 'bg-green-600 text-white' : 
                      alert.request_type === 'Water' ? 'bg-blue-600 text-white' : 
                      'bg-hotel-gold text-black'
                    }`}>
                      {alert.request_type || "General Call"} 
                    </span>
                    <span className="text-[9px] text-gray-500 flex items-center gap-1">
                      <Clock size={10} /> {new Date(alert.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                {alert.status === 'pending' && (
                  <button 
                    onClick={() => acceptRequest(alert.id)}
                    className="bg-hotel-gold text-black px-4 py-2 rounded-full text-[10px] font-black uppercase hover:scale-105 transition-transform"
                  >
                    Accept
                  </button>
                )}
                <button 
                  onClick={() => markAsDone(alert.id)}
                  className="w-12 h-12 bg-white/5 hover:bg-green-600 rounded-full flex items-center justify-center transition-colors border border-white/5"
                >
                  <Check size={20} />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {alerts.length === 0 && (
          <div className="py-40 text-center opacity-20 italic">
            <ShieldAlert size={48} className="mx-auto mb-4" />
            <p className="uppercase tracking-[0.3em]">No Pending Requests</p>
          </div>
        )}
      </div>
    </div>
  );
}