import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Phone, Mail, ShieldCheck, Globe, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-slate-800/80 text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Col */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-emerald-500/40">
                <Image
                  src="/logo.jpeg"
                  alt="Logo Pengadangan Barat"
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <span className="font-bold text-base text-white block">Pengadangan Barat</span>
                <span className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wider">Lombok Timur, NTB</span>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Portal Geospasial Resmi, E-Katalog Komoditas & Destinasi Wisata Sejarah Religi Desa Pengadangan Barat, Kecamatan Anjani, Kabupaten Lombok Timur.
            </p>
          </div>

          {/* Nav Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider">Navigasi Utama</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-emerald-400 transition-colors">Beranda</Link>
              </li>
              <li>
                <Link href="/#gis-map" className="hover:text-emerald-400 transition-colors">Peta Interaktif GIS</Link>
              </li>
              <li>
                <Link href="/katalog" className="hover:text-emerald-400 transition-colors">E-Katalog Produk Desa</Link>
              </li>
              <li>
                <Link href="/wisata-sejarah" className="hover:text-amber-400 transition-colors">Wisata Sejarah & Religi</Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-emerald-400 transition-colors">Portal Login Admin</Link>
              </li>
            </ul>
          </div>

          {/* Village Info */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider">Kontak Kantor Desa</h4>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                <span>Jl. Raya Pengadangan Barat, Lombok Timur, NTB 83662</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>+62 812-3456-7890</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>desapengadanganbarat@lomboktimur.go.id</span>
              </li>
            </ul>
          </div>

          {/* GenBI & Partner Institutions Attribution */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" /> Kolaborasi & Program Kerja
            </h4>
            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl text-xs space-y-3">
              <p className="text-slate-300 font-bold text-[11px] leading-snug">
                Program Kerja GenBI (Generasi Baru Indonesia) Komisariat Universitas Hamzanwadi
              </p>
              <p className="text-slate-400 text-[10px] leading-relaxed">
                Berkolaborasi dengan <span className="text-slate-200 font-semibold">KKN Kelompok 10 Pengadangan Barat</span> dalam pengembangan digitalisasi potensi dan wisata desa.
              </p>
              
              {/* Institutional Partner Logos */}
              <div className="flex items-center gap-3 pt-1">
                {/* Bank Indonesia Logo */}
                <div className="relative w-12 h-12 bg-white/95 rounded-xl p-1 shadow-md border border-slate-200 hover:scale-105 transition-transform flex items-center justify-center">
                  <Image
                    src="/bi.png"
                    alt="Logo Bank Indonesia"
                    width={48}
                    height={48}
                    className="object-contain"
                  />
                </div>

                {/* Universitas Hamzanwadi Logo */}
                <div className="relative w-12 h-12 bg-white/95 rounded-xl p-1 shadow-md border border-slate-200 hover:scale-105 transition-transform flex items-center justify-center">
                  <Image
                    src="/unhaz.png"
                    alt="Logo Universitas Hamzanwadi"
                    width={48}
                    height={48}
                    className="object-contain"
                  />
                </div>

                {/* GenBI Logo */}
                <div className="relative w-12 h-12 bg-white/95 rounded-xl p-1 shadow-md border border-slate-200 hover:scale-105 transition-transform flex items-center justify-center">
                  <Image
                    src="/GenBI.png"
                    alt="Logo GenBI"
                    width={48}
                    height={48}
                    className="object-contain"
                  />
                </div>

                 {/* KKN Logo */}
                <div className="relative w-12 h-12 bg-white/95 rounded-xl p-1 shadow-md border border-slate-200 hover:scale-105 transition-transform flex items-center justify-center">
                  <Image
                    src="/kkn.png"
                    alt="Logo KKN Kelompok 10 Pengadangan Barat"
                    width={48}
                    height={48}
                    className="object-contain"
                  />
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-emerald-400 text-[10px] font-semibold pt-1 border-t border-slate-800">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Pemberdayaan Ekonomi & Wisata Desa</span>
              </div>
            </div>
          </div>

        </div>

        <div className="mt-12 pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} GenBI Komisariat Universitas Hamzanwadi berkolaborasi dengan KKN Kelompok 10 Pengadangan Barat. Hak cipta dilindungi.</p>
          <div className="flex items-center gap-2 text-slate-400 font-medium">
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            <span>Gumi Pengadangan Barat • Lombok Timur, NTB</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
