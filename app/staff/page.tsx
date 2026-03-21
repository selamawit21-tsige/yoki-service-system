"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/app/lib/supabase";
import { useRouter } from "next/navigation";
import { Bell, Droplets, Receipt, CheckCircle2, Clock, LogOut } from "lucide-react";

// 1. Interface for TypeScript
interface ServiceRequest {
  id: string;
  table_number: string;
  type: string; 
  status: 'pending' | 'accepted' | 'resolved';
  created_at: string;
}

export default function StaffDashboard() {
  const router = useRouter();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // 2. Fetch Logic (Inside the component)
  const fetchRequests = useCallback(async () => {
    const { data } = await supabase
      .from("service_requests")
      .select("*")
      .in('status', ['pending', 'accepted'])
      .order("created_at", { ascending: false });

    if (data) setRequests(data as ServiceRequest[]);
    setLoading(false);
  }, []);

  // 3. Login Check & Realtime Subscription
  useEffect(() => {
    const setupDashboard = async () => {
      // Check if user is logged in
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        router.push("/login");
        return;
      }

      // If logged in, fetch data
      fetchRequests();

      // Start Realtime Listener for NEW requests ("Ding" sound)
      const channel = supabase
        .channel("staff_live")
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "service_requests" },
          () => {
            const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
            audio.play().catch(() => console.log("Sound blocked"));
            fetchRequests();
          }
        )
        .subscribe();

      return () => { supabase.removeChannel(channel); };
    };

    setupDashboard();
  }, [router, fetchRequests]);

  // 4. Action Handlers
  const handleAccept = async (id: string) => {
    await supabase.from('service_requests').update({ status: 'accepted' }).eq('id', id);
    fetchRequests();
  };

  const handleComplete = async (id: string) => {
    await supabase.from('service_requests').update({ status: 'resolved' }).eq('id', id);
    fetchRequests();
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (loading) return <div className="min-h-screen bg-black" />;

  return (
    <div className="min-h-screen bg-[#050505] text-white p-6">
      <header className="mb-10 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-black italic text-[#C5A059]">FLOOR LIVE</h1>
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest">Yoki Systems</p>
        </div>
        <button onClick={handleLogout} className="flex items-center gap-2 text-[10px] font-bold text-zinc-600 hover:text-white transition-all uppercase">
          <LogOut size={14} /> Logout
        </button>
      </header>

      <div className="grid gap-4">
        {requests.map((req) => (
       
          <div 
            key={req.id} 
            className={`flex items-center justify-between p-6 rounded-[32px] border transition-all duration-500 ${
              req.status === 'accepted' ? 'bg-[#0A120A] border-green-900/30' : 'bg-[#111] border-white/5'
            }`}
          >
            <div className="flex items-center gap-5">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                req.type.toUpperCase() === 'WATER' ? 'bg-blue-500/10 text-blue-400' :
                req.type.toUpperCase() === 'BILL' ? 'bg-green-500/10 text-green-400' :
                'bg-[#C5A059]/10 text-[#C5A059]'
              }`}>
                {req.type.toUpperCase() === 'WATER' ? <Droplets size={24} /> :
                 req.type.toUpperCase() === 'BILL' ? <Receipt size={24} /> :
                 <Bell size={24} />}
              </div>

              <div>
                <h3 className="text-xl font-black tracking-tighter">TABLE {req.table_number}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-widest ${
                    req.type.toUpperCase() === 'WATER' ? 'bg-blue-600 text-white' :
                    req.type.toUpperCase() === 'BILL' ? 'bg-green-600 text-white' :
                    'bg-zinc-800 text-zinc-400'
                  }`}>
                    {req.type}
                  </span>
                  <span className="text-[10px] text-zinc-600 font-mono flex items-center gap-1">
                    <Clock size={10} /> {new Date(req.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </div>


            {req.status === 'pending' ? (
              <button onClick={() => handleAccept(req.id)} className="px-8 py-4 rounded-2xl bg-white text-black font-black text-[10px] uppercase tracking-widest hover:bg-[#C5A059] transition-all">
                ACCEPT
              </button>
            ) : (
              <button onClick={() => handleComplete(req.id)} className="px-6 py-4 rounded-2xl bg-green-600 text-white font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-green-500 transition-all">
                <CheckCircle2 size={14} /> MARK AS DONE
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}