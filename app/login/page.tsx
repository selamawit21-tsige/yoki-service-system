"use client";

import { useState } from "react";
import { supabase } from "@/app/lib/supabase";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      alert(error.message);
      setLoading(false);
    } else {
      router.push("/staff"); // Sends them to the dashboard after login
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-[400px] space-y-12">
        <div className="text-center">
          <h1 className="text-5xl font-black italic text-[#C5A059] tracking-tighter">YOKI</h1>
          <p className="text-zinc-500 text-[10px] uppercase tracking-[0.4em] mt-4 font-bold">Staff Portal</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <input 
            type="email" 
            placeholder="ACCESS EMAIL" 
            required
            className="w-full bg-[#111] border border-white/5 p-5 rounded-2xl text-white outline-none focus:border-[#C5A059] transition-all text-xs font-bold tracking-widest"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input 
            type="password" 
            placeholder="PASSCODE" 
            required
            className="w-full bg-[#111] border border-white/5 p-5 rounded-2xl text-white outline-none focus:border-[#C5A059] transition-all text-xs font-bold tracking-widest"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button 
            disabled={loading}
            className="w-full bg-[#C5A059] text-black font-black py-5 rounded-2xl uppercase text-[11px] tracking-[0.2em] hover:bg-white transition-all active:scale-95 disabled:opacity-50"
          >
            {loading ? "VERIFYING..." : "ENTER DASHBOARD"}
          </button>
        </form>
      </div>
    </div>
  );
}