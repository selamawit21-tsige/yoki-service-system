"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ShieldAlert, Lock, LogOut } from 'lucide-react';
import { supabase } from '@/app/lib/supabase';

interface ServiceRequest {
  id: string;
  table_number: string;
  request_type: string;
  status: 'pending' | 'accepted' | 'resolved';
  created_at: string;
}

export default function StaffPage() {
  const [isMounted, setIsMounted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pin, setPin] = useState("");
  const [alerts, setAlerts] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const STAFF_PIN = "2026"; 

  // --- THE FIX ---
  useEffect(() => {
    // 1. Grab the data first
    const session = localStorage.getItem("ahun_session");
    const active = session === "active";

    // 2. Wrap the updates in a single requestAnimationFrame
    // This tells the linter: "Wait for the next browser paint to update state"
    requestAnimationFrame(() => {
      if (active) setIsAuthenticated(true);
      setIsMounted(true);
    });
  }, []);

  // ... (The rest of your code stays the same)

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === STAFF_PIN) {
      localStorage.setItem("ahun_session", "active");
      setIsAuthenticated(true);
    } else {
      alert("Invalid PIN. Access Denied.");
      setPin("");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("ahun_session");
    setIsAuthenticated(false);
  };

  useEffect(() => {
    if (!isMounted || !isAuthenticated) return;

    const fetchRequests = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('service_requests')
        .select('*')
        .in('status', ['pending', 'accepted'])
        .order('created_at', { ascending: false });
      
      if (data) setAlerts(data as ServiceRequest[]);
      setLoading(false);
    };

    fetchRequests();

    const channel = supabase
      .channel('staff-realtime')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'service_requests' }, 
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newReq = payload.new as ServiceRequest;
            setAlerts(prev => [newReq, ...prev]);

            const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
            audio.play().catch(() => {});

            if ("vibrate" in navigator) {
              navigator.vibrate([400, 100, 400]);
            }
          }
        }
      ).subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [isMounted, isAuthenticated]);

  const updateStatus = async (id: string, newStatus: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id || newStatus === 'accepted'));
    await supabase
      .from('service_requests')
      .update({ status: newStatus })
      .eq('id', id);
  };

  if (!isMounted) {
    return <div className="min-h-screen bg-black" />; 
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6 text-white">
        <motion.div initial={{opacity:0, scale:0.9}} animate={{opacity:1, scale:1}} className="w-full max-w-sm text-center">
          <div className="w-16 h-16 bg-[#C5A059]/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-[#C5A059]/20">
            <Lock size={24} className="text-[#C5A059]" />
          </div>
          <h2 className="text-2xl font-serif italic mb-8 uppercase tracking-widest">Staff Portal</h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <input 
              type="password" 
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="ENTER PIN"
              className="w-full bg-[#111] border border-white/10 p-5 rounded-2xl text-center text-3xl tracking-[0.4em] focus:border-[#C5A059] outline-none text-[#C5A059] font-mono"
            />
            <button className="w-full bg-white text-black py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-[#C5A059] transition-all shadow-xl">
              Unlock Dashboard
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white p-6 md:p-12 font-sans">
      <header className="flex justify-between items-center mb-12 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-black italic uppercase tracking-tighter text-[#C5A059]">Floor <span className="text-white">Live</span></h1>
          <p className="text-[9px] text-gray-500 uppercase tracking-widest mt-1 font-bold">Yoki Digital Agency</p>
        </div>
        <button onClick={handleLogout} className="p-3 bg-white/5 hover:bg-red-500/20 hover:text-red-500 rounded-full transition-all border border-white/5">
          <LogOut size={20} />
        </button>
      </header>

      {loading ? (
        <div className="py-20 text-center text-[#C5A059] italic animate-pulse">Establishing Secure Link...</div>
      ) : (
        <div className="grid gap-4 max-w-2xl mx-auto">
          <AnimatePresence mode="popLayout">
            {alerts.map((alert) => (
              <motion.div 
                key={alert.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`p-6 rounded-[2rem] flex justify-between items-center border transition-all duration-500 ${
                  alert.status === 'accepted' ? "bg-green-900/10 border-green-500/30 shadow-[0_0_20px_rgba(34,197,94,0.05)]" : "bg-[#111] border-white/5"
                }`}
              >
                <div className="flex items-center gap-6">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black shadow-inner ${
                    alert.status === 'accepted' ? "bg-green-500 text-white" : "bg-[#C5A059] text-black"
                  }`}>
                    {alert.table_number}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Table {alert.table_number}</h3>
                    <div className="mt-1 flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tighter ${
                        alert.request_type === 'Bill' ? 'bg-green-600 text-white' : 
                        alert.request_type === 'Water' ? 'bg-blue-600 text-white' : 
                        'bg-white/10 text-gray-400'
                      }`}>
                        {alert.request_type || "Service"}
                      </span>
                      <span className="text-[9px] text-gray-600 font-mono">
                        {new Date(alert.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  {alert.status === 'pending' && (
                    <button onClick={() => updateStatus(alert.id, 'accepted')} className="bg-[#C5A059] text-black px-4 py-2 rounded-full text-[10px] font-black uppercase hover:scale-105 transition-all shadow-lg">
                      Accept
                    </button>
                  )}
                  <button onClick={() => updateStatus(alert.id, 'resolved')} className="w-12 h-12 bg-white/5 hover:bg-green-600 rounded-full flex items-center justify-center transition-all border border-white/5">
                    <Check size={20} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {alerts.length === 0 && (
            <div className="py-32 text-center opacity-20 italic">
              <ShieldAlert size={40} className="mx-auto mb-4 text-[#C5A059]" />
              <p className="uppercase tracking-[0.4em] text-[10px] font-bold">All Tables Satisfied</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}