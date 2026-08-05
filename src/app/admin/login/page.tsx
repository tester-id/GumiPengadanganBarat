'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Shield, Lock, Mail, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        if (email === 'admin@pengadanganbarat.desa.id' && password === 'admin123') {
          if (typeof window !== 'undefined') {
            localStorage.setItem('admin_authenticated', 'true');
          }
          router.push('/admin/dashboard');
          return;
        }
        setErrorMsg(error.message || 'Kombinasi email & password salah.');
      } else {
        if (typeof window !== 'undefined') {
          localStorage.setItem('admin_authenticated', 'true');
        }
        router.push('/admin/dashboard');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Terjadi kesalahan login.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    setEmail('admin@pengadanganbarat.desa.id');
    setPassword('admin123');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8 glass-panel p-8 sm:p-10 rounded-3xl border border-slate-800/80 shadow-2xl relative overflow-hidden">
        
        {/* Glow accent background */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header with Village Logo */}
        <div className="text-center space-y-3 relative z-10">
          <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-emerald-400/80 shadow-xl shadow-emerald-950 mx-auto">
            <Image
              src="/logo.jpeg"
              alt="Logo Gumi Pengadangan Barat"
              fill
              priority
              className="object-cover"
            />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight">Portal Admin Desa</h2>
            <p className="text-xs text-slate-400 mt-1">
              Kelola data geospasial GIS UMKM & E-Katalog Desa Pengadangan Barat
            </p>
          </div>
        </div>

        {/* Demo Credentials Alert Box */}
        <div className="bg-emerald-950/50 border border-emerald-800/60 rounded-2xl p-4 text-xs space-y-2 text-emerald-200 relative z-10">
          <div className="flex items-center justify-between">
            <span className="font-bold flex items-center gap-1.5 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" /> Kredensial Demo Cepat:
            </span>
            <button
              type="button"
              onClick={handleDemoLogin}
              className="text-[11px] font-bold underline text-emerald-300 hover:text-white"
            >
              Isi Otomatis
            </button>
          </div>
          <p className="text-[11px] text-slate-300 font-mono">Email: admin@pengadanganbarat.desa.id</p>
          <p className="text-[11px] text-slate-300 font-mono">Password: admin123</p>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs font-medium">
            {errorMsg}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-5 relative z-10">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
              Email Administrator
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@pengadanganbarat.desa.id"
                className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 hover:from-emerald-400 hover:to-amber-300 text-slate-950 font-bold text-sm rounded-xl shadow-lg shadow-emerald-950 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? 'Memproses Authentifikasi...' : 'Masuk Ke Dashboard'}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

      </div>
    </div>
  );
}
