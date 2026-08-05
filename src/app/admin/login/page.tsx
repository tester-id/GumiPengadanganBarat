'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Shield, Lock, Mail, ArrowRight, CheckCircle2, UserPlus, LogIn, User } from 'lucide-react';

export default function AdminLoginPage() {
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const router = useRouter();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    const supabase = createClient();

    try {
      if (mode === 'LOGIN') {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          // Fallback for immediate demo testing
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
      } else {
        // REGISTER MODE
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName || 'Admin Pengadangan Barat',
              role: 'ADMIN',
            },
          },
        });

        if (error) {
          setErrorMsg(error.message || 'Gagal mendaftarkan akun admin baru.');
        } else {
          if (data.session) {
            if (typeof window !== 'undefined') {
              localStorage.setItem('admin_authenticated', 'true');
            }
            router.push('/admin/dashboard');
          } else {
            setSuccessMsg(
              'Pendaftaran berhasil! Akun admin telah didaftarkan ke Supabase Auth. Silakan pilih tab Masuk untuk login.'
            );
            setMode('LOGIN');
          }
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Terjadi kesalahan autentikasi.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    setEmail('admin@pengadanganbarat.desa.id');
    setPassword('admin123');
    setMode('LOGIN');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6 glass-panel p-8 sm:p-10 rounded-3xl border border-slate-800/80 shadow-2xl relative overflow-hidden">
        
        {/* Background glow accents */}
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

        {/* Mode Switcher Tabs */}
        <div className="flex bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800 relative z-10">
          <button
            type="button"
            onClick={() => { setMode('LOGIN'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              mode === 'LOGIN'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <LogIn className="w-4 h-4" /> Masuk Admin
          </button>
          <button
            type="button"
            onClick={() => { setMode('REGISTER'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              mode === 'REGISTER'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <UserPlus className="w-4 h-4" /> Buat Akun Baru
          </button>
        </div>

        {/* Demo Credentials Alert Box */}
        {mode === 'LOGIN' && (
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
        )}

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs font-medium relative z-10">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-800/80 text-emerald-300 text-xs font-medium relative z-10">
            {successMsg}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleAuth} className="space-y-4 relative z-10">
          {mode === 'REGISTER' && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Nama Lengkap Administrator
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="H. Amaq Sutrisno"
                  className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
            </div>
          )}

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
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3.5 text-slate-950 font-bold text-sm rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 ${
              mode === 'LOGIN'
                ? 'bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 hover:from-emerald-400 hover:to-amber-300 shadow-emerald-950'
                : 'bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 shadow-amber-950'
            }`}
          >
            {loading
              ? 'Memproses...'
              : mode === 'LOGIN'
              ? 'Masuk Ke Dashboard'
              : 'Daftarkan Akun Admin ke Supabase'}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

      </div>
    </div>
  );
}
