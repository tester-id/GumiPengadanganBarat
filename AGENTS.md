# AGENTS.md - Behavioral & Technical Guidelines for Gumi Pengadangan Barat

## Core Philosophy: Budget-Optimized & Zero-Cost Architecture
All developments and modifications to this project must adhere strictly to ultra-low-cost or zero-cost hosting principles while delivering a top-tier, trustworthy user experience for village communities (Desa Pengadangan Barat, Lombok Timur).

### 1. Technology Constraints & Stack Guardrails
- **Frontend Framework**: Next.js App Router (TypeScript). Pages and components must support Vercel serverless deployment without paid add-ons.
- **ORM & Database**: Prisma ORM with PostgreSQL + PostGIS extension on Supabase Free Tier.
- **GIS Engine**: Leaflet.js + OpenStreetMap tiles. **NEVER** introduce Google Maps API, Mapbox, or any service requiring paid API keys or credit cards.
- **Media Storage**: Supabase Storage Free Tier (`umkm-products` bucket). Always optimize uploaded images client-side before sending.
- **Checkout / Order Gateway**: WhatsApp Direct Link (`https://wa.me/<phone>?text=...`). **DO NOT** add paid payment gateways (Midtrans, Xendit, Stripe) unless explicitly requested.

### 2. Design Aesthetics & UX Standards
- **Color Palette**:
  - Primary: Emerald & Forest Green (`#059669`, `#047857`, `#064e3b`) symbolizing village agriculture and nature.
  - Accent: Warm Gold / Amber (`#d97706`, `#f59e0b`) for culinary highlights and primary CTAs.
  - Secondary: Teal & Deep Slate (`#0f766e`, `#0f172a`).
- **Typography & UI**:
  - Modern fonts (Inter / Outfit / Plus Jakarta Sans).
  - Use glassmorphic card overlays (`backdrop-blur-md`, `bg-white/80` or `bg-slate-900/80`), subtle rounded borders (`rounded-2xl`), and elegant hover micro-interactions.
  - **NO Placeholder Images**: Use clean domain-matched default graphics or generated SVG illustrations.

### 3. GIS & Mapping Rules
- **Coordinates Default**: Pengadangan Barat Center (`Latitude: -8.6277, Longitude: 116.4258`, Zoom: 14).
- **Marker Color Coding**:
  - 🟢 **Agriculture / Pertanian**: `#10b981` (Green)
  - 🔵 **Crafts / Kerajinan**: `#3b82f6` (Blue)
  - 🟡 **Culinary / Kuliner**: `#f59e0b` (Amber)
  - 🟣 **Services / Jasa**: `#8b5cf6` (Purple)
  - 🔴 **Livestock / Peternakan**: `#ef4444` (Red)
- **SSR Safety**: Leaflet component MUST be loaded dynamically with `{ ssr: false }` to avoid SSR `window is not defined` crashes in Next.js.

### 4. Database & Prisma Conventions
- Use Prisma schema (`prisma/schema.prisma`) as the primary ORM contract for server-side queries.
- Raw SQL migration fallback (`supabase/schema.sql`) for PostGIS spatial triggers, spatial indexes (`USING GIST (geom)`), and RLS policies.
- Always include timestamps (`createdAt`, `updatedAt`) and soft/hard cascade delete safety.

### 5. Security & Auth Standards
- Protect all Admin routes (`/admin/*`) using Supabase Auth middleware.
- Enforce Row Level Security (RLS) policies on PostgreSQL tables.

### 6. Styling Guidelines
* **Prefer `global.css`**: Always write shared or reusable styles inside `src/app/global.css` (or your project's equivalent path) instead of adding inline styles, utility classes, or writing extensive component-specific lines.
* **No Inline Bloat**: Do not write long blocks of custom CSS or duplicated style definitions inside individual component files. 
* **Reusable Classes**: Create semantic, reusable CSS classes in `global.css` so they can be easily shared across multiple pages (e.g., Page 1, Page 2, Page 4).
* **Consistency**: Check `global.css` for existing variables, utility classes, or layout rules before introducing new custom styles.
---