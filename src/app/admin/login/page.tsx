'use client';

import React, { Suspense, useState } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Shield, Lock, Mail, ArrowRight } from 'lucide-react';

/**
 * Only relative, single-slash paths are honoured as a post-login destination.
 * `redirectTo` arrives in the query string, so accepting it verbatim would turn
 * this form into an open redirect: `/admin/login?redirectTo=https://evil.example`
 * would bounce a freshly authenticated admin straight off-site.
 */
function safeRedirect(target: string | null): string {
  if (!target) return '/admin/dashboard';
  if (!target.startsWith('/') || target.startsWith('//')) return '/admin/dashboard';
  return target;
}

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    const supabase = createClient();

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        // Deliberately does not distinguish "unknown email" from "wrong
        // password": that difference tells an attacker which addresses exist.
        setErrorMsg('Kombinasi email atau password salah. Pendaftaran admin publik ditutup.');
      } else if (data.session) {
        const destination = safeRedirect(searchParams.get('redirectTo'));
        router.replace(destination);
        // The middleware reads the session from a cookie, so the server view of
        // this navigation must be re-fetched rather than served from the client
        // router cache.
        router.refresh();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Terjadi kesalahan autentikasi.');
    } finally {
      setLoading(false);
    }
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
            <h2 className="text-2xl font-black text-white tracking-tight">Portal Admin Terproteksi</h2>
            <p className="text-xs text-slate-400 mt-1">
              Akses khusus Pengelola Resmi Desa Pengadangan Barat
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs font-medium relative z-10">
            {errorMsg}
          </div>
        )}

        {/* Form - Login Only (No public registration) */}
        <form onSubmit={handleLogin} className="space-y-4 relative z-10">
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
                placeholder="email@pengadanganbarat.desa.id"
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
            className="w-full py-3.5 text-slate-950 font-bold text-sm rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 hover:from-emerald-400 hover:to-amber-300 shadow-emerald-950 disabled:opacity-50"
          >
            {loading ? 'Memverifikasi Hak Akses...' : 'Masuk Ke Dashboard'}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="pt-3 border-t border-slate-800/80 text-center">
          <p className="text-[11px] text-slate-500">
            🔒 Pendaftaran akun admin publik ditutup demi keamanan. Akun baru hanya dapat dibuat oleh Sekretariat Desa melalui Supabase Auth.
          </p>
        </div>

      </div>
    </div>
  );
}

/**
 * `useSearchParams` opts a component into client-side rendering, so Next
 * requires a Suspense boundary around it or the whole route is forced dynamic.
 */
export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[85vh] flex items-center justify-center text-sm text-slate-400">
          Memuat formulir masuk...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
