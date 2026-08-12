---
name: gumi-pengadangan-barat-architecture
description: Behavioral, technical, zero-cost PostGIS GIS mapping, Framer Motion parallax performance, and Supabase database conventions for Gumi Pengadangan Barat.
---

# Gumi Pengadangan Barat - Skill & Architectural Guidelines

This skill defines the technical standards, UX patterns, and zero-cost architectural constraints for **Gumi Pengadangan Barat**, an official GIS geospasial portal and e-katalog digital platform for village communities in Lombok Timur, NTB.

---

## 1. Core Philosophy & Zero-Cost Hosting Constraints

- **Zero API Fee Guarantee**: Never introduce paid services (Google Maps API, Mapbox, Stripe, Midtrans). Always use open-source or free-tier equivalents.
- **Frontend Stack**: Next.js 14 App Router (TypeScript), Tailwind CSS, Framer Motion v11.
- **GIS Mapping**: Leaflet.js (`react-leaflet`) with OpenStreetMap tiles. All Leaflet components **MUST** be dynamically imported with `{ ssr: false }` to prevent Next.js server-side `window is not defined` crashes.
- **Database & Spatial Engine**: Supabase Free Tier (PostgreSQL + PostGIS extension `geometry(Point, 4326)`). Use Prisma ORM for type-safe queries and raw SQL DDL triggers (`supabase/schema.sql`) for PostGIS spatial indexing `USING GIST (geom)`.
- **Media Storage**: Supabase Storage Free Tier (`umkm-products` bucket). Image uploads must be validated client-side (Max 2MB per file) and stored under structured paths: `products/[umkmId]/[timestamp]_[filename]`.
- **Checkout Gateway**: WhatsApp Direct Link (`https://wa.me/[phone]?text=[encoded_message]`).

---

## 2. Framer Motion Parallax Performance Rules

To achieve high-performance 60 FPS parallax effects matching modern web standards (e.g. `superdesign.dev/library`):

1. **Hardware Acceleration**: Always animate GPU-accelerated CSS properties (`transform`, `opacity`). Avoid animating layout properties (`height`, `top`, `margin`).
2. **Scroll Driven Parallax Hooks**:
   ```typescript
   import { useScroll, useTransform, useSpring, motion } from 'framer-motion';

   const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
   const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
   const yDepth = useTransform(smoothProgress, [0, 1], ["0%", "50%"]);
   ```
3. **Viewport Entry Triggers**: Use `whileInView={{ opacity: 1, y: 0 }}` with `viewport={{ once: true, margin: "-100px" }}` for smooth section reveals.
4. **Spring Micro-interactions**: Use `type: "spring", stiffness: 400, damping: 25` for button hover and tap scale feedback (`whileHover={{ scale: 1.03 }}`, `whileTap={{ scale: 0.97 }}`).

---

## 3. GIS & Marker Color Conventions

Default Map Center: **Pengadangan Barat Center (`Latitude: -8.6277, Longitude: 116.4258`, Zoom: 14)**.

| Category | Label | Hex Code | Marker Pin |
|---|---|---|---|
| `AGRICULTURE` | Pertanian & Perkebunan | `#10b981` | 🟢 Emerald Green |
| `CRAFTS` | Kerajinan & Tenun | `#3b82f6` | 🔵 Royal Blue |
| `CULINARY` | Kuliner & Olahan | `#f59e0b` | 🟡 Warm Amber |
| `SERVICES` | Jasa & Bengkel | `#8b5cf6` | 🟣 Purple |
| `LIVESTOCK` | Peternakan | `#ef4444` | 🔴 Rose Red |

---

## 4. Multi-Tenancy & Data Status Validation Rules

1. **Strict Data Sanitation**: Every UMKM item and Product model rendered must validate non-null states and fall back to domain-matched default graphics rather than generic broken links.
2. **Access Control**: Admin routes (`/admin/*`) require active Supabase Auth sessions verified via `supabase.auth.getUser()`. Client-side `localStorage` authentication checks are strictly prohibited.
3. **Multi-Tenant Ownership Isolation**: E-Katalog products are strictly bound to their parent `umkm_id` with foreign key cascade deletion constraints (`ON DELETE CASCADE`).

---

## 5. UI/UX Design Token Specifications

- **Background**: Deep Slate Glassmorphism (`bg-slate-950`, `bg-slate-900/80 backdrop-blur-xl border border-slate-800`).
- **Primary Color**: Emerald Green (`#059669`, `text-emerald-400`, `bg-emerald-500`).
- **Accent Color**: Warm Amber Gold (`#f59e0b`, `text-amber-400`, `bg-amber-500`).
- **Typography**: Sans-serif (Inter / Outfit) with `tracking-tight` headings and `leading-relaxed` body text.
