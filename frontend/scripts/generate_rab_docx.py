import os
import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def set_cell_background(cell, hex_color):
    """Set background color of a table cell."""
    tcPr = cell._tc.get_or_add_tcPr()
    for child in list(tcPr):
        if child.tag.endswith('shd'):
            tcPr.remove(child)
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=120, bottom=120, left=120, right=120):
    """Set inner margins (padding) of a cell in dxa (1 pt = 20 dxa)."""
    tcPr = cell._tc.get_or_add_tcPr()
    for child in list(tcPr):
        if child.tag.endswith('tcMar'):
            tcPr.remove(child)
    tcMar = parse_xml(
        f'<w:tcMar {nsdecls("w")}>'
        f'<w:top w:w="{top}" w:type="dxa"/>'
        f'<w:bottom w:w="{bottom}" w:type="dxa"/>'
        f'<w:left w:w="{left}" w:type="dxa"/>'
        f'<w:right w:w="{right}" w:type="dxa"/>'
        f'</w:tcMar>'
    )
    tcPr.append(tcMar)

def set_cell_borders(cell, top=None, bottom=None, left=None, right=None):
    """Set borders for a specific cell."""
    tcPr = cell._tc.get_or_add_tcPr()
    for child in list(tcPr):
        if child.tag.endswith('tcBorders'):
            tcPr.remove(child)
    
    borders = []
    edges = [('top', top), ('bottom', bottom), ('left', left), ('right', right)]
    for edge_name, edge_color in edges:
        if edge_color:
            borders.append(f'<w:{edge_name} {nsdecls("w")} w:val="single" w:sz="6" w:space="0" w:color="{edge_color}"/>')
        else:
            borders.append(f'<w:{edge_name} {nsdecls("w")} w:val="none"/>')
            
    tcBorders = parse_xml(f'<w:tcBorders {nsdecls("w")}>{"".join(borders)}</w:tcBorders>')
    tcPr.append(tcBorders)

def add_run(p, text, font_name="Inter", size_pt=10, bold=False, italic=False, color_rgb=(15, 23, 42)):
    """Helper to add formatted run."""
    run = p.add_run(text)
    run.font.name = font_name
    run.font.size = Pt(size_pt)
    run.bold = bold
    run.italic = italic
    run.font.color.rgb = RGBColor(*color_rgb)
    return run

def create_styled_cell(cell, text, font_name="Inter", size_pt=9, bold=False, italic=False,
                       color_rgb=(15, 23, 42), align=WD_ALIGN_PARAGRAPH.LEFT,
                       bg_color="FFFFFF", border_color="CBD5E1",
                       top_margin=100, bottom_margin=100, left_margin=80, right_margin=80):
    """Apply styling, text, background, padding, and borders to a table cell."""
    set_cell_background(cell, bg_color)
    set_cell_margins(cell, top=top_margin, bottom=bottom_margin, left=left_margin, right=right_margin)
    if border_color:
        set_cell_borders(cell, top=border_color, bottom=border_color, left=border_color, right=border_color)
    else:
        set_cell_borders(cell)
        
    for p in cell.paragraphs[1:]:
        p._p.getparent().remove(p._p)
    p = cell.paragraphs[0]
    p.text = ""
    p.alignment = align
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.line_spacing = 1.15
    add_run(p, text, font_name=font_name, size_pt=size_pt, bold=bold, italic=italic, color_rgb=color_rgb)
    return p

def populate_budget_table(doc, table_title, items, total_amount, total_note,
                          color_primary="047857", color_dark="064E3B",
                          border_light="CBD5E1", border_row="E2E8F0",
                          bg_alt="F8FAFC"):
    """Generates an 8-column budget table matching the reference doc."""
    col_widths = [Inches(0.35), Inches(2.15), Inches(0.4), Inches(0.55), Inches(0.95), Inches(0.95), Inches(1.52), Inches(0.8)]
    headers = ["No", "Nama Barang / Kebutuhan / Layanan", "Vol", "Satuan", "Harga Satuan", "Total Harga", "Keterangan / Sumber", "Status"]

    t = doc.add_table(rows=len(items) + 2, cols=len(col_widths))
    t.alignment = WD_TABLE_ALIGNMENT.CENTER

    # Header
    hdr = t.rows[0]
    for idx, title in enumerate(headers):
        cell = hdr.cells[idx]
        cell.width = col_widths[idx]
        align = WD_ALIGN_PARAGRAPH.CENTER if idx in (0, 2, 3, 7) else (WD_ALIGN_PARAGRAPH.RIGHT if idx in (4, 5) else WD_ALIGN_PARAGRAPH.LEFT)
        create_styled_cell(cell, title, size_pt=8.5, bold=True, color_rgb=(255, 255, 255),
                           align=align, bg_color=color_primary, border_color=border_light,
                           top_margin=120, bottom_margin=120, left_margin=60, right_margin=60)

    # Data rows
    for r_idx, item in enumerate(items):
        row = t.rows[r_idx + 1]
        bg = bg_alt if (r_idx % 2 == 1) else "FFFFFF"
        for c_idx, val in enumerate(item):
            cell = row.cells[c_idx]
            cell.width = col_widths[c_idx]
            align = WD_ALIGN_PARAGRAPH.CENTER if c_idx in (0, 2, 3, 7) else (WD_ALIGN_PARAGRAPH.RIGHT if c_idx in (4, 5) else WD_ALIGN_PARAGRAPH.LEFT)
            bold = True if c_idx in (1, 5) else False
            color = (4, 120, 87) if c_idx == 5 and val != "Rp 0" else ((100, 116, 139) if val == "Rp 0" else (15, 23, 42))
            create_styled_cell(cell, val, size_pt=8, bold=bold, color_rgb=color,
                               align=align, bg_color=bg, border_color=border_row,
                               top_margin=75, bottom_margin=75, left_margin=60, right_margin=60)

    # Total row
    tot_row = t.rows[-1]
    cell_tot_label = tot_row.cells[0]
    for c in range(1, 5):
        cell_tot_label.merge(tot_row.cells[c])
    create_styled_cell(cell_tot_label, "Total Anggaran Biaya (" + table_title + ")", size_pt=8.5, bold=True, color_rgb=(255, 255, 255),
                       align=WD_ALIGN_PARAGRAPH.RIGHT, bg_color=color_dark, border_color=color_dark,
                       top_margin=120, bottom_margin=120, left_margin=80, right_margin=80)

    cell_tot_val = tot_row.cells[5]
    create_styled_cell(cell_tot_val, total_amount, size_pt=9.5, bold=True, color_rgb=(255, 255, 255),
                       align=WD_ALIGN_PARAGRAPH.RIGHT, bg_color=color_dark, border_color=color_dark,
                       top_margin=120, bottom_margin=120, left_margin=60, right_margin=60)

    cell_tot_rest = tot_row.cells[6]
    cell_tot_rest.merge(tot_row.cells[7])
    create_styled_cell(cell_tot_rest, total_note, size_pt=8, italic=True, color_rgb=(255, 255, 255),
                       align=WD_ALIGN_PARAGRAPH.CENTER, bg_color=color_dark, border_color=color_dark,
                       top_margin=120, bottom_margin=120, left_margin=60, right_margin=60)

    for r in t.rows:
        for c_idx, cell in enumerate(r.cells):
            cell.width = col_widths[c_idx]

    return t

