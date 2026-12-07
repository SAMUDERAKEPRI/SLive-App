import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Mail, ShieldCheck, Trash2 } from 'lucide-react';
import type { Language } from '../types/slive';
import { SafeImage } from './SafeImage';

interface PublicLegalPageProps {
  route: '/privacy' | '/delete-account';
  lang: Language;
  onExitRoute: () => void;
  onDeleteAccountData: () => Promise<void>;
}

export function PublicLegalPage({
  route,
  lang,
  onExitRoute,
  onDeleteAccountData,
}: PublicLegalPageProps) {
  const [confirmContact, setConfirmContact] = useState('');
  const [deletedDone, setDeletedDone] = useState(false);

  const isPrivacy = route === '/privacy';

  const handleRequestDeletion = async (e: React.FormEvent) => {
    e.preventDefault();
    await onDeleteAccountData();
    setDeletedDone(true);
    setConfirmContact('');
  };

  return (
    <div className="min-h-[100dvh] bg-[#0B0F17] text-[#F1F5F9] overflow-y-auto android-scroll">
      <header className="border-b border-white/[0.08] bg-[#0B0F17]/95 backdrop-blur-md pt-[env(safe-area-inset-top)]">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <SafeImage
              src="/brand/favicon-1.png"
              alt="Logo SLive"
              fallbackLabel="S"
              fallbackVariant="avatar"
              className="w-7 h-7 rounded-lg object-cover border border-white/15 shrink-0"
            />
            <span className="font-display text-lg font-extrabold tracking-tight">
              <span className="text-[#06B6D4]">S</span>
              <span className="text-white">Live</span>
            </span>
          </div>

          <button
            type="button"
            onClick={onExitRoute}
            className="min-h-[38px] px-3.5 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#051314] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'Back to SLive' : 'Kembali ke SLive'}</span>
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6 pb-16">
        {isPrivacy ? (
          <article className="rounded-3xl bg-[#131924] border border-white/[0.08] p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#06B6D4]">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>
                {lang === 'en'
                  ? 'Official Platform of PT Media Samudera Kepri (SLive v1.0.0) · PSE Policy'
                  : 'Platform Resmi PT Media Samudera Kepri (SLive v1.0.0) · Kebijakan PSE'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {lang === 'en'
                ? 'Official Privacy Policy — SLive (live.smessaging.web.id)'
                : 'Kebijakan Privasi Resmi SLive (live.smessaging.web.id)'}
            </h1>

            <p className="text-xs text-slate-400">
              {lang === 'en' ? 'Effective Date: December 2026' : 'Tanggal Berlaku: Desember 2026'}
            </p>

            <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
              <h2 className="text-base font-bold text-white">
                {lang === 'en' ? '1. Data Controller & Ecosystem' : '1. Penyelenggara & Ekosistem'}
              </h2>
              <p>
                {lang === 'en'
                  ? 'SLive is operated by PT Media Samudera Kepri as part of the samuderakepri.co.id → app.smessaging.web.id → live.smessaging.web.id digital MSME commerce ecosystem.'
                  : 'SLive dikelola oleh PT Media Samudera Kepri sebagai bagian dari ekosistem media dan perdagangan UMKM samuderakepri.co.id → app.smessaging.web.id → live.smessaging.web.id.'}
              </p>
            </section>

            <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
              <h2 className="text-base font-bold text-white">
                {lang === 'en' ? '2. Data Collected' : '2. Data yang Dikumpulkan'}
              </h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  {lang === 'en'
                    ? 'Account identity (name, username, WhatsApp number or email, Kepri city, and role as Buyer or MSME Seller) when signing in or registering.'
                    : 'Identitas akun (nama, username, nomor WhatsApp atau email, kota di Kepri, serta peran Pembeli atau Penjual UMKM) saat pengguna masuk atau mendaftar.'}
                </li>
                <li>
                  {lang === 'en'
                    ? 'MSME storefront submissions (product title, Rupiah price, Halal/P-IRT numbers, and product media URLs) voluntarily published by verified sellers.'
                    : 'Data etalase UMKM (nama produk, harga Rupiah, nomor sertifikat Halal/P-IRT, serta pratinjau media produk) yang diunggah secara sukarela oleh penjual.'}
                </li>
                <li>
                  {lang === 'en'
                    ? 'Local preferences (language ID/EN, display currency IDR/SGD/MYR/USD, data saver mode, and audio settings) stored securely on your device.'
                    : 'Preferensi antarmuka (bahasa ID/EN, mata uang IDR/SGD/MYR/USD, mode hemat kuota, serta setelan suara video) yang tersimpan aman di perangkat Anda.'}
                </li>
              </ul>
            </section>

            <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
              <h2 className="text-base font-bold text-white">
                {lang === 'en'
                  ? '3. SMessaging Transactions & External Links'
                  : '3. Transaksi SMessaging & Tautan Eksternal'}
              </h2>
              <p>
                {lang === 'en'
                  ? 'When tapping "Buy / Chat Seller on SMessaging", SLive prepares a pre-filled inquiry text and redirects securely to app.smessaging.web.id. SLive does not store private bank PINs or payment card credentials.'
                  : 'Saat menekan tombol "Beli / Chat Penjual di SMessaging", SLive menyiapkan teks pesanan otomatis dan membuka app.smessaging.web.id secara aman. SLive tidak menyimpan PIN bank maupun data kartu pembayaran pribadi.'}
              </p>
            </section>

            <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
              <h2 className="text-base font-bold text-white">
                {lang === 'en'
                  ? '4. Official Contact & Data Rights'
                  : '4. Kontak Resmi & Hak Data Pengguna'}
              </h2>
              <p>
                {lang === 'en'
                  ? 'You may inspect, update, or request permanent deletion of your SLive account and associated MSME data at any time via '
                  : 'Anda berhak meninjau, memperbarui, atau meminta penghapusan permanen akun beserta data UMKM kapan saja melalui '}
                <a
                  href="mailto:support@smessaging.web.id"
                  className="text-teal-300 underline font-medium"
                >
                  support@smessaging.web.id
                </a>
                .
              </p>
            </section>
          </article>
        ) : (
          <article className="rounded-3xl bg-[#131924] border border-white/[0.08] p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-rose-300">
              <Trash2 className="w-4 h-4 shrink-0" />
              <span>
                Google Play Data Deletion Compliance · PT Media Samudera Kepri (SLive v1.0.0)
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {lang === 'en'
                ? 'Account & User Data Deletion Procedure'
                : 'Prosedur Penghapusan Akun & Data Pengguna SLive'}
            </h1>

            <p className="text-sm text-slate-300 leading-relaxed">
              {lang === 'en'
                ? 'In accordance with Google Play Console Data Safety and Indonesian PSE regulations, SLive users can permanently remove their account, saved videos, comments, and published MSME listings.'
                : 'Sesuai standar Google Play Console dan kepatuhan PSE di Indonesia, pengguna SLive dapat menghapus permanen akun, riwayat simpanan video, komentar, dan produk UMKM yang diterbitkan.'}
            </p>

            <div className="rounded-2xl bg-[#0B0F17] border border-white/[0.08] p-4 space-y-2 text-sm text-slate-300">
              <p className="font-semibold text-white">
                {lang === 'en' ? 'Official Support Email:' : 'Kontak Resmi Penghapusan Data:'}
              </p>
              <a
                href="mailto:support@smessaging.web.id?subject=Permintaan%20Hapus%20Akun%20SLive"
                className="inline-flex items-center gap-2 text-teal-300 font-semibold hover:underline"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>support@smessaging.web.id</span>
              </a>
              <p className="text-xs text-slate-400">
                {lang === 'en'
                  ? 'Requests sent by email are processed within 3 business days by PT Media Samudera Kepri Data Protection Officer.'
                  : 'Permintaan via email diproses maksimal dalam 3 hari kerja oleh tim Perlindungan Data PT Media Samudera Kepri.'}
              </p>
            </div>

            {deletedDone ? (
              <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/35 p-4 flex items-start gap-3 text-sm text-emerald-200">
                <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">
                    {lang === 'en'
                      ? 'Local Account & App Data Cleared'
                      : 'Akun & Data Aplikasi Lokal Telah Dihapus'}
                  </p>
                  <p className="text-xs text-emerald-300/90 mt-1">
                    {lang === 'en'
                      ? 'If you also registered with cloud sync, please confirm via support@smessaging.web.id for server record purge.'
                      : 'Jika akun Anda terhubung ke sinkronisasi cloud, konfirmasikan juga ke support@smessaging.web.id untuk pembersihan catatan server.'}
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRequestDeletion} className="space-y-3 pt-2">
                <label className="block text-xs font-medium text-slate-300">
                  {lang === 'en'
                    ? 'Confirm WhatsApp / Email to Clear Device & Account Data Immediately'
                    : 'Masukkan WhatsApp / Email untuk Menghapus Data Akun di Perangkat Ini'}
                </label>
                <input
                  type="text"
                  required
                  value={confirmContact}
                  onChange={(e) => setConfirmContact(e.target.value)}
                  placeholder="0812xxxx / nama@email.com"
                  className="w-full min-h-[44px] rounded-xl bg-[#0B0F17] border border-white/10 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-400"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <Trash2 className="w-4 h-4 shrink-0" />
                  <span>
                    {lang === 'en' ? 'Delete My Account & Data' : 'Hapus Akun & Data Saya'}
                  </span>
                </button>
              </form>
            )}
          </article>
        )}
      </main>
    </div>
  );
}
