import { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  BarChart3,
  BookOpen,
  Bookmark,
  CheckCircle2,
  Coins,
  Eye,
  Film,
  Globe,
  Heart,
  Image as ImageIcon,
  LogIn,
  MessageCircle,
  MessageSquare,
  Play,
  PlaySquare,
  Printer,
  Radio,
  Search,
  Send,
  Settings,
  Share2,
  ShieldCheck,
  ShoppingBag,
  SignalLow,
  Sparkles,
  Store,
  Tv,
  Volume2,
} from 'lucide-react';
import type { Language, MainTab } from '../types/slive';

interface UserGuideViewProps {
  lang: Language;
  onBack: () => void;
  onNavigateTab: (tab: MainTab) => void;
}

export function UserGuideView({ lang, onBack, onNavigateTab }: UserGuideViewProps) {
  const [guideTab, setGuideTab] = useState<'buyer' | 'seller'>('buyer');
  const isId = lang === 'id';

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="print-reset-container space-y-6">
      {/* Top Action Bar (hidden when printing PDF) */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] px-3 rounded-xl bg-[#131924] border border-white/10 text-xs font-semibold text-slate-200 hover:text-white inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isId ? 'Kembali' : 'Back'}</span>
        </button>

        <button
          type="button"
          onClick={handlePrint}
          className="min-h-[40px] px-4 rounded-xl bg-[#10B981] hover:bg-[#34D399] text-[#051314] text-xs font-bold inline-flex items-center gap-2 transition-colors"
        >
          <Printer className="w-4 h-4 shrink-0" />
          <span>{isId ? 'Cetak / Simpan PDF' : 'Print / Save PDF'}</span>
        </button>
      </div>

      {/* Hero Banner */}
      <div className="print-reset-container rounded-3xl bg-[#131924] border border-white/[0.08] p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#10B981]">
          <BookOpen className="w-4 h-4 shrink-0" />
          <span>
            {isId
              ? 'Panduan Ekosistem · Platform Resmi PT Media Samudera Kepri (SLive v1.0.0)'
              : 'Ecosystem Guide · Official Platform of PT Media Samudera Kepri (SLive v1.0.0)'}
          </span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          {isId
            ? 'Panduan Penggunaan SLive (Pembeli & UMKM)'
            : 'SLive User Guide (Buyers & MSME Sellers)'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
          {isId
            ? 'Pelajari langkah lengkap menonton video pendek 5 detik, menonton Siaran Live UMKM, memesan produk terverifikasi via SMessaging, hingga mengelola toko lewat SLive Studio.'
            : 'Complete step-by-step walkthrough for browsing 5-second vertical videos, watching MSME Live Streams, ordering via SMessaging, and publishing from SLive Studio.'}
        </p>

        {/* 2 Main Guide Tabs */}
        <div className="print:hidden pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setGuideTab('buyer')}
            className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border transition-colors ${
              guideTab === 'buyer'
                ? 'bg-[#10B981] text-[#051314] border-[#10B981]'
                : 'bg-[#090E17] text-slate-300 border-white/10 hover:text-white'
            }`}
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>
              {isId ? 'Untuk Pembeli / Anggota Biasa' : 'For Buyers / Regular Members'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setGuideTab('seller')}
            className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border transition-colors ${
              guideTab === 'seller'
                ? 'bg-[#10B981] text-[#051314] border-[#10B981]'
                : 'bg-[#090E17] text-slate-300 border-white/10 hover:text-white'
            }`}
          >
            <Store className="w-4 h-4 shrink-0" />
            <span>
              {isId ? 'Untuk Penjual / Pelaku UMKM' : 'For Sellers / MSME Merchants'}
            </span>
          </button>
        </div>
      </div>

      {/* TAB 1: BUYER GUIDE */}
      {guideTab === 'buyer' && (
        <div className="space-y-4">
          {/* Step 1: Navigasi Web & Android APK */}
          <article className="print-reset-container rounded-2xl bg-[#131924] border border-white/[0.08] p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#10B981]/20 border border-[#10B981]/40 text-[#10B981] text-xs font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <h2 className="text-base font-bold text-white">
                  {isId
                    ? 'Membuka Aplikasi & Navigasi Utama (Web & APK Android)'
                    : 'Opening the App & Main Navigation (Web & Android APK)'}
                </h2>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {isId
                ? 'Pada HP/Android APK, bagian atas hanya menampilkan logo SLive agar layar lega. Gunakan bilah navigasi bawah 4 tab: For You, Live, Etalase, dan Pengaturan. Pada Desktop Web, gunakan Sidebar kiri tetap yang juga dilengkapi kolom pencarian "Cari produk UMKM...", tombol Masuk, pemilih bahasa ID | EN, tombol Pasang App, dan tautan SMessaging.'
                : 'On Mobile/Android APK, the top bar shows only the SLive logo for a clean screen, paired with a 4-tab bottom bar: For You, Live, Showcase, and Settings. On Desktop Web, use the fixed left Sidebar with quick search, Sign In, ID | EN switch, Install App, and SMessaging CTA.'}
            </p>

            {/* Mini Dark-Theme UI Preview: 4 Bottom Tabs */}
            <div className="rounded-xl bg-[#090E17] border border-white/10 p-3">
              <p className="text-[11px] font-semibold text-slate-400 mb-2">
                {isId ? 'Pratinjau Bilah Navigasi 4 Tab SLive:' : 'SLive 4-Tab Navigation Preview:'}
              </p>
              <div className="grid grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => onNavigateTab('foryou')}
                  className="rounded-xl bg-[#111827] border border-[#10B981]/40 p-2 flex flex-col items-center gap-1 text-teal-300 print:border-slate-300"
                >
                  <PlaySquare className="w-4 h-4" />
                  <span className="text-[11px] font-semibold">For You</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('live')}
                  className="rounded-xl bg-[#111827] border border-white/10 p-2 flex flex-col items-center gap-1 text-slate-200 print:border-slate-300"
                >
                  <Radio className="w-4 h-4 text-rose-400" />
                  <span className="text-[11px] font-semibold">Live</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('etalase')}
                  className="rounded-xl bg-[#111827] border border-white/10 p-2 flex flex-col items-center gap-1 text-slate-200 print:border-slate-300"
                >
                  <ShoppingBag className="w-4 h-4 text-[#10B981]" />
                  <span className="text-[11px] font-semibold">
                    {isId ? 'Etalase' : 'Showcase'}
                  </span>
                </button>
                <div className="rounded-xl bg-[#111827] border border-white/10 p-2 flex flex-col items-center gap-1 text-slate-200 print:border-slate-300">
                  <Settings className="w-4 h-4 text-[#06B6D4]" />
                  <span className="text-[11px] font-semibold">
                    {isId ? 'Pengaturan' : 'Settings'}
                  </span>
                </div>
              </div>
            </div>
          </article>

          {/* Step 2: Menonton For You */}
          <article className="print-reset-container rounded-2xl bg-[#131924] border border-white/[0.08] p-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#10B981]/20 border border-[#10B981]/40 text-[#10B981] text-xs font-bold flex items-center justify-center shrink-0">
                2
              </span>
              <h2 className="text-base font-bold text-white">
                {isId
                  ? 'Menonton Video Pendek 5 Detik di Tab "For You"'
                  : 'Watching 5-Second Short Videos in "For You"'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_220px] gap-4 items-start">
              <ul className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed list-disc pl-5">
                <li>
                  {isId
                    ? 'Geser layar ke atas/bawah di HP/APK untuk berpindah video (scroll-snap penuh), atau klik kartu video pada grid Desktop untuk membuka Theater Modal.'
                    : 'Swipe up/down on Mobile/APK to snap smoothly between clips, or click any video card on Desktop to launch the Theater Modal.'}
                </li>
                <li>
                  {isId
                    ? 'Ketuk video untuk Play/Pause, dan ketuk ikon suara di kanan atas (atau pil "Ketuk untuk suara") apabila browser memblokir audio awal.'
                    : 'Tap the backdrop to Play/Pause, and tap the top-right audio toggle ("Tap for sound") if browser autoplay muted it.'}
                </li>
                <li>
                  {isId
                    ? 'Gunakan tombol aksi kanan: Suka, Komen, Simpan, Produk, dan Bagikan.'
                    : 'Use right-side action buttons: Like, Comments, Save, Product, and Share.'}
                </li>
                <li>
                  {isId
                    ? 'Ketuk pil produk di kiri bawah untuk membuka detail & varian. Setiap 5 video akan muncul 1 kartu "Iklan · Sponsored" Google AdMob Native secara rapi.'
                    : 'Tap the bottom-left pinned product pill to inspect variants. Every 5 clips, one clean Google AdMob Native "Ad · Sponsored" card appears.'}
                </li>
              </ul>

              {/* Mini Visual Card: VideoCard Layout */}
              <div className="rounded-2xl bg-[#090E17] border border-white/10 p-3 space-y-2.5">
                <div className="flex items-center justify-between text-[10px] text-slate-300">
                  <span className="px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10">
                    1/6 · Tanjungpinang · 1080p HD
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#06B6D4]/20 text-[#67E8F9] font-bold">
                    <Volume2 className="w-3 h-3" />
                    {isId ? 'Suara' : 'Sound'}
                  </span>
                </div>

                <div className="flex items-end justify-between gap-2 pt-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-white">
                      <span className="truncate">VINANA Chips</span>
                      <BadgeCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                    </div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] border border-white/15 px-2 py-1 text-[10px] text-teal-300 font-semibold">
                      <ShoppingBag className="w-3 h-3" />
                      <span>Rp 25.000</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-1.5 text-slate-200">
                    <Heart className="w-3.5 h-3.5 text-rose-400" />
                    <MessageSquare className="w-3.5 h-3.5" />
                    <Bookmark className="w-3.5 h-3.5 text-amber-300" />
                    <ShoppingBag className="w-3.5 h-3.5 text-teal-400" />
                    <Share2 className="w-3.5 h-3.5" />
                  </div>
                </div>

                <div className="flex items-center gap-1.5 pt-1 text-[10px] text-slate-400">
                  <Play className="w-3 h-3 text-teal-400" />
                  <div className="flex-1 h-1 rounded-full bg-white/15 overflow-hidden">
                    <div className="w-2/3 h-full bg-teal-400" />
                  </div>
                  <span className="tabular-nums">0:05</span>
                </div>
              </div>
            </div>
          </article>

          {/* Step 3: Live UMKM */}
          <article className="print-reset-container rounded-2xl bg-[#131924] border border-white/[0.08] p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#10B981]/20 border border-[#10B981]/40 text-[#10B981] text-xs font-bold flex items-center justify-center shrink-0">
                3
              </span>
              <h2 className="text-base font-bold text-white">
                {isId
                  ? 'Memilih & Menonton Siaran di Tab "Live UMKM"'
                  : 'Browsing & Watching in "Live MSME"'}
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {isId
                ? 'Halaman Live menggunakan tampilan Grid-First yang ringkas: saring kategori (Semua, Kuliner Kepri, Batik & Fesyen, Kopi & Minuman, Kriya & Anyaman), lalu ketuk kartu atau tombol "Tonton Live" untuk membuka ruang siaran. Di dalam ruang siaran, Anda dapat mengetuk "Etalase Siaran" (ketuk untuk sematkan), mengirim pesan di "Obrolan Langsung Penonton", atau menekan tombol hati untuk apresiasi.'
                : 'The Live tab opens with a clean Grid-First view: filter categories, then tap any card or "Watch Live" to open the Live Room. Inside the room, switch pinned items in "Live Basket", ask questions in "Live Viewer Chat", or tap the floating heart button.'}
            </p>

            <div className="rounded-xl bg-[#090E17] border border-white/10 p-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold">
                  LIVE
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.06] text-[11px] text-white tabular-nums">
                  <Eye className="w-3 h-3" /> 342
                </span>
                <span className="text-xs font-semibold text-white">VINANA Chips</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-teal-400 text-[#051314] text-[11px] font-bold inline-flex items-center gap-1">
                  <Radio className="w-3 h-3" /> {isId ? 'Tonton Live' : 'Watch Live'}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white/[0.08] text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1">
                  <Send className="w-3 h-3" /> Chat
                </span>
              </div>
            </div>
          </article>

          {/* Step 4: Etalase & Checkout SMessaging */}
          <article className="print-reset-container rounded-2xl bg-[#131924] border border-white/[0.08] p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#10B981]/20 border border-[#10B981]/40 text-[#10B981] text-xs font-bold flex items-center justify-center shrink-0">
                4
              </span>
              <h2 className="text-base font-bold text-white">
                {isId
                  ? 'Belanja di "Etalase Produk" & Pesan via SMessaging'
                  : 'Shopping in "Product Showcase" & Ordering via SMessaging'}
              </h2>
            </div>

            <ul className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed list-disc pl-5">
              <li>
                {isId
                  ? 'Gunakan kotak pencarian ("Cari produk, toko, atau kota...") dan chip kategori untuk menemukan produk lokal Kepri lengkap dengan badge Halal & P-IRT Resmi.'
                  : 'Use the search bar and category chips to find verified Kepri MSME items displaying Halal & Official P-IRT badges.'}
              </li>
              <li>
                {isId
                  ? 'Ketuk produk atau tombol "Detail" untuk membuka Laci Produk (ProductDrawer) yang menampilkan status "Verified Legalitas & Export-Ready", pilihan Varian Rasa & Berat, tombol Bagikan, serta pratinjau pesan otomatis.'
                  : 'Tap any item or "Details" to open the Product Drawer showing legal readiness, Flavor & Weight variants, Share button, and auto-message preview.'}
              </li>
              <li>
                {isId
                  ? 'Ketuk tombol "Beli / Chat Penjual di SMessaging" — pesan pesanan otomatis tersalin dan aplikasi membuka chat penjual di app.smessaging.web.id secara langsung.'
                  : 'Tap "Buy / Chat Seller on SMessaging" — your pre-filled order message is copied and opens directly in app.smessaging.web.id.'}
              </li>
            </ul>

            <div className="rounded-xl bg-[#090E17] border border-white/10 p-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-emerald-300 font-semibold">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Verified Legalitas &amp; Export-Ready · Halal &amp; P-IRT Resmi</span>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-teal-400 text-[#051314] text-xs font-bold inline-flex items-center gap-1.5">
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{isId ? 'Beli / Chat Penjual di SMessaging' : 'Buy / Chat Seller on SMessaging'}</span>
              </span>
            </div>
          </article>

          {/* Step 5: Pengaturan Bahasa, Mata Uang & Hemat Kuota */}
          <article className="print-reset-container rounded-2xl bg-[#131924] border border-white/[0.08] p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#10B981]/20 border border-[#10B981]/40 text-[#10B981] text-xs font-bold flex items-center justify-center shrink-0">
                5
              </span>
              <h2 className="text-base font-bold text-white">
                {isId
                  ? 'Pengaturan Bahasa, Mata Uang Lintas Batas & Mode Hemat Kuota'
                  : 'Language, Cross-Border Currency & Data Saver Mode'}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-xl bg-[#090E17] border border-white/10 p-3 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-[#06B6D4]">
                  <Globe className="w-4 h-4" />
                  <span>{isId ? 'Bahasa Antarmuka' : 'Interface Language'}</span>
                </div>
                <p className="text-slate-300">
                  {isId ? 'Pilih ID atau EN secara instan di seluruh layar.' : 'Switch ID or EN instantly across all screens.'}
                </p>
              </div>
              <div className="rounded-xl bg-[#090E17] border border-white/10 p-3 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-teal-300">
                  <Coins className="w-4 h-4" />
                  <span>{isId ? 'Mata Uang Tampilan' : 'Display Currency'}</span>
                </div>
                <p className="text-slate-300">
                  {isId ? 'Konversi otomatis IDR, SGD, MYR, dan USD.' : 'Instant conversion across IDR, SGD, MYR, and USD.'}
                </p>
              </div>
              <div className="rounded-xl bg-[#090E17] border border-white/10 p-3 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-[#10B981]">
                  <SignalLow className="w-4 h-4" />
                  <span>{isId ? 'Mode Hemat Kuota' : 'Data Saver Mode'}</span>
                </div>
                <p className="text-slate-300">
                  {isId ? 'Turunkan ke 360p agar hemat kuota di pulau-pulau Kepri.' : 'Switches streams to 360p for island networks.'}
                </p>
              </div>
            </div>
          </article>
        </div>
      )}

      {/* TAB 2: SELLER / MSME GUIDE */}
      {guideTab === 'seller' && (
        <div className="space-y-4">
          {/* Seller Step 1 */}
          <article className="print-reset-container rounded-2xl bg-[#131924] border border-white/[0.08] p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#10B981]/20 border border-[#10B981]/40 text-[#10B981] text-xs font-bold flex items-center justify-center shrink-0">
                1
              </span>
              <h2 className="text-base font-bold text-white">
                {isId
                  ? 'Daftar atau Masuk Sebagai "Penjual UMKM"'
                  : 'Register or Sign In as an "MSME Seller"'}
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {isId
                ? 'Buka tab Pengaturan lalu tekan "Masuk / Daftar SLive". Pilih tab "Daftar", ketuk peran "Penjual UMKM", lalu lengkapi Nama Lengkap / Nama Toko, Username, Kota / Kabupaten di Kepri, WhatsApp atau Email, dan Kata Sandi (atau gunakan "Masuk dengan Google").'
                : 'Open Settings and tap "Sign In / Register SLive". Select "Register", pick the "MSME Seller" role, enter Store Name, Username, Kepri City, WhatsApp/Email, and Password (or tap "Continue with Google").'}
            </p>

            <div className="rounded-xl bg-[#090E17] border border-white/10 p-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="px-3 py-1.5 rounded-lg bg-teal-400 text-[#051314] font-bold inline-flex items-center gap-1.5">
                <LogIn className="w-3.5 h-3.5" />
                {isId ? 'Masuk / Daftar SLive' : 'Sign In / Register SLive'}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#111827] border border-[#10B981]/40 text-[#10B981] font-semibold">
                {isId ? 'Peran: Penjual UMKM' : 'Role: MSME Seller'}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#111827] border border-white/10 text-slate-300">
                {isId ? 'Lencana: UMKM Terverifikasi' : 'Badge: Verified MSME'}
              </span>
            </div>
          </article>

          {/* Seller Step 2 */}
          <article className="print-reset-container rounded-2xl bg-[#131924] border border-white/[0.08] p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#10B981]/20 border border-[#10B981]/40 text-[#10B981] text-xs font-bold flex items-center justify-center shrink-0">
                2
              </span>
              <h2 className="text-base font-bold text-white">
                {isId
                  ? 'Lengkapi Profil Toko & Handle SMessaging'
                  : 'Complete Store Profile & SMessaging Handle'}
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {isId
                ? 'Ketuk "Lihat Profil & Produk Saya" untuk melihat ringkasan Mengikuti, Pengikut, dan Suka, serta sub-tab Video Disimpan, Disukai, dan Produk Saya. Saat mengunggah produk, isi kolom Handle SMessaging (misal: vinanachips.tpi) agar seluruh tombol beli mengarahkan pesanan langsung ke obrolan SMessaging toko Anda.'
                : 'Tap "View Profile & My Products" to check Following, Followers, Likes, and your Saved/Liked/My Products tabs. Fill in your SMessaging Handle (e.g., vinanachips.tpi) so buyer checkout links open straight to your store chat.'}
            </p>
          </article>

          {/* Seller Step 3: SLive Studio */}
          <article className="print-reset-container rounded-2xl bg-[#131924] border border-white/[0.08] p-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#10B981]/20 border border-[#10B981]/40 text-[#10B981] text-xs font-bold flex items-center justify-center shrink-0">
                3
              </span>
              <h2 className="text-base font-bold text-white">
                {isId
                  ? 'Unggah Video, Foto Produk & Mulai Live via "SLive Studio"'
                  : 'Upload Videos, Photos & Start Live via "SLive Studio"'}
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {isId
                ? 'Di halaman Profil, tekan tombol "+ Buat / SLive Studio" untuk membuka studio khusus UMKM yang bersih tanpa filter ramai:'
                : 'On your Profile page, tap "+ Buat / SLive Studio" to open the clean MSME-focused studio:'}
            </p>

            {/* Mini Dark-Theme Studio Flow Preview */}
            <div className="rounded-xl bg-[#090E17] border border-white/10 p-3.5 space-y-3">
              <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold">
                <div className="rounded-lg bg-[#10B981] text-[#051314] py-2 px-2 flex items-center justify-center gap-1">
                  <Film className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{isId ? 'Video Produk' : 'Product Video'}</span>
                </div>
                <div className="rounded-lg bg-[#111827] border border-white/10 text-slate-200 py-2 px-2 flex items-center justify-center gap-1">
                  <ImageIcon className="w-3.5 h-3.5 shrink-0 text-[#10B981]" />
                  <span className="truncate">{isId ? 'Foto & Etalase' : 'Photo & Catalog'}</span>
                </div>
                <div className="rounded-lg bg-[#111827] border border-white/10 text-slate-200 py-2 px-2 flex items-center justify-center gap-1">
                  <Radio className="w-3.5 h-3.5 shrink-0 text-rose-400" />
                  <span className="truncate">{isId ? 'Siaran Live' : 'Live Stream'}</span>
                </div>
              </div>

              <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                <li>
                  <strong className="text-white">
                    {isId ? 'Langkah 1 (Media):' : 'Step 1 (Media):'}
                  </strong>{' '}
                  {isId
                    ? 'Pilih video 5–30 detik / rekam kamera, atau unggah hingga 3 foto produk 1:1 beserta Harga Rp, Stok, dan Nomor Halal / P-IRT.'
                    : 'Choose a 5–30s clip / record camera, or upload up to 3 square photos with IDR price, stock, and Halal / P-IRT ID.'}
                </li>
                <li>
                  <strong className="text-white">
                    {isId ? 'Langkah 2 (Detail Tayangan & Pratinjau):' : 'Step 2 (Post Details & Preview):'}
                  </strong>{' '}
                  {isId
                    ? 'Atur thumbnail "Sampul" + tombol "+", ketik "Judul Menarik" dan "Narasi / Deskripsi Produk", tambah tagar cepat (#KulinerKepri, #Halal), pilih kota Kepri, tautkan produk Etalase, ketuk "Pratinjau", lalu pilih "Simpan Draf" atau "Tayangkan ke SLive".'
                    : 'Set Cover thumbnail + "+", enter Catchy Title & Narrative, tap quick hashtags, choose Kepri city, link a Showcase item, tap Preview, then Save Draft or Publish to SLive.'}
                </li>
                <li>
                  <strong className="text-white">
                    {isId ? 'Tab Siaran Live:' : 'Live Stream Tab:'}
                  </strong>{' '}
                  {isId
                    ? 'Isi judul siaran, pilih produk tersemat, pilih kota, aktifkan Mode Hemat Kuota jika perlu, lalu klik "Mulai Siaran Live".'
                    : 'Enter stream title, pick pinned product and city, toggle Data Saver if needed, then tap "Start Live Broadcast".'}
                </li>
              </ul>
            </div>
          </article>

          {/* Seller Step 4: Analitik & Rewarded Boost */}
          <article className="print-reset-container rounded-2xl bg-[#131924] border border-white/[0.08] p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#10B981]/20 border border-[#10B981]/40 text-[#10B981] text-xs font-bold flex items-center justify-center shrink-0">
                4
              </span>
              <h2 className="text-base font-bold text-white">
                {isId
                  ? 'Pantau Analitik & Naikkan Produk via AdMob Rewarded'
                  : 'Track Analytics & Boost Products via AdMob Rewarded'}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[#090E17] border border-white/10 p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-[#06B6D4]">
                  <BarChart3 className="w-4 h-4 shrink-0" />
                  <span>{isId ? 'Analitik & Performa UMKM' : 'MSME Analytics & Performance'}</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  {isId
                    ? 'Pantau metrik Total Tayangan Video, Puncak Penonton Live, Klik ke SMessaging, Estimasi GMV Bulanan, serta grafik tren 7 hari terakhir.'
                    : 'Monitor Total Video Views, Peak Live Viewers, SMessaging Clicks, Estimated Monthly GMV, and the 7-day trend chart.'}
                </p>
              </div>

              <div className="rounded-xl bg-[#090E17] border border-amber-400/30 p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-amber-300">
                  <Tv className="w-4 h-4 shrink-0" />
                  <span>
                    {isId
                      ? 'Tonton Iklan untuk Naikkan Produk (Rewarded)'
                      : 'Watch Ad to Boost Product (Rewarded)'}
                  </span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  {isId
                    ? 'Di sub-tab Produk Saya, tonton 1 iklan singkat AdMob Rewarded agar seluruh produk Anda mendapat lencana "Diprioritaskan" dan tampil di urutan atas Etalase.'
                    : 'In My Products, watch one short AdMob Rewarded ad to tag your store items as "Prioritized" at the top of the Showcase.'}
                </p>
              </div>
            </div>
          </article>

          {/* Seller Step 5: Reply in SMessaging */}
          <article className="print-reset-container rounded-2xl bg-[#131924] border border-white/[0.08] p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#10B981]/20 border border-[#10B981]/40 text-[#10B981] text-xs font-bold flex items-center justify-center shrink-0">
                5
              </span>
              <h2 className="text-base font-bold text-white">
                {isId
                  ? 'Melayani Pembeli & Konfirmasi Pengiriman di SMessaging'
                  : 'Responding to Buyers & Confirming Orders on SMessaging'}
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {isId
                ? 'Setiap calon pembeli yang mengetuk "Beli / Chat Penjual di SMessaging" otomatis membawa format pesan berisi nama produk, varian yang dipilih, dan harga. Anda cukup menjawab ketersediaan stok, ongkos kirim (Kepri, Nasional, atau Batam–Singapura), dan menyelesaikan pembayaran langsung di ruang obrolan SMessaging.'
                : 'Every buyer tapping "Buy / Chat Seller on SMessaging" sends a structured message containing product name, selected variant, and price. Reply with stock, shipping fee (Kepri, Nationwide, or Batam–Singapore), and confirm delivery directly in SMessaging.'}
            </p>

            <div className="flex flex-wrap items-center gap-2 text-xs text-[#10B981] font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                samuderakepri.co.id → app.smessaging.web.id → live.smessaging.web.id
              </span>
            </div>
          </article>
        </div>
      )}

      {/* Quick Action Footer */}
      <div className="print:hidden rounded-2xl bg-[#111827] border border-white/[0.08] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <Sparkles className="w-4 h-4 text-[#10B981] shrink-0" />
          <span>
            {isId
              ? 'Siap mencoba langsung fitur video vertikal, live streaming, atau etalase?'
              : 'Ready to try vertical videos, live broadcasts, or the MSME showcase?'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateTab('foryou')}
            className="min-h-[38px] px-3.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-white text-xs font-semibold"
          >
            For You
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('etalase')}
            className="min-h-[38px] px-3.5 rounded-xl bg-[#10B981] hover:bg-[#34D399] text-[#051314] text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{isId ? 'Buka Etalase' : 'Open Showcase'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