def main():
    doc = Document()

    # Configure Page: A4 with 0.8-inch margins
    section = doc.sections[0]
    section.page_width = Inches(8.27)
    section.page_height = Inches(11.69)
    section.top_margin = Inches(0.75)
    section.bottom_margin = Inches(0.75)
    section.left_margin = Inches(0.8)
    section.right_margin = Inches(0.8)

    COLOR_PRIMARY = "047857"     # Emerald Green (Desa Theme)
    COLOR_PRIMARY_DARK = "064E3B"
    COLOR_NAVY = "1E3A8A"        # Reference Navy Blue
    COLOR_INDIGO = "312E81"
    COLOR_ACCENT = "D97706"      # Amber
    COLOR_SLATE_DARK = (15, 23, 42)
    COLOR_WHITE = (255, 255, 255)
    COLOR_MUTED = (100, 116, 139)
    BORDER_LIGHT = "CBD5E1"
    BORDER_ROW = "E2E8F0"
    BG_ROW_ALT = "F8FAFC"
    BG_WHITE = "FFFFFF"
    BG_HIGHLIGHT = "FEF3C7"

    # 1. HEADER SECTION
    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_title.paragraph_format.space_before = Pt(0)
    p_title.paragraph_format.space_after = Pt(2)
    add_run(p_title, "Rencana Anggaran Biaya (RAB)", size_pt=16, bold=True, color_rgb=(4, 120, 87))

    p_sub1 = doc.add_paragraph()
    p_sub1.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub1.paragraph_format.space_before = Pt(0)
    p_sub1.paragraph_format.space_after = Pt(2)
    add_run(p_sub1, "Pengembangan Sistem Informasi Geografis (Web-GIS) Komoditas UMKM,", size_pt=11, bold=True, color_rgb=(15, 23, 42))

    p_sub2 = doc.add_paragraph()
    p_sub2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub2.paragraph_format.space_before = Pt(0)
    p_sub2.paragraph_format.space_after = Pt(2)
    add_run(p_sub2, "Potensi Pertanian Desa & Wisata Sejarah Religi", size_pt=11, bold=True, color_rgb=(15, 23, 42))

    p_loc = doc.add_paragraph()
    p_loc.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_loc.paragraph_format.space_before = Pt(0)
    p_loc.paragraph_format.space_after = Pt(10)
    add_run(p_loc, "Pemerintah Desa Pengadangan Barat, Kecamatan Pringgabaya, Kabupaten Lombok Timur, NTB", size_pt=9.5, italic=True, color_rgb=(100, 116, 139))

    # Divider Line
    p_div = doc.add_paragraph()
    p_div.paragraph_format.space_before = Pt(0)
    p_div.paragraph_format.space_after = Pt(8)
    p_div_border = parse_xml(f'<w:pBdr {nsdecls("w")}><w:bottom w:val="single" w:sz="12" w:space="1" w:color="{COLOR_PRIMARY}"/></w:pBdr>')
    p_div._p.get_or_add_pPr().append(p_div_border)

    # 2. METADATA TABLE (Reference Table 1 Style)
    meta_table = doc.add_table(rows=4, cols=3)
    meta_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    meta_widths = [Inches(1.8), Inches(0.2), Inches(4.67)]
    
    meta_data = [
        ("Kegiatan / Proyek", ":", "Pengembangan Web-GIS Pemetaan UMKM & Potensi Desa Pengadangan Barat"),
        ("Instansi / Wilayah", ":", "Pemerintah Desa Pengadangan Barat, Kec. Pringgabaya, Lombok Timur"),
        ("Pelaksana Teknis", ":", "Tim Pengembang Sistem Informasi & Digitalisasi Komoditas Desa"),
        ("Status RAB", ":", "FINAL (Tervalidasi Berdasarkan Data Harga Pasar Riil 2025/2026)")
    ]

    for row_idx, (k, sep, v) in enumerate(meta_data):
        row = meta_table.rows[row_idx]
        for c_idx, cell in enumerate(row.cells):
            cell.width = meta_widths[c_idx]
            txt = k if c_idx == 0 else (sep if c_idx == 1 else v)
            bold_val = True if (c_idx == 0 or (c_idx == 2 and row_idx == 3)) else False
            color_val = (4, 120, 87) if (c_idx == 2 and row_idx == 3) else (15, 23, 42)
            create_styled_cell(cell, txt, size_pt=9, bold=bold_val, color_rgb=color_val,
                               border_color=None, top_margin=35, bottom_margin=35, left_margin=0, right_margin=60)

    doc.add_paragraph().paragraph_format.space_after = Pt(8)

    # ---------------------------------------------------------------------------
    # MODEL RAB 1: NEXT.JS + VPS HOSTINGER KVM 2 + LARAVEL + COOLIFY
    # ---------------------------------------------------------------------------
    p_sec1 = doc.add_paragraph()
    p_sec1.paragraph_format.space_before = Pt(8)
    p_sec1.paragraph_format.space_after = Pt(3)
    add_run(p_sec1, "I. Model RAB 1: Next.js Frontend + VPS Hostinger KVM 2 (12 Bulan) + Laravel Backend + Supabase Coolify", size_pt=11, bold=True, color_rgb=(30, 58, 138))

    p_desc1 = doc.add_paragraph()
    p_desc1.paragraph_format.space_before = Pt(0)
    p_desc1.paragraph_format.space_after = Pt(4)
    add_run(p_desc1, 
        "Model ini menggunakan arsitektur server mandiri (Self-Hosted): Front-End Next.js berjalan di lingkungan Node.js VPS, "
        "Back-End API dibangun dengan Laravel 11 (PHP 8.3), dan database PostgreSQL + PostGIS dijalankan melalui platform Coolify (Supabase container) "
        "di dalam VPS Hostinger Paket KVM 2 (2 vCPU, 8GB RAM, 100GB NVMe SSD, kontrak sewa 12 bulan di muka).", 
        size_pt=8.5, color_rgb=(71, 85, 105))

    items_rab1 = [
        # Infrastruktur & Lisensi
        ("1", "Sewa VPS Hostinger KVM 2 (12 Bulan)\n(2 Core, 8GB RAM, 100GB NVMe, 8TB BW)", "12", "Bulan", "Rp 155.900", "Rp 2.076.588", "Hostinger KVM 2 (Rp 1.870.800 + PPN 11%)", "Ready to Buy"),
        ("2", "Domain Promo Gratis 1 Tahun dari Hostinger\n(Ekstensi .com / .net / .org tahun ke-1)", "1", "Tahun", "Rp 0", "Rp 0", "Bundling promo sewa VPS (Renewal ~Rp 220rb)", "Free Active"),
        ("3", "Lisensi Platform PaaS Coolify (Self-Hosted)\n& Supabase Docker Container di VPS", "1", "Sistem", "Rp 0", "Rp 0", "Open Source (Apache 2.0 / Self-Hosted)", "Free Active"),
        ("4", "Lisensi Framework Laravel 11 & Next.js 14", "1", "Sistem", "Rp 0", "Rp 0", "Open Source MIT License", "Free Active"),
        ("5", "Web-GIS Engine (Leaflet.js + OpenStreetMap)", "1", "Sistem", "Rp 0", "Rp 0", "Open Source MIT & ODbL Tiles", "Free Active"),
        ("6", "Gateway Pemesanan WhatsApp Direct Link", "1", "Sistem", "Rp 0", "Rp 0", "Direct to WhatsApp perajin (Tanpa Fee)", "Done"),
        # Setup & DevOps
        ("7", "Setup Server Linux Ubuntu 24.04, Docker,\nCoolify, Nginx Reverse Proxy, SSL & UFW", "1", "Paket", "Rp 1.500.000", "Rp 1.500.000", "Konfigurasi server mandiri & environment", "Done"),
        ("8", "Instalasi & Tuning Container Supabase di Coolify\n(PostgreSQL, PostGIS, Storage, Auth, Kong)", "1", "Paket", "Rp 1.500.000", "Rp 1.500.000", "Optimasi alokasi RAM 8GB agar tidak OOM", "Done"),
        # Jasa Pengembangan Dual-Stack
        ("9", "Riset Lapangan & UI/UX Design Parallax\n(Glassmorphism Card, Palette Desa)", "1", "Paket", "Rp 3.500.000", "Rp 3.500.000", "Desain terpisah untuk client web & admin", "Done"),
        ("10", "Pengembangan Backend RESTful API Laravel 11\n(Sanctum Auth, PostGIS Spatial, CRUD API)", "1", "Paket", "Rp 6.500.000", "Rp 6.500.000", "Resource controller, validation, spatial query", "Done"),
        ("11", "Pengembangan Frontend Next.js 14 App Router\n(Konsumsi API Laravel, Leaflet Map, Filter)", "1", "Paket", "Rp 5.500.000", "Rp 5.500.000", "SSR/CSR Client, Fetching lintas domain CORS", "Done"),
        ("12", "Pengembangan Dashboard Admin Desa\n(Manajemen UMKM, Galeri Foto, Panen)", "1", "Paket", "Rp 4.500.000", "Rp 4.500.000", "Panel admin terintegrasi API Laravel", "Done"),
        ("13", "Geotagging Titik Lokasi & Verifikasi 5 Dusun", "5", "Dusun", "Rp 500.000", "Rp 2.500.000", "Dusun Barat, Lauk, Utara, Daya, Timur", "Done"),
        ("14", "QA, Security Audit Server, & Penetration Test", "1", "Paket", "Rp 1.500.000", "Rp 1.500.000", "Audit port VPS, firewall, SSL test", "Done"),
        ("15", "Pelatihan Operator Desa & Maintenance 3 Bulan", "1", "Paket", "Rp 2.000.000", "Rp 2.000.000", "Transfer teknologi & pendampingan teknis", "Ready")
    ]

    populate_budget_table(doc, "Model 1: Next.js + VPS KVM 2 + Laravel + Coolify", items_rab1, "Rp 32.076.588", "Total Tahun ke-1",
                          color_primary=COLOR_NAVY, color_dark=COLOR_INDIGO)

    p_note1 = doc.add_paragraph()
    p_note1.paragraph_format.space_before = Pt(4)
    p_note1.paragraph_format.space_after = Pt(2)
    add_run(p_note1, "Catatan Operasional Model 1: ", size_pt=8.5, bold=True, color_rgb=(30, 58, 138))
    add_run(p_note1, "Biaya berulang tahun ke-2 dan seterusnya adalah sebesar Rp 4.822.228/tahun (Perpanjangan VPS harga normal Rp 232.900/bln + PPN = Rp 3.102.228, renewal domain ~Rp 220.000, serta jasa maintenance/patching server Linux ~Rp 1.500.000/thn). Beban operasional komputasi tinggi.", size_pt=8, color_rgb=(71, 85, 105))

    doc.add_paragraph().paragraph_format.space_after = Pt(8)

    # ---------------------------------------------------------------------------
    # MODEL RAB 2: VUE.JS + VPS HOSTINGER KVM 2 + LARAVEL + COOLIFY
    # ---------------------------------------------------------------------------
    p_sec2 = doc.add_paragraph()
    p_sec2.paragraph_format.space_before = Pt(8)
    p_sec2.paragraph_format.space_after = Pt(3)
    add_run(p_sec2, "II. Model RAB 2: Vue.js Frontend + VPS Hostinger KVM 2 (12 Bulan) + Laravel Backend + Supabase Coolify", size_pt=11, bold=True, color_rgb=(180, 83, 9))

    p_desc2 = doc.add_paragraph()
    p_desc2.paragraph_format.space_before = Pt(0)
    p_desc2.paragraph_format.space_after = Pt(4)
    add_run(p_desc2, 
        "Model ini menggantikan Next.js dengan Vue.js 3 / Nuxt 3 pada sisi Front-End, dipadukan dengan Back-End Laravel 11 REST API "
        "dan database PostgreSQL + PostGIS via Coolify di VPS Hostinger KVM 2. Vue.js menawarkan kemudahan integrasi dengan ekosistem Laravel tradisional.", 
        size_pt=8.5, color_rgb=(71, 85, 105))

    items_rab2 = [
        # Infrastruktur & Lisensi
        ("1", "Sewa VPS Hostinger KVM 2 (12 Bulan)\n(2 Core, 8GB RAM, 100GB NVMe, 8TB BW)", "12", "Bulan", "Rp 155.900", "Rp 2.076.588", "Hostinger KVM 2 (Rp 1.870.800 + PPN 11%)", "Ready to Buy"),
        ("2", "Domain Promo Gratis 1 Tahun dari Hostinger\n(Ekstensi .com / .net / .org tahun ke-1)", "1", "Tahun", "Rp 0", "Rp 0", "Bundling promo sewa VPS (Renewal ~Rp 220rb)", "Free Active"),
        ("3", "Lisensi PaaS Coolify & Supabase Docker di VPS", "1", "Sistem", "Rp 0", "Rp 0", "Open Source Self-Hosted", "Free Active"),
        ("4", "Lisensi Framework Laravel 11 & Vue.js 3 / Nuxt", "1", "Sistem", "Rp 0", "Rp 0", "Open Source MIT License", "Free Active"),
        ("5", "Web-GIS Engine (Leaflet.js + OpenStreetMap)", "1", "Sistem", "Rp 0", "Rp 0", "Open Source MIT & ODbL Tiles", "Free Active"),
        ("6", "Gateway Pemesanan WhatsApp Direct Link", "1", "Sistem", "Rp 0", "Rp 0", "Direct to WhatsApp perajin (Tanpa Fee)", "Done"),
        # Setup & DevOps
        ("7", "Setup Server Linux Ubuntu, Docker Engine,\nCoolify, Nginx Reverse Proxy, SSL, & UFW", "1", "Paket", "Rp 1.500.000", "Rp 1.500.000", "Konfigurasi server mandiri & environment", "Done"),
        ("8", "Instalasi & Tuning Container Supabase di Coolify\n(PostgreSQL, PostGIS, Storage, Kong)", "1", "Paket", "Rp 1.500.000", "Rp 1.500.000", "Manajemen resource RAM & swap memory", "Done"),
        # Jasa Pengembangan Dual-Stack
        ("9", "Riset Lapangan & UI/UX Design Parallax\n(Glassmorphism Card, Palette Emerald-Amber)", "1", "Paket", "Rp 3.500.000", "Rp 3.500.000", "Desain antarmuka Vue SPA & Dashboard", "Done"),
        ("10", "Pengembangan Backend RESTful API Laravel 11\n(Sanctum Auth, PostGIS Spatial, CRUD API)", "1", "Paket", "Rp 6.500.000", "Rp 6.500.000", "API Resource, Spatial Query dusun/komoditas", "Done"),
        ("11", "Pengembangan Frontend Vue.js 3 / Nuxt 3\n(Pinia Store, TailwindCSS, Leaflet Vue)", "1", "Paket", "Rp 4.500.000", "Rp 4.500.000", "Komponen Vue, Reaktivitas, Mobile Responsive", "Done"),
        ("12", "Pengembangan Dashboard Admin Desa\n(Manajemen UMKM, Galeri, Tren Produksi)", "1", "Paket", "Rp 4.000.000", "Rp 4.000.000", "Panel admin Vue dengan autentikasi Sanctum", "Done"),
        ("13", "Geotagging Titik Lokasi & Verifikasi 5 Dusun", "5", "Dusun", "Rp 500.000", "Rp 2.500.000", "Dusun Barat, Lauk, Utara, Daya, Timur", "Done"),
        ("14", "QA, Security Audit Server, & Mobile Testing", "1", "Paket", "Rp 1.500.000", "Rp 1.500.000", "Pengujian cross-browser, audit server", "Done"),
        ("15", "Pelatihan Operator Desa & Maintenance 3 Bulan", "1", "Paket", "Rp 2.000.000", "Rp 2.000.000", "Buku SOP & pendampingan teknis desa", "Ready")
    ]

    populate_budget_table(doc, "Model 2: Vue.js + VPS KVM 2 + Laravel + Coolify", items_rab2, "Rp 30.076.588", "Total Tahun ke-1",
                          color_primary="D97706", color_dark="B45309")

    p_note2 = doc.add_paragraph()
    p_note2.paragraph_format.space_before = Pt(4)
    p_note2.paragraph_format.space_after = Pt(2)
    add_run(p_note2, "Catatan Operasional Model 2: ", size_pt=8.5, bold=True, color_rgb=(180, 83, 9))
    add_run(p_note2, "Biaya berulang tahun ke-2 dan seterusnya identik dengan Model 1, yaitu Rp 4.822.228/tahun karena beban server sewa VPS Hostinger KVM 2 dan biaya maintenance Linux. Jasa frontend sedikit lebih hemat Rp 1.000.000 dibanding Next.js namun memiliki kelemahan pada optimasi SEO native desa.", size_pt=8, color_rgb=(71, 85, 105))

    doc.add_paragraph().paragraph_format.space_after = Pt(8)

    # ---------------------------------------------------------------------------
    # MODEL RAB 3: NEXT.JS + VERCEL + SUPABASE FREE TIER + DOMAIN DESA (STANDAR AGENTS.MD)
    # ---------------------------------------------------------------------------
    p_sec3 = doc.add_paragraph()
    p_sec3.paragraph_format.space_before = Pt(8)
    p_sec3.paragraph_format.space_after = Pt(3)
    add_run(p_sec3, "III. Model RAB 3: Next.js Frontend + Vercel Serverless + Supabase Managed Cloud Free + Domain Resmi (.desa.id / .id)", size_pt=11, bold=True, color_rgb=(4, 120, 87))

    p_desc3 = doc.add_paragraph()
    p_desc3.paragraph_format.space_before = Pt(0)
    p_desc3.paragraph_format.space_after = Pt(4)
    add_run(p_desc3, 
        "Model ini merupakan STANDAR UTAMA AGENTS.md (Budget-Optimized & Zero-Cost Architecture): "
        "Frontend & API Serverless terpadu di Vercel (Hobby Free Tier = Rp 0), Database PostgreSQL 15 + PostGIS 3.3 di Supabase Cloud Free Tier (Rp 0), "
        "Object Storage 1GB Supabase dengan kompresi WebP otomatis sisi klien (Rp 0), Leaflet + OSM (Rp 0), serta domain resmi instansi desa (.desa.id seharga Rp 55.000/thn "
        "atau opsi domain komersial .id seharga Rp 234.099/thn).", 
        size_pt=8.5, color_rgb=(71, 85, 105))

    items_rab3 = [
        # Infrastruktur & Lisensi
        ("1", "Domain Resmi Desa (.desa.id)\npengadanganbarat.desa.id", "1", "Tahun", "Rp 55.000", "Rp 55.000", "PANDI / Kemkominfo (domain.go.id)", "Ready to Buy"),
        ("2", "Cloud Serverless Frontend Hosting\nVercel Hobby Tier (Next.js Global Edge)", "12", "Bulan", "Rp 0", "Rp 0", "Vercel Anycast Edge (Zero-Cost Free)", "Free Active"),
        ("3", "Cloud Database & Spatial PostGIS\nSupabase Managed PostgreSQL Free Tier", "12", "Bulan", "Rp 0", "Rp 0", "Supabase AWS Singapore (Multi-AZ Free)", "Free Active"),
        ("4", "Cloud Object Storage Bucket\nSupabase Storage (umkm-products)", "1", "Paket", "Rp 0", "Rp 0", "Kapasitas 1 GB + Auto WebP Compress", "Free Active"),
        ("5", "Web-GIS Engine (Leaflet.js + OpenStreetMap)", "1", "Sistem", "Rp 0", "Rp 0", "Open Source MIT (Bebas Royalti & CC)", "Free Active"),
        ("6", "Gateway Pemesanan WhatsApp Direct Link", "1", "Sistem", "Rp 0", "Rp 0", "Direct to WhatsApp perajin (Tanpa Fee)", "Done"),
        # Setup & Managed Cloud Config
        ("7", "Setup & Konfigurasi Supabase Managed Cloud\n(PostGIS Extension, RLS Security, Bucket)", "1", "Paket", "Rp 500.000", "Rp 500.000", "Konfigurasi skema DB & kebijakan RLS", "Done"),
        # Jasa Pengembangan Unified Fullstack Next.js
        ("8", "Riset Lapangan & UI/UX Design Parallax\n(Glassmorphism Card, Emerald-Amber)", "1", "Paket", "Rp 3.500.000", "Rp 3.500.000", "Framer Motion, Palette Pertanian Desa", "Done"),
        ("9", "Frontend Development Next.js 14 App Router\n(SSR Safety, Responsive Mobile, Filter)", "1", "Paket", "Rp 5.000.000", "Rp 5.000.000", "TypeScript, TailwindCSS, Server Actions", "Done"),
        ("10", "Backend Spatial & Database PostGIS Engine\n(Poligon Dusun, RPC GeoJSON, Prisma)", "1", "Paket", "Rp 4.000.000", "Rp 4.000.000", "Spatial triggers, GIST index, RPC GeoJSON", "Done"),
        ("11", "Dashboard Admin Terintegrasi Desa\n(Manajemen UMKM, Galeri, Tren Panen)", "1", "Paket", "Rp 4.000.000", "Rp 4.000.000", "CRUD Multi-tab, Supabase Auth RLS", "Done"),
        ("12", "Geotagging Titik Lokasi & Verifikasi 5 Dusun", "5", "Dusun", "Rp 500.000", "Rp 2.500.000", "Dusun Barat, Lauk, Utara, Daya, Timur", "Done"),
        ("13", "QA, Security Hardening, & Audit RLS Supabase", "1", "Paket", "Rp 1.500.000", "Rp 1.500.000", "Cross-browser, Mobile test, RLS audit", "Done"),
        ("14", "Pelatihan Operator Desa, SOP, & Garansi 3 Bulan", "1", "Paket", "Rp 2.000.000", "Rp 2.000.000", "Buku Panduan SOP & transfer teknologi", "Ready")
    ]

    populate_budget_table(doc, "Model 3: Next.js + Vercel + Supabase Free (Rekomendasi AGENTS.md)", items_rab3, "Rp 23.055.000", "Total Tahun Pertama",
                          color_primary=COLOR_PRIMARY, color_dark=COLOR_PRIMARY_DARK)

    p_note3 = doc.add_paragraph()
    p_note3.paragraph_format.space_before = Pt(4)
    p_note3.paragraph_format.space_after = Pt(2)
    add_run(p_note3, "Catatan Keunggulan Model 3 (Paling Direkomendasikan): ", size_pt=8.5, bold=True, color_rgb=(4, 120, 87))
    add_run(p_note3, "Total biaya modal infrastruktur server bernilai Rp 0. Biaya berulang kas desa di tahun ke-2 dan seterusnya HANYA Rp 55.000 / tahun (perpanjangan domain .desa.id). Jika desa memilih domain komersial .id dari Hostinger seharga Rp 210.900 + PPN = Rp 234.099/thn, total tahun pertama adalah Rp 23.234.099 dan renewal Rp 270.000/thn. Menghemat 98,8% biaya operasional tahunan desa!", size_pt=8, color_rgb=(71, 85, 105))

    doc.add_paragraph().paragraph_format.space_after = Pt(10)

    # ---------------------------------------------------------------------------
    # BAGIAN 4: TABEL PERBANDINGAN LENGKAP 3 MODEL TECHSTACK
    # ---------------------------------------------------------------------------
    p_sec4 = doc.add_paragraph()
    p_sec4.paragraph_format.space_before = Pt(8)
    p_sec4.paragraph_format.space_after = Pt(3)
    add_run(p_sec4, "IV. Tabel Perbandingan Mendalam 3 Pilihan Tech Stack", size_pt=11.5, bold=True, color_rgb=(4, 120, 87))

    col_widths_comp = [Inches(1.5), Inches(1.65), Inches(1.65), Inches(1.87)]
    headers_comp = ["Aspek Evaluasi", "Model 1: Next.js + VPS Hostinger + Laravel + Coolify", "Model 2: Vue.js + VPS Hostinger + Laravel + Coolify", "Model 3: Next.js + Vercel + Supabase Free (AGENTS.md)"]

    rows_comp = [
        ("Komposisi Frontend", "Next.js 14 App Router (Node.js runtime di dalam VPS)", "Vue.js 3 / Nuxt 3 (Node.js runtime di dalam VPS)", "Next.js 14 App Router (Vercel Serverless Edge)"),
        ("Komposisi Backend", "Laravel 11 REST API (PHP 8.3 + Nginx Web Server)", "Laravel 11 REST API (PHP 8.3 + Nginx Web Server)", "Next.js Server Actions & API Routes (TypeScript)"),
        ("Komposisi Database", "Coolify Self-Hosted Supabase / PostgreSQL di VPS", "Coolify Self-Hosted Supabase / PostgreSQL di VPS", "Supabase Cloud Managed PostgreSQL 15 + PostGIS"),
        ("Infrastruktur Server", "VPS Hostinger KVM 2 (2 Core, 8GB RAM, 100GB NVMe)\nSewa bayar di muka 12 Bulan", "VPS Hostinger KVM 2 (2 Core, 8GB RAM, 100GB NVMe)\nSewa bayar di muka 12 Bulan", "Vercel Serverless Edge (Global CDN Free Tier) +\nSupabase Cloud Multi-AZ (Free Tier)"),
        ("Biaya Server Riil (12 Bln)", "Rp 1.870.800 + PPN 11% (Rp 205.788)\n= Rp 2.076.588 / tahun", "Rp 1.870.800 + PPN 11% (Rp 205.788)\n= Rp 2.076.588 / tahun", "Rp 0 / tahun\n(Zero-Cost Serverless Hosting seumur hidup)"),
        ("Ketentuan Domain", "Free domain 1 tahun (.com/.net standar).\n*Catatan: Hostinger TIDAK gratis untuk .desa.id", "Free domain 1 tahun (.com/.net standar).\n*Catatan: Hostinger TIDAK gratis untuk .desa.id", "Beli mandiri: Rp 55.000/thn (desa.id Kominfo) atau\nRp 234.099/thn (.id Hostinger inc. PPN)"),
        ("Biaya Setup & DevOps", "Rp 3.000.000 (Konfigurasi Linux, Docker, SSL, Coolify)", "Rp 3.000.000 (Konfigurasi Linux, Docker, SSL, Coolify)", "Rp 500.000 (Setup managed Supabase cloud)"),
        ("Jasa Pengembangan", "Rp 27.000.000 (Arsitektur dual-stack terpisah)", "Rp 25.000.000 (Arsitektur dual-stack terpisah)", "Rp 22.500.000 (Unified Fullstack Next.js ringkas)"),
        ("Total Biaya Thn Pertama", "Rp 32.076.588", "Rp 30.076.588", "Rp 23.055.000 (desa.id) / Rp 23.234.099 (.id)"),
        ("Biaya Rutin Thn ke-2 dst.", "Rp 4.822.228 / tahun\n(Renewal VPS normal + Domain + Maintenance)", "Rp 4.822.228 / tahun\n(Renewal VPS normal + Domain + Maintenance)", "HANYA Rp 55.000 / tahun (desa.id)\n(Hemat 98,8% setiap tahunnya)"),
        ("Beban Pemeliharaan", "TINGGI: Wajib monitoring RAM 8GB agar Coolify + Laravel + Node.js tidak hang/OOM crash.", "TINGGI: Memerlukan pemeliharaan berkala patch Linux dan kontainer Docker Coolify.", "SANGAT RENDAH: 100% dipelihara otomatis oleh insinyur enterprise Vercel & Supabase."),
        ("Kecepatan & Performa", "Baik (Bergantung pada lokasi server VPS Singapura)", "Baik (Bergantung pada koneksi Nginx VPS)", "SANGAT CEPAT: Sub-100ms TTFB via Edge Network"),
        ("Kesesuaian AGENTS.md", "Kurang Sesuai (Membebankan kas APBDes desa)", "Kurang Sesuai (Membebankan kas APBDes desa)", "100% PATUH MUTLAK (Zero-Cost Philosophy)")
    ]

    table_comp = doc.add_table(rows=len(rows_comp) + 1, cols=len(col_widths_comp))
    table_comp.alignment = WD_TABLE_ALIGNMENT.CENTER

    hdr_comp = table_comp.rows[0]
    for idx, title in enumerate(headers_comp):
        cell = hdr_comp.cells[idx]
        cell.width = col_widths_comp[idx]
        bg = COLOR_PRIMARY_DARK if idx == 3 else (COLOR_NAVY if idx == 1 else "B45309")
        create_styled_cell(cell, title, size_pt=8, bold=True, color_rgb=COLOR_WHITE,
                           align=WD_ALIGN_PARAGRAPH.CENTER, bg_color=bg, border_color=BORDER_LIGHT,
                           top_margin=100, bottom_margin=100, left_margin=50, right_margin=50)

    for r_idx, row_data in enumerate(rows_comp):
        row = table_comp.rows[r_idx + 1]
        is_highlight = r_idx in (4, 8, 9, 12)
        base_bg = BG_ROW_ALT if (r_idx % 2 == 1) else BG_WHITE
        for c_idx, val in enumerate(row_data):
            cell = row.cells[c_idx]
            cell.width = col_widths_comp[c_idx]
            bg = BG_HIGHLIGHT if (c_idx == 3 and is_highlight) else base_bg
            bold = True if (c_idx == 0 or is_highlight or c_idx == 3) else False
            color = (4, 120, 87) if (c_idx == 3 and is_highlight) else ((180, 83, 9) if is_highlight and c_idx > 0 else COLOR_SLATE_DARK)
            create_styled_cell(cell, val, size_pt=7.5, bold=bold, color_rgb=color,
                               align=WD_ALIGN_PARAGRAPH.LEFT, bg_color=bg, border_color=BORDER_ROW,
                               top_margin=65, bottom_margin=65, left_margin=50, right_margin=50)

    for r in table_comp.rows:
        for c_idx, cell in enumerate(r.cells):
            cell.width = col_widths_comp[c_idx]

    doc.add_paragraph().paragraph_format.space_after = Pt(10)

    # ---------------------------------------------------------------------------
    # BAGIAN 5: KELEBIHAN DAN KEKURANGAN MASING-MASING TECHSTACK
    # ---------------------------------------------------------------------------
    p_sec5 = doc.add_paragraph()
    p_sec5.paragraph_format.space_before = Pt(8)
    p_sec5.paragraph_format.space_after = Pt(3)
    add_run(p_sec5, "V. Analisis Kelebihan dan Kekurangan Setiap Tech Stack", size_pt=11.5, bold=True, color_rgb=(4, 120, 87))

    col_widths_proscons = [Inches(1.6), Inches(2.5), Inches(2.57)]
    headers_proscons = ["Pilihan Tech Stack", "Kelebihan (Advantages / Pros)", "Kekurangan & Risiko (Disadvantages / Cons)"]

    rows_proscons = [
        ("Model 1:\nNext.js + VPS KVM 2 +\nLaravel + Coolify", 
         "1. Kendali Penuh Server: Memiliki akses root penuh atas VPS Hostinger.\n"
         "2. Ekosistem Laravel Matang: ORM Eloquent, routing, dan ekosistem PHP sangat kaya dan mudah dipelajari programmer umum.\n"
         "3. Data Mandiri di Server Sendiri: Seluruh database dan file tersimpan di dalam kontainer Docker VPS sendiri.\n"
         "4. Fleksibilitas Penambahan Service: Dapat menambahkan Redis, cron daemon, dan worker antrean di kemudian hari.", 
         "1. Beban Komputasi Berat: Menjalankan Coolify, kontainer Supabase (Postgres, GoTrue, Kong), Laravel API, dan Next.js Node.js secara serentak di VPS 2 vCPU 8GB RAM sangat rawan kehabisan memori (OOM Crash).\n"
         "2. Biaya Berulang Tinggi: APBDes terbebani tagihan perpanjangan VPS Rp 4,8 Juta/tahun.\n"
         "3. Ketergantungan SysAdmin: Aparatur desa tidak memiliki keahlian mengelola Docker/Linux jika server hang atau terkena serangan DDoS.\n"
         "4. Kompleksitas Dual-Stack: Pengembang harus memelihara dua repositori dan konfigurasi CORS token lintas domain."),
        
        ("Model 2:\nVue.js + VPS KVM 2 +\nLaravel + Coolify", 
         "1. Keselarasan Komunitas: Ekosistem Laravel secara historis sangat harmonis dengan Vue.js.\n"
         "2. Ukuran Bundle Frontend Ringan: Vue.js memiliki ukuran runtime yang lebih ramping dibanding React.\n"
         "3. Sintaks Reaktif Sederhana: Reaktivitas Vue 3 (Composition API) sangat bersahabat bagi pemula.\n"
         "4. Biaya Pengembangan Sedikit Lebih Hemat: Jasa frontend Vue sekitar Rp 1 Juta lebih murah dibanding Next.js.", 
         "1. Risiko Server Serupa Model 1: Beban komputasi VPS dan risiko OOM Coolify tetap sama tingginya.\n"
         "2. Keterbatasan SEO Native: Vue SPA murni membutuhkan konfigurasi server-side rendering (Nuxt) terpisah agar konten komoditas desa terindeks Google secara optimal.\n"
         "3. Biaya Perpanjangan Tahunan Tetap Tinggi: Beban operasional Rp 4,8 Juta/tahun tidak berkurang.\n"
         "4. Ketergantungan Pemeliharaan Server Tinggi bagi perangkat desa."),

        ("Model 3 (Rekomendasi):\nNext.js + Vercel +\nSupabase Free Tier +\nDomain desa.id / .id", 
         "1. Zero-Cost Hosting Seumur Hidup: Biaya infrastruktur server Rp 0 karena berjalan di atas kuota resmi gratis Vercel Edge & Supabase Cloud.\n"
         "2. Efisiensi Anggaran Terbesar: Menghemat Rp 9 Juta di tahun pertama dan menghemat 98,8% biaya tahunan rutin desa (hanya bayar domain Rp 55rb/thn).\n"
         "3. Zero SysAdmin Burden: Bebas tugas patching Linux, pembaruan Docker, dan konfigurasi Nginx karena fully-managed oleh enterprise cloud.\n"
         "4. Performa & Ketersediaan Tertinggi: Vercel Edge Global Network menjamin halaman terbuka instan (<100ms) di seluruh jaringan seluler desa.\n"
         "5. Keamanan Database Tangguh: Proteksi langsung menggunakan PostgreSQL Row Level Security (RLS) di level kernel database.", 
         "1. Batasan Kuota Gratis Cloud: Memiliki kuota 500MB DB dan 1GB storage yang wajib dioptimalkan (telah dimitigasi penuh dengan pipeline kompresi WebP client-side otomatis).\n"
         "2. Ketergantungan Eksternal: Mengandalkan infrastruktur cloud global Vercel dan Supabase (namun dapat dimigrasi kapan saja karena berbasis PostgreSQL standar dan Next.js open-source).")
    ]

    table_pc = doc.add_table(rows=len(rows_proscons) + 1, cols=len(col_widths_proscons))
    table_pc.alignment = WD_TABLE_ALIGNMENT.CENTER

    hdr_pc = table_pc.rows[0]
    for idx, title in enumerate(headers_proscons):
        cell = hdr_pc.cells[idx]
        cell.width = col_widths_proscons[idx]
        bg = COLOR_PRIMARY if idx == 0 else (COLOR_NAVY if idx == 1 else "B91C1C")
        create_styled_cell(cell, title, size_pt=8.5, bold=True, color_rgb=COLOR_WHITE,
                           align=WD_ALIGN_PARAGRAPH.CENTER, bg_color=bg, border_color=BORDER_LIGHT,
                           top_margin=100, bottom_margin=100, left_margin=50, right_margin=50)

    for r_idx, row_data in enumerate(rows_proscons):
        row = table_pc.rows[r_idx + 1]
        base_bg = BG_ROW_ALT if (r_idx % 2 == 1) else BG_WHITE
        for c_idx, val in enumerate(row_data):
            cell = row.cells[c_idx]
            cell.width = col_widths_proscons[c_idx]
            bold = True if c_idx == 0 else False
            create_styled_cell(cell, val, size_pt=7.5, bold=bold, color_rgb=COLOR_SLATE_DARK,
                               align=WD_ALIGN_PARAGRAPH.LEFT, bg_color=base_bg, border_color=BORDER_ROW,
                               top_margin=75, bottom_margin=75, left_margin=50, right_margin=50)

    for r in table_pc.rows:
        for c_idx, cell in enumerate(r.cells):
            cell.width = col_widths_proscons[c_idx]

    doc.add_paragraph().paragraph_format.space_after = Pt(10)

    # ---------------------------------------------------------------------------
    # BAGIAN 6: PERBANDINGAN GIS ENGINE (Leaflet+OSM vs Google Maps API)
    # ---------------------------------------------------------------------------
    p_sec6 = doc.add_paragraph()
    p_sec6.paragraph_format.space_before = Pt(8)
    p_sec6.paragraph_format.space_after = Pt(3)
    add_run(p_sec6, "VI. Analisis Komparasi GIS Engine: Leaflet + OSM vs. Leaflet + Google Maps API", size_pt=11.5, bold=True, color_rgb=(4, 120, 87))

    col_widths_gis = [Inches(1.8), Inches(2.35), Inches(2.52)]
    headers_gis = ["Parameter Komparasi GIS", "Opsi GIS A: Leaflet.js + OpenStreetMap (OSM)\n(Standar Wajib AGENTS.md)", "Opsi GIS B: Leaflet.js + Google Maps API Platform\n(Komparasi Berbayar)"]

    rows_gis = [
        ("Biaya Lisensi Awal", "Rp 0 (Open Source MIT License & ODbL)", "Rp 0 (Akses akun Google Cloud Platform)"),
        ("Persyaratan Registrasi", "TIDAK BUTUH KARTU KREDIT. Bebas dari kepemilikan kartu kredit atau valuta asing USD.", "WAJIB KARTU KREDIT / DEBIT VISA-MASTERCARD aktif untuk auto-debit billing bulanan Google Cloud."),
        ("Tarif Maps JavaScript API", "Rp 0 (Akses OpenStreetMap / CARTO tile gratis tanpa kuota membatasi).", "$7.00 USD per 1.000 load (~Rp 112.000 / 1.000 views) setelah kredit gratis bulanan $200 habis."),
        ("Biaya Geocoding & Places", "Rp 0 (Nominatim OSM Open API / Geocoding lokal PostGIS DB).", "$5.00 USD (~Rp 80.000) per 1.000 Geocoding; $17.00 USD (~Rp 272.000) per 1.000 Places Details."),
        ("Simulasi Biaya 10.000 Views", "Rp 0 (Tetap gratis tanpa batas waktu).", "$0 (Masih ter-cover kredit $200 jika tidak ada request Places/Geocoding tambahan)."),
        ("Simulasi Biaya 50.000 Views\n(Kondisi Event Desa / Berita Viral)", "Rp 0 (Server tile OSM & caching browser menangani lonjakan tanpa biaya tambahan).", "Kelebihan 21.500 loads = $150.50 USD (~Rp 2.408.000 per bulan). Total setahun: Rp 28.896.000!"),
        ("Risiko Overbilling (Bill Shock)", "0% (Nol risiko tagihan membengkak; kas desa aman terlindungi).", "SANGAT TINGGI (Auto-debit otomatis ke rekening/kartu kredit penanggung jawab jika diserang bot/scraper)."),
        ("Dukungan PostGIS GeoJSON", "SEMPURNA: Native GeoJSON parsing, poligon dusun, marker cluster, tooltip interaktif cepat.", "Terbatas: Butuh wrapper layer tambahan untuk Leaflet-GoogleMutant, rawan glitch pada SSR Next.js."),
        ("Kepatuhan Terhadap AGENTS.md", "100% PATUH MUTLAK (Memenuhi asas zero-cost architecture & kemandirian desa).", "MELANGGAR ATURAN (Secara eksplisit dilarang oleh Section 1 & 3 AGENTS.md).")
    ]

    table_gis = doc.add_table(rows=len(rows_gis) + 1, cols=len(col_widths_gis))
    table_gis.alignment = WD_TABLE_ALIGNMENT.CENTER

    hdr_gis = table_gis.rows[0]
    for idx, title in enumerate(headers_gis):
        cell = hdr_gis.cells[idx]
        cell.width = col_widths_gis[idx]
        bg = COLOR_PRIMARY if idx == 1 else (COLOR_NAVY if idx == 0 else "991B1B")
        create_styled_cell(cell, title, size_pt=8, bold=True, color_rgb=COLOR_WHITE,
                           align=WD_ALIGN_PARAGRAPH.CENTER, bg_color=bg, border_color=BORDER_LIGHT,
                           top_margin=100, bottom_margin=100, left_margin=50, right_margin=50)

    for r_idx, row_data in enumerate(rows_gis):
        row = table_gis.rows[r_idx + 1]
        base_bg = BG_ROW_ALT if (r_idx % 2 == 1) else BG_WHITE
        for c_idx, val in enumerate(row_data):
            cell = row.cells[c_idx]
            cell.width = col_widths_gis[c_idx]
            bold = True if (c_idx == 0 or r_idx in (5, 6, 8)) else False
            color = (4, 120, 87) if (c_idx == 1 and r_idx in (5, 6, 8)) else ((185, 28, 28) if (c_idx == 2 and r_idx in (5, 6, 8)) else COLOR_SLATE_DARK)
            create_styled_cell(cell, val, size_pt=7.5, bold=bold, color_rgb=color,
                               align=WD_ALIGN_PARAGRAPH.LEFT, bg_color=base_bg, border_color=BORDER_ROW,
                               top_margin=65, bottom_margin=65, left_margin=50, right_margin=50)

    for r in table_gis.rows:
        for c_idx, cell in enumerate(r.cells):
            cell.width = col_widths_gis[c_idx]

    doc.add_paragraph().paragraph_format.space_after = Pt(10)

    # ---------------------------------------------------------------------------
    # BAGIAN 7: ATURAN VALIDASI STATUS RESMI (NON PSEUDO-CODE)
    # ---------------------------------------------------------------------------
    p_sec7 = doc.add_paragraph()
    p_sec7.paragraph_format.space_before = Pt(8)
    p_sec7.paragraph_format.space_after = Pt(3)
    add_run(p_sec7, "VII. Aturan Validasi Status Operasional & Editorial (Tanpa Placeholder)", size_pt=11.5, bold=True, color_rgb=(4, 120, 87))

    # A. Siklus Anggaran
    p_subA = doc.add_paragraph()
    p_subA.paragraph_format.space_before = Pt(3)
    p_subA.paragraph_format.space_after = Pt(2)
    add_run(p_subA, "A. Aturan Validasi Status Anggaran & Pengadaan Barang/Jasa (RAB Lifecycle)", size_pt=9.5, bold=True, color_rgb=(15, 23, 42))

    col_widths_v1 = [Inches(1.3), Inches(2.6), Inches(1.47), Inches(1.3)]
    headers_v1 = ["Status Anggaran", "Kriteria Teknis & Administratif Kelayakan", "Implikasi Alokasi Dana", "Otoritas Pengesahan"]
    rows_v1 = [
        ("Done", 
         "Pekerjaan pemrograman, integrasi API, perancangan database, atau survei lapangan telah selesai 100%, teruji lolos QA, dan kode tersimpan di repositori GitHub 'main'.", 
         "Tidak memerlukan pencairan dana tambahan di luar nilai kontrak yang disepakati.", 
         "Lead Fullstack Developer & Tim Pendamping Desa"),
        ("Free Active", 
         "Layanan cloud resmi beroperasi pada kuota gratis penyedia (Vercel/Supabase/OSM), terverifikasi tidak meminta kartu kredit, dan kapasitas terpakai di bawah 60% limit.", 
         "Biaya operasional Rp 0. Tidak ada pengeluaran kas APBDes.", 
         "DevOps / System Administrator"),
        ("Ready to Buy", 
         "Kebutuhan telah disetujui dalam Musrenbangdes/APBDes, dokumen legalitas lengkap (SK Kades & surat permohonan), serta invoice resmi dari penyedia/PANDI telah terbit.", 
         "Siap dilakukan pencairan dana tunai/transfer oleh Bendahara Desa sebesar Rp 55.000.", 
         "Kaur Keuangan / Bendahara Desa & Kepala Desa"),
        ("Optional Upgrade", 
         "Item teknologi alternatif yang dicantumkan semata-mata sebagai studi kelayakan jika kapasitas pengguna desa meningkat lebih dari 50.000 pengunjung/bulan.", 
         "Tidak ditagihkan saat ini. Masuk dalam rencana cadangan jangka panjang.", 
         "Badan Permusyawaratan Desa (BPD)"),
        ("Prohibited", 
         "Layanan yang memicu skema auto-debit kartu kredit, berbiaya valas tidak terduga, atau komisi berbayar per transaksi (contoh: Google Maps API berbayar, Midtrans).", 
         "Dilarang keras dialokasikan dalam pos anggaran desa mana pun.", 
         "Pedoman Arsitektur AGENTS.md")
    ]

    t_v1 = doc.add_table(rows=len(rows_v1) + 1, cols=len(col_widths_v1))
    t_v1.alignment = WD_TABLE_ALIGNMENT.CENTER
    for idx, title in enumerate(headers_v1):
        cell = t_v1.rows[0].cells[idx]
        cell.width = col_widths_v1[idx]
        create_styled_cell(cell, title, size_pt=8, bold=True, color_rgb=COLOR_WHITE,
                           align=WD_ALIGN_PARAGRAPH.CENTER, bg_color=COLOR_PRIMARY, border_color=BORDER_LIGHT,
                           top_margin=100, bottom_margin=100, left_margin=50, right_margin=50)

    for r_idx, row_data in enumerate(rows_v1):
        row = t_v1.rows[r_idx + 1]
        base_bg = BG_ROW_ALT if (r_idx % 2 == 1) else BG_WHITE
        for c_idx, val in enumerate(row_data):
            cell = row.cells[c_idx]
            cell.width = col_widths_v1[c_idx]
            bold = True if c_idx == 0 else False
            color = (4, 120, 87) if (c_idx == 0 and val in ("Done", "Free Active")) else ((185, 28, 28) if val == "Prohibited" else COLOR_SLATE_DARK)
            create_styled_cell(cell, val, size_pt=7.5, bold=bold, color_rgb=color,
                               align=WD_ALIGN_PARAGRAPH.LEFT, bg_color=base_bg, border_color=BORDER_ROW,
                               top_margin=65, bottom_margin=65, left_margin=50, right_margin=50)

    for r in t_v1.rows:
        for c_idx, cell in enumerate(r.cells):
            cell.width = col_widths_v1[c_idx]

    # B. Siklus Database
    p_subB = doc.add_paragraph()
    p_subB.paragraph_format.space_before = Pt(6)
    p_subB.paragraph_format.space_after = Pt(2)
    add_run(p_subB, "B. Aturan Validasi Status Data Editorial Sistem (Database Entity Status Lifecycle)", size_pt=9.5, bold=True, color_rgb=(15, 23, 42))

    headers_v2 = ["Status Database", "Syarat Validasi Atribut & Field Wajib", "Perilaku Sistem & Visibilitas", "Penegakan Keamanan"]
    rows_v2 = [
        ("DRAFT", 
         "1. Nama UMKM/Objek minimal 3 karakter.\n2. Titik koordinat wajib berada dalam Bounding Box Desa: Lat -8.6500 s.d. -8.6000 dan Long 116.4000 s.d. 116.4500.\n3. Kategori harus terdaftar pada ENUM resmi.", 
         "Tersimpan di PostgreSQL tetapi TIDAK DI-RENDER pada peta umum dan katalog publik. Mengembalikan HTTP 404 jika diakses anonim.", 
         "Supabase RLS Policy: Hanya role ADMIN atau pemilik data terautentikasi yang dapat melihat."),
        ("PUBLISHED", 
         "1. Seluruh syarat DRAFT terpenuhi.\n2. Nomor WhatsApp valid minimal 9 digit, diawali '08' atau '62'.\n3. Minimal 1 gambar terunggah di bucket 'umkm-products' (WebP/JPEG max 2MB).\n4. Deskripsi komoditas terisi jelas.", 
         "DI-RENDER PENUH pada peta Leaflet.js dengan penanda warna kategori, muncul di katalog UMKM, sitemap.xml, dan dapat dihubungi via WA direct link.", 
         "Public Read Enabled melalui API Next.js Server-side caching (ISR) tanpa risiko PostgREST overload."),
        ("ARCHIVED", 
         "1. Pelaku usaha tutup sementara, komoditas musiman habis panen, atau objek wisata direnovasi.\n2. Integritas foreign key dan data panen tahunan tetap dipertahankan (soft cascade protection).", 
         "TIDAK DI-RENDER pada peta publik. Data historis panen tetap tampil pada laporan statistik desa untuk keperluan transparansi tahunan.", 
         "RLS Policy mengunci pembaruan publik; hanya admin desa yang memiliki hak restore status ke PUBLISHED.")
    ]

    t_v2 = doc.add_table(rows=len(rows_v2) + 1, cols=len(col_widths_v1))
    t_v2.alignment = WD_TABLE_ALIGNMENT.CENTER
    for idx, title in enumerate(headers_v2):
        cell = t_v2.rows[0].cells[idx]
        cell.width = col_widths_v1[idx]
        create_styled_cell(cell, title, size_pt=8, bold=True, color_rgb=COLOR_WHITE,
                           align=WD_ALIGN_PARAGRAPH.CENTER, bg_color=COLOR_PRIMARY_DARK, border_color=BORDER_LIGHT,
                           top_margin=100, bottom_margin=100, left_margin=50, right_margin=50)

    for r_idx, row_data in enumerate(rows_v2):
        row = t_v2.rows[r_idx + 1]
        base_bg = BG_ROW_ALT if (r_idx % 2 == 1) else BG_WHITE
        for c_idx, val in enumerate(row_data):
            cell = row.cells[c_idx]
            cell.width = col_widths_v1[c_idx]
            bold = True if c_idx == 0 else False
            color = (4, 120, 87) if (c_idx == 0 and val == "PUBLISHED") else ((180, 83, 9) if val == "DRAFT" else COLOR_SLATE_DARK)
            create_styled_cell(cell, val, size_pt=7.5, bold=bold, color_rgb=color,
                               align=WD_ALIGN_PARAGRAPH.LEFT, bg_color=base_bg, border_color=BORDER_ROW,
                               top_margin=65, bottom_margin=65, left_margin=50, right_margin=50)

    for r in t_v2.rows:
        for c_idx, cell in enumerate(r.cells):
            cell.width = col_widths_v1[c_idx]

    doc.add_paragraph().paragraph_format.space_after = Pt(10)

    # ---------------------------------------------------------------------------
    # BAGIAN 8: ANALISIS TCO 3 TAHUN & REKOMENDASI KEPUTUSAN
    # ---------------------------------------------------------------------------
    p_sec8 = doc.add_paragraph()
    p_sec8.paragraph_format.space_before = Pt(8)
    p_sec8.paragraph_format.space_after = Pt(3)
    add_run(p_sec8, "VIII. Analisis Total Cost of Ownership (TCO 3 Tahun) & Rekomendasi Keputusan", size_pt=11.5, bold=True, color_rgb=(4, 120, 87))

    col_widths_tco = [Inches(2.2), Inches(1.1), Inches(1.1), Inches(1.1), Inches(1.17)]
    headers_tco = ["Tech Stack Arsitektur", "Tahun ke-1", "Tahun ke-2", "Tahun ke-3", "Total 3 Tahun"]
    
    rows_tco = [
        ("Model 1: Next.js + VPS Hostinger KVM 2 + Laravel", "Rp 32.076.588", "Rp 4.822.228", "Rp 4.822.228", "Rp 41.721.044"),
        ("Model 2: Vue.js + VPS Hostinger KVM 2 + Laravel", "Rp 30.076.588", "Rp 4.822.228", "Rp 4.822.228", "Rp 39.721.044"),
        ("Model 3 (Rekomendasi AGENTS.md): Next.js + Vercel + Supabase (.desa.id)", "Rp 23.055.000", "Rp 55.000", "Rp 55.000", "Rp 23.165.000"),
        ("Model 3 Alternatif: Next.js + Vercel + Supabase (.id Hostinger)", "Rp 23.234.099", "Rp 270.000", "Rp 270.000", "Rp 23.774.099")
    ]

    table_tco = doc.add_table(rows=len(rows_tco) + 1, cols=len(col_widths_tco))
    table_tco.alignment = WD_TABLE_ALIGNMENT.CENTER

    hdr_tco = table_tco.rows[0]
    for idx, title in enumerate(headers_tco):
        cell = hdr_tco.cells[idx]
        cell.width = col_widths_tco[idx]
        create_styled_cell(cell, title, size_pt=8, bold=True, color_rgb=COLOR_WHITE,
                           align=WD_ALIGN_PARAGRAPH.CENTER, bg_color=COLOR_PRIMARY, border_color=BORDER_LIGHT,
                           top_margin=100, bottom_margin=100, left_margin=50, right_margin=50)

    for r_idx, row_data in enumerate(rows_tco):
        row = table_tco.rows[r_idx + 1]
        is_rec = "Rekomendasi" in row_data[0]
        bg = BG_HIGHLIGHT if is_rec else (BG_ROW_ALT if (r_idx % 2 == 1) else BG_WHITE)
        for c_idx, val in enumerate(row_data):
            cell = row.cells[c_idx]
            cell.width = col_widths_tco[c_idx]
            bold = True if (is_rec or c_idx in (0, 4)) else False
            color = (4, 120, 87) if is_rec else COLOR_SLATE_DARK
            align = WD_ALIGN_PARAGRAPH.LEFT if c_idx == 0 else WD_ALIGN_PARAGRAPH.RIGHT
            create_styled_cell(cell, val, size_pt=8, bold=bold, color_rgb=color,
                               align=align, bg_color=bg, border_color=BORDER_ROW,
                               top_margin=70, bottom_margin=70, left_margin=50, right_margin=50)

    for r in table_tco.rows:
        for c_idx, cell in enumerate(r.cells):
            cell.width = col_widths_tco[c_idx]

    # Rekomendasi
    p_rek = doc.add_paragraph()
    p_rek.paragraph_format.space_before = Pt(8)
    p_rek.paragraph_format.space_after = Pt(2)
    add_run(p_rek, "Rekomendasi Keputusan Bagi Pemerintah Desa Pengadangan Barat:", size_pt=9.5, bold=True, color_rgb=COLOR_SLATE_DARK)

    reks = [
        "Pemerintah Desa sangat disarankan memilih Model 3 (Next.js + Vercel Serverless + Supabase Managed Cloud Free Tier + Domain .desa.id).",
        "Efisiensi Penghematan Luar Biasa: Menghemat Rp 9.021.588 di tahun pertama (28,1% lebih hemat dibanding Model 1) dan menghemat Rp 18.556.044 (44,5%) akumulasi biaya selama 3 tahun.",
        "Kemandirian Berkelanjutan: Tidak membebani aparatur desa dengan pemeliharaan server Linux/Docker dan terhindar dari risiko server down.",
        "Legitimasi Resmi Pemerintah: Penggunaan domain pengadanganbarat.desa.id memberikan reputasi resmi instansi pemerintah desa di mata publik dan mesin pencari Google."
    ]
    for r in reks:
        p_r = doc.add_paragraph()
        p_r.paragraph_format.left_indent = Inches(0.2)
        p_r.paragraph_format.space_before = Pt(1)
        p_r.paragraph_format.space_after = Pt(1)
        add_run(p_r, "•  " + r, size_pt=8, color_rgb=(71, 85, 105))

    doc.add_paragraph().paragraph_format.space_after = Pt(14)

    # ---------------------------------------------------------------------------
    # BAGIAN 9: LEMBAR PENGESAHAN
    # ---------------------------------------------------------------------------
    sig_table = doc.add_table(rows=1, cols=3)
    sig_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    sig_widths = [Inches(2.3), Inches(1.8), Inches(2.57)]

    p_s1 = sig_table.rows[0].cells[0].paragraphs[0]
    p_s1.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_run(p_s1, "Mengetahui,\nKepala Desa Pengadangan Barat\n\n\n\n\n", size_pt=8.5, bold=True)
    add_run(p_s1, "( ................................................ )\nNIP. -", size_pt=8.5)

    p_s2 = sig_table.rows[0].cells[1].paragraphs[0]
    p_s2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_run(p_s2, "Memeriksa,\nKaur Keuangan / Bendahara\n\n\n\n\n", size_pt=8.5, bold=True)
    add_run(p_s2, "( ................................................ )\nPerangkat Desa", size_pt=8.5)

    p_s3 = sig_table.rows[0].cells[2].paragraphs[0]
    p_s3.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_run(p_s3, "Pengadangan Barat, 15 September 2026\nKoordinator Tim Pengembang IT\n\n\n\n\n", size_pt=8.5, bold=True)
    add_run(p_s3, "( Tim Fullstack GIS Engineer )\nLead Developer", size_pt=8.5)

    for idx, cell in enumerate(sig_table.rows[0].cells):
        cell.width = sig_widths[idx]
        set_cell_margins(cell, top=60, bottom=60, left=40, right=40)
        set_cell_borders(cell)

    out_filename = "RAB_Pengembangan_WebGIS_Pengadangan_Barat.docx"
    doc.save(out_filename)
    print(f"Successfully generated {out_filename}")

if __name__ == "__main__":
    main()
