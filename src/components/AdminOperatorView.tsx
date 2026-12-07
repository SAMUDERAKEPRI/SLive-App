import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  FileCheck2,
  Film,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  Radio,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Store,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { ADMIN_EMAIL, OPERATOR_CONFIG, isAdminEmail, isAdminUser } from '../config/operatorConfig';
import { formatCurrency } from '../data/mockSliveData';
import { sliveDataService } from '../services/sliveDataService';
import type {
  AccountApprovalStatus,
  ContentModerationState,
  CurrencyCode,
  Language,
  LiveStreamItem,
  ShortVideoItem,
  SliveUser,
  UmkmProduct,
} from '../types/slive';
import { SafeImage } from './SafeImage';

type OperatorTab = 'approval' | 'accounts' | 'moderation';
type ApprovalFilter = 'all' | AccountApprovalStatus;
type ContentFilter = 'all' | 'video' | 'live' | 'product';

interface AdminOperatorViewProps {
  lang: Language;
  currency: CurrencyCode;
  currentUser: SliveUser | null;
  videos: ShortVideoItem[];
  liveStreams: LiveStreamItem[];
  products: UmkmProduct[];
  moderationState: ContentModerationState;
  onModerationChange: (next: ContentModerationState) => void;
  onAccountUpdated?: (accounts: SliveUser[]) => void;
  onAdminLoginSuccess: (adminUser: SliveUser) => void;
  onAdminLogout: () => void;
  onExit: () => void;
}

export function AdminOperatorView({
  lang,
  currency,
  currentUser,
  videos,
  liveStreams,
  products,
  moderationState,
  onModerationChange,
  onAccountUpdated,
  onAdminLoginSuccess,
  onAdminLogout,
  onExit,
}: AdminOperatorViewProps) {
  const isAuthorizedAdmin = isAdminUser(currentUser);
  const needsFirstRunSetup = !sliveDataService.isAdminPasswordConfigured();

  const [adminEmailInput, setAdminEmailInput] = useState(
    currentUser && isAdminEmail(currentUser.contact) ? ADMIN_EMAIL : ''
  );
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<OperatorTab>('approval');
  const [accounts, setAccounts] = useState<SliveUser[]>(() =>
    sliveDataService.getManagedAccounts()
  );

  // Tab 1 state
  const [approvalFilter, setApprovalFilter] = useState<ApprovalFilter>('all');

  // Tab 2 state
  const [accountSearch, setAccountSearch] = useState('');
  const [accountStatusFilter, setAccountStatusFilter] = useState<ApprovalFilter>('all');
  const [accountNotes, setAccountNotes] = useState<Record<string, string>>({});

  // Tab 3 state
  const [contentFilter, setContentFilter] = useState<ContentFilter>('all');
  const [contentSearch, setContentSearch] = useState('');
  const [contentNotes, setContentNotes] = useState<Record<string, string>>({});

  const [actionBanner, setActionBanner] = useState<string | null>(null);

  const showBanner = (msg: string) => {
    setActionBanner(msg);
  };

  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!isAdminEmail(adminEmailInput)) {
      setAuthError(`Akses ditolak. Gunakan email resmi ${ADMIN_EMAIL}.`);
      return;
    }
    if (adminPasswordInput.trim().length < 6) {
      setAuthError('Kata sandi admin minimal 6 karakter.');
      return;
    }
    if (needsFirstRunSetup && adminPasswordInput !== adminConfirmPassword) {
      setAuthError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const adminUser = await sliveDataService.loginAdmin({
        email: adminEmailInput,
        password: adminPasswordInput,
      });
      setAdminPasswordInput('');
      setAdminConfirmPassword('');
      setAccounts(sliveDataService.getManagedAccounts());
      onAdminLoginSuccess(adminUser);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Gagal masuk sebagai Administrator SLive.'
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleAdminSignOut = () => {
    setAdminPasswordInput('');
    setAdminConfirmPassword('');
    setAuthError(null);
    onAdminLogout();
  };

  const handleUpdateAccount = (
    targetUser: SliveUser,
    approvalStatus: AccountApprovalStatus,
    verified: boolean,
    customNote?: string
  ) => {
    const noteToSave =
      customNote !== undefined
        ? customNote
        : accountNotes[targetUser.id] ?? targetUser.moderationNote;
    const updated = sliveDataService.updateAccountStatus(targetUser.id, {
      approvalStatus,
      verified,
      moderationNote: noteToSave,
    });
    setAccounts(updated);
    onAccountUpdated?.(updated);

    const statusLabel =
      approvalStatus === 'approved'
        ? verified
          ? 'Disetujui & Terverifikasi UMKM'
          : 'Disetujui Biasa'
        : approvalStatus === 'suspended'
        ? 'Ditangguhkan / Dibekukan'
        : 'Menunggu';
    showBanner(`${targetUser.name} diperbarui: ${statusLabel}.`);
  };

  const handleToggleContent = (
    kind: 'video' | 'live' | 'product',
    id: string,
    title: string,
    currentlyHidden: boolean
  ) => {
    const key = `${kind}:${id}`;
    const note =
      contentNotes[key]?.trim() ||
      (!currentlyHidden ? 'Ditangguhkan oleh Operator SLive (Kepatuhan PSE).' : undefined);
    const nextState = sliveDataService.setContentVisibility(
      kind,
      id,
      !currentlyHidden,
      note
    );
    onModerationChange(nextState);
    showBanner(
      !currentlyHidden
        ? `"${title}" disembunyikan dari feed publik (Takedown PSE).`
        : `"${title}" ditayangkan kembali ke etalase & feed publik.`
    );
  };

  // KPI metrics
  const stats = useMemo(() => {
    const pendingCount = accounts.filter((a) => a.approvalStatus === 'pending').length;
    const approvedSellers = accounts.filter(
      (a) => a.role === 'seller' && a.approvalStatus === 'approved'
    ).length;
    const suspendedCount = accounts.filter((a) => a.approvalStatus === 'suspended').length;

    const visibleProducts = products.filter((p) => !moderationState.hiddenProductIds[p.id]);
    const uniqueActiveStores = new Set<string>();
    for (const acc of accounts) {
      if (acc.role === 'seller' && acc.approvalStatus === 'approved') {
        uniqueActiveStores.add(acc.name.trim().toLowerCase());
      }
    }
    for (const prod of visibleProducts) {
      uniqueActiveStores.add(prod.storeName.trim().toLowerCase());
    }

    const activeUmkmCount = uniqueActiveStores.size;
    const targetPct = Math.min(
      100,
      Math.round((activeUmkmCount / OPERATOR_CONFIG.targetUmkmPilot) * 1000) / 10
    );

    const hiddenContentCount =
      Object.keys(moderationState.hiddenVideoIds).length +
      Object.keys(moderationState.hiddenLiveIds).length +
      Object.keys(moderationState.hiddenProductIds).length;

    return {
      pendingCount,
      approvedSellers,
      suspendedCount,
      activeUmkmCount,
      targetPct,
      hiddenContentCount,
      visibleProductsCount: visibleProducts.length,
    };
  }, [accounts, products, moderationState]);

  const sortedApprovalAccounts = useMemo(() => {
    const rank: Record<AccountApprovalStatus, number> = {
      pending: 0,
      approved: 1,
      suspended: 2,
    };
    return [...accounts]
      .filter((a) =>
        approvalFilter === 'all' ? true : (a.approvalStatus ?? 'pending') === approvalFilter
      )
      .sort((a, b) => {
        const ra = rank[a.approvalStatus ?? 'pending'];
        const rb = rank[b.approvalStatus ?? 'pending'];
        if (ra !== rb) return ra - rb;
        return (b.createdAt ?? '').localeCompare(a.createdAt ?? '');
      });
  }, [accounts, approvalFilter]);

  const filteredMonitorAccounts = useMemo(() => {
    const q = accountSearch.trim().toLowerCase();
    return accounts.filter((acc) => {
      const status = acc.approvalStatus ?? 'pending';
      if (accountStatusFilter !== 'all' && status !== accountStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        acc.name.toLowerCase().includes(q) ||
        acc.username.toLowerCase().includes(q) ||
        acc.contact.toLowerCase().includes(q) ||
        acc.city.toLowerCase().includes(q) ||
        (acc.smessagingHandle ?? '').toLowerCase().includes(q)
      );
    });
  }, [accounts, accountSearch, accountStatusFilter]);

  const moderationItems = useMemo(() => {
    const q = contentSearch.trim().toLowerCase();
    const list: Array<{
      kind: 'video' | 'live' | 'product';
      id: string;
      title: string;
      subtitle: string;
      meta: string;
      thumb: string;
      hidden: boolean;
      note?: string;
    }> = [];

    if (contentFilter === 'all' || contentFilter === 'video') {
      for (const v of videos) {
        list.push({
          kind: 'video',
          id: v.id,
          title: v.title,
          subtitle: `${v.storeName} · ${v.location}`,
          meta: `${v.creatorHandle} · ${v.durationSec}s`,
          thumb: v.posterImage,
          hidden: Boolean(moderationState.hiddenVideoIds[v.id]),
          note: moderationState.notes[`video:${v.id}`],
        });
      }
    }

    if (contentFilter === 'all' || contentFilter === 'live') {
      for (const l of liveStreams) {
        list.push({
          kind: 'live',
          id: l.id,
          title: l.title,
          subtitle: `${l.storeName} · ${l.location}`,
          meta: `${l.category} · ${l.viewers} penonton`,
          thumb: l.posterImage,
          hidden: Boolean(moderationState.hiddenLiveIds[l.id]),
          note: moderationState.notes[`live:${l.id}`],
        });
      }
    }

    if (contentFilter === 'all' || contentFilter === 'product') {
      for (const p of products) {
        list.push({
          kind: 'product',
          id: p.id,
          title: p.name,
          subtitle: `${p.storeName} · ${p.storeLocation}`,
          meta: `${formatCurrency(p.price, currency)} · Stok ${p.stock}`,
          thumb: p.image,
          hidden: Boolean(moderationState.hiddenProductIds[p.id]),
          note: moderationState.notes[`product:${p.id}`],
        });
      }
    }

    if (!q) return list;
    return list.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q)
    );
  }, [videos, liveStreams, products, contentFilter, contentSearch, moderationState, currency]);

  const statusBadge = (status: AccountApprovalStatus = 'pending') => {
    if (status === 'approved') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-semibold">
          <CheckCircle2 className="w-3 h-3 shrink-0" />
          <span>Disetujui</span>
        </span>
      );
    }
    if (status === 'suspended') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500/15 border border-rose-400/30 text-rose-300 text-[11px] font-semibold">
          <AlertTriangle className="w-3 h-3 shrink-0" />
          <span>Ditangguhkan</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[11px] font-semibold">
        <ShieldAlert className="w-3 h-3 shrink-0" />
        <span>Menunggu</span>
      </span>
    );
  };

  // --- DEDICATED ADMIN LOGIN GATE (/admin) ---
  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-[100dvh] bg-[#0B0F17] text-[#F1F5F9] flex flex-col justify-center items-center px-4 py-8 overflow-y-auto overflow-x-hidden android-scroll">
        <div className="w-full max-w-md rounded-3xl bg-[#131924] border border-white/[0.08] p-6 sm:p-8 shadow-2xl">
          <div className="flex items-center justify-between gap-2 mb-6">
            <button
              type="button"
              onClick={onExit}
              className="min-h-[40px] px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke SLive</span>
            </button>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
              /admin
            </span>
          </div>

          <div className="w-14 h-14 rounded-2xl bg-[#10B981]/15 border border-[#10B981]/35 flex items-center justify-center text-[#10B981] mb-4">
            <ShieldCheck className="w-7 h-7" />
          </div>

          <p className="text-xs font-semibold text-[#06B6D4] uppercase tracking-wider">
            {OPERATOR_CONFIG.organizationName}
          </p>
          <h1 className="mt-1 text-xl sm:text-2xl font-bold text-white tracking-tight">
            {lang === 'en' ? 'SLive Admin Login' : 'Login Khusus Admin SLive'}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-slate-400 leading-relaxed">
            {needsFirstRunSetup
              ? 'Aktivasi pertama akun administrator resmi (admin@smessaging.web.id). Tetapkan kata sandi admin untuk membuka panel persetujuan & moderasi.'
              : 'Masuk menggunakan akun resmi administrator SLive (admin@smessaging.web.id) untuk mengelola persetujuan UMKM dan kepatuhan konten PSE.'}
          </p>

          <form onSubmit={(e) => void handleAdminLoginSubmit(e)} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email-input"
                className="block text-xs font-semibold text-slate-300 mb-1.5"
              >
                Email Admin Resmi
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-email-input"
                  type="email"
                  autoComplete="email"
                  value={adminEmailInput}
                  onChange={(e) => {
                    setAdminEmailInput(e.target.value);
                    if (authError) setAuthError(null);
                  }}
                  placeholder={ADMIN_EMAIL}
                  className="w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-[#0B0F17] border border-white/15 focus:border-[#10B981] focus:outline-none text-sm text-white"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password-input"
                className="block text-xs font-semibold text-slate-300 mb-1.5"
              >
                {needsFirstRunSetup ? 'Buat Kata Sandi Admin (min. 6 karakter)' : 'Kata Sandi Admin'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password-input"
                  type="password"
                  minLength={6}
                  autoComplete={needsFirstRunSetup ? 'new-password' : 'current-password'}
                  value={adminPasswordInput}
                  onChange={(e) => {
                    setAdminPasswordInput(e.target.value);
                    if (authError) setAuthError(null);
                  }}
                  placeholder="Minimal 6 karakter"
                  className="w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-[#0B0F17] border border-white/15 focus:border-[#10B981] focus:outline-none text-sm text-white"
                  required
                />
              </div>
            </div>

            {needsFirstRunSetup && (
              <div>
                <label
                  htmlFor="admin-password-confirm"
                  className="block text-xs font-semibold text-slate-300 mb-1.5"
                >
                  Konfirmasi Kata Sandi Admin
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-password-confirm"
                    type="password"
                    minLength={6}
                    autoComplete="new-password"
                    value={adminConfirmPassword}
                    onChange={(e) => {
                      setAdminConfirmPassword(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder="Ulangi kata sandi admin"
                    className="w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-[#0B0F17] border border-white/15 focus:border-[#10B981] focus:outline-none text-sm text-white"
                    required
                  />
                </div>
              </div>
            )}

            {authError && (
              <p className="text-xs text-rose-400 font-medium">{authError}</p>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full min-h-[46px] rounded-xl bg-[#10B981] hover:bg-emerald-400 disabled:opacity-60 text-[#051314] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {authSubmitting
                  ? 'Memverifikasi...'
                  : needsFirstRunSetup
                  ? 'Aktifkan & Masuk Panel Admin'
                  : 'Masuk Panel Admin'}
              </span>
            </button>
          </form>

          {currentUser && !isAdminEmail(currentUser.contact) && (
            <p className="mt-4 text-[11px] text-amber-300 text-center">
              Sesi aktif saat ini ({currentUser.contact}) bukan akun administrator.
            </p>
          )}
        </div>
      </div>
    );
  }

  // --- UNLOCKED ADMIN OPERATOR PANEL ---
  return (
    <div className="min-h-[100dvh] bg-[#0B0F17] text-[#F1F5F9] overflow-y-auto overflow-x-hidden android-scroll">
      {/* Top Sticky Bar */}
      <header className="sticky top-0 z-30 bg-[#0B0F17]/95 backdrop-blur border-b border-white/[0.08]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onExit}
              className="min-h-[40px] px-3 rounded-xl bg-[#131924] border border-white/10 hover:border-white/20 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>SLive</span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
                <h1 className="text-sm sm:text-base font-bold text-white truncate">
                  Panel Admin / Operator SLive
                </h1>
              </div>
              <p className="text-[11px] text-slate-400 truncate">
                {ADMIN_EMAIL} · {OPERATOR_CONFIG.organizationName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdminSignOut}
            className="min-h-[38px] px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-rose-300 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar Sesi Admin</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3 sm:px-6 py-5 pb-16 space-y-5">
        {/* Live Feedback Banner */}
        {actionBanner && (
          <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/35 px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              <p className="text-xs sm:text-sm font-medium text-emerald-100 break-words">
                {actionBanner}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActionBanner(null)}
              className="text-xs text-emerald-300 hover:text-white font-semibold shrink-0"
            >
              Tutup
            </button>
          </div>
        )}

        {/* KPI & 1.000 UMKM Target Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 min-w-0">
            <p className="text-[11px] font-semibold text-amber-300">Antrean Persetujuan</p>
            <p className="mt-1 text-2xl font-bold text-white tabular-nums">
              {stats.pendingCount}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400 truncate">
              Pendaftar menunggu tinjauan
            </p>
          </div>

          <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 min-w-0">
            <p className="text-[11px] font-semibold text-[#06B6D4]">Total Akun Terkelola</p>
            <p className="mt-1 text-2xl font-bold text-white tabular-nums">
              {accounts.length}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400 truncate">
              {stats.suspendedCount} ditangguhkan
            </p>
          </div>

          <div className="rounded-2xl bg-[#131924] border border-[#10B981]/30 p-4 col-span-2 lg:col-span-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold text-[#10B981]">Target Pilot UMKM</p>
              <span className="text-[11px] font-bold text-white tabular-nums">
                {stats.activeUmkmCount} / {OPERATOR_CONFIG.targetUmkmPilot.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-[#0B0F17] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#10B981] transition-all"
                style={{
                  width: `${stats.activeUmkmCount === 0 ? 0 : Math.max(2, stats.targetPct)}%`,
                }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-400 truncate">
              {stats.approvedSellers} penjual disetujui · {stats.visibleProductsCount} produk tayang
            </p>
          </div>

          <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 col-span-2 lg:col-span-1 min-w-0">
            <p className="text-[11px] font-semibold text-rose-300">Takedown PSE</p>
            <p className="mt-1 text-2xl font-bold text-white tabular-nums">
              {stats.hiddenContentCount}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400 truncate">
              Video, Live, atau Produk disembunyikan
            </p>
          </div>
        </div>

        {/* 3 Main Admin Tabs */}
        <div
          role="tablist"
          aria-label="Menu Panel Operator SLive"
          className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-2xl bg-[#131924] border border-white/[0.08] p-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'approval'}
            onClick={() => setActiveTab('approval')}
            className={`min-h-[44px] px-3.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
              activeTab === 'approval'
                ? 'bg-[#10B981] text-[#051314]'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <UserCheck className="w-4 h-4 shrink-0" />
            <span className="truncate">Antrean Persetujuan ({stats.pendingCount})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'accounts'}
            onClick={() => setActiveTab('accounts')}
            className={`min-h-[44px] px-3.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
              activeTab === 'accounts'
                ? 'bg-[#10B981] text-[#051314]'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span className="truncate">Pantau Akun & Perilaku</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'moderation'}
            onClick={() => setActiveTab('moderation')}
            className={`min-h-[44px] px-3.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
              activeTab === 'moderation'
                ? 'bg-[#10B981] text-[#051314]'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span className="truncate">Moderasi Konten (PSE)</span>
          </button>
        </div>

        {/* TAB 1: ANTREAN PERSETUJUAN */}
        {activeTab === 'approval' && (
          <section aria-label="Antrean Persetujuan Pendaftar Baru" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white">
                  Antrean Persetujuan Pendaftar Baru
                </h2>
                <p className="text-xs text-slate-400">
                  Verifikasi calon Penjual UMKM & Pembeli sebelum memperoleh lencana resmi SLive.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: `Semua (${accounts.length})` },
                    { id: 'pending', label: `Menunggu (${stats.pendingCount})` },
                    {
                      id: 'approved',
                      label: `Disetujui (${accounts.filter((a) => a.approvalStatus === 'approved').length})`,
                    },
                    { id: 'suspended', label: `Ditangguhkan (${stats.suspendedCount})` },
                  ] as const
                ).map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setApprovalFilter(chip.id)}
                    className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold transition-colors ${
                      approvalFilter === chip.id
                        ? 'bg-[#06B6D4] text-[#051314]'
                        : 'bg-[#131924] border border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {sortedApprovalAccounts.length === 0 ? (
              <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-8 text-center text-sm text-slate-400">
                Tidak ada pendaftar pada filter status ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {sortedApprovalAccounts.map((acc) => {
                  const status = acc.approvalStatus ?? 'pending';
                  const hasDocs = Boolean(acc.halalId || acc.pirtNumber);
                  return (
                    <article
                      key={acc.id}
                      className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 sm:p-5 flex flex-col justify-between gap-4 min-w-0"
                    >
                      <div className="space-y-3 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <SafeImage
                              src={acc.avatar}
                              alt={acc.name}
                              fallbackLabel={acc.name}
                              fallbackVariant="avatar"
                              className="w-11 h-11 rounded-full object-cover border border-white/15 shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <h3 className="text-sm sm:text-base font-bold text-white truncate">
                                  {acc.name}
                                </h3>
                                {acc.verified && (
                                  <BadgeCheck className="w-4 h-4 text-[#10B981] shrink-0" />
                                )}
                              </div>
                              <p className="text-xs text-[#06B6D4] truncate">
                                {acc.username} ·{' '}
                                {acc.role === 'seller' ? 'Penjual UMKM' : 'Pembeli'}
                              </p>
                            </div>
                          </div>

                          <div className="shrink-0">{statusBadge(status)}</div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-xl bg-[#0B0F17] border border-white/[0.06] p-3 text-xs">
                          <div className="min-w-0">
                            <span className="text-slate-400 block text-[11px]">Email / WhatsApp</span>
                            <span className="text-white font-medium break-all">{acc.contact}</span>
                          </div>
                          <div className="min-w-0">
                            <span className="text-slate-400 block text-[11px]">Kota di Kepri</span>
                            <span className="text-white font-medium inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-teal-400 shrink-0" />
                              <span className="truncate">{acc.city}</span>
                            </span>
                          </div>
                          <div className="min-w-0">
                            <span className="text-slate-400 block text-[11px]">Handle SMessaging</span>
                            <span className="text-teal-300 font-medium inline-flex items-center gap-1">
                              <MessageSquare className="w-3 h-3 shrink-0" />
                              <span className="truncate">
                                {acc.smessagingHandle || 'Belum diisi'}
                              </span>
                            </span>
                          </div>
                          <div className="min-w-0">
                            <span className="text-slate-400 block text-[11px]">Dokumen Halal / P-IRT</span>
                            {hasDocs ? (
                              <span className="text-emerald-300 font-medium inline-flex items-center gap-1">
                                <FileCheck2 className="w-3 h-3 shrink-0" />
                                <span className="truncate">
                                  {[acc.halalId, acc.pirtNumber].filter(Boolean).join(' · ')}
                                </span>
                              </span>
                            ) : (
                              <span className="text-slate-400">
                                {acc.role === 'buyer' ? 'Tidak wajib (Pembeli)' : 'Belum dilampirkan'}
                              </span>
                            )}
                          </div>
                        </div>

                        {acc.moderationNote && (
                          <p className="text-xs text-amber-200 bg-amber-500/10 border border-amber-400/20 rounded-xl px-3 py-2 break-words">
                            Catatan: {acc.moderationNote}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 pt-2 border-t border-white/[0.06]">
                        <button
                          type="button"
                          onClick={() => handleUpdateAccount(acc, 'approved', true)}
                          className="min-h-[40px] px-3.5 rounded-xl bg-[#10B981] hover:bg-emerald-400 text-[#051314] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                        >
                          <BadgeCheck className="w-4 h-4 shrink-0" />
                          <span>Setujui & Verifikasi</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleUpdateAccount(acc, 'approved', false)}
                          className="min-h-[40px] px-3.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#06B6D4] shrink-0" />
                          <span>Setujui Biasa</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateAccount(
                              acc,
                              'suspended',
                              false,
                              acc.moderationNote || 'Ditolak / ditangguhkan pada peninjauan operator.'
                            )
                          }
                          className="min-h-[40px] px-3.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-rose-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                        >
                          <UserX className="w-4 h-4 shrink-0" />
                          <span>Tolak / Tangguhkan</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: PANTAU AKUN & PERILAKU */}
        {activeTab === 'accounts' && (
          <section aria-label="Pantau Akun dan Perilaku Pengguna" className="space-y-4">
            <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={accountSearch}
                    onChange={(e) => setAccountSearch(e.target.value)}
                    placeholder="Cari nama toko/akun, @username, kota Kepri, atau handle SMessaging..."
                    className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#0B0F17] border border-white/10 focus:border-[#10B981] focus:outline-none text-xs sm:text-sm text-white"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5 items-center">
                  {(
                    [
                      { id: 'all', label: 'Semua' },
                      { id: 'approved', label: 'Aktif' },
                      { id: 'pending', label: 'Menunggu' },
                      { id: 'suspended', label: 'Ditangguhkan' },
                    ] as const
                  ).map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setAccountStatusFilter(chip.id)}
                      className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold transition-colors ${
                        accountStatusFilter === chip.id
                          ? 'bg-[#10B981] text-[#051314]'
                          : 'bg-[#0B0F17] border border-white/10 text-slate-300 hover:text-white'
                      }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {filteredMonitorAccounts.length === 0 ? (
                <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-8 text-center text-sm text-slate-400">
                  Tidak ada akun yang cocok dengan pencarian Anda.
                </div>
              ) : (
                filteredMonitorAccounts.map((acc) => {
                  const status = acc.approvalStatus ?? 'pending';
                  const noteVal = accountNotes[acc.id] ?? acc.moderationNote ?? '';

                  return (
                    <article
                      key={acc.id}
                      className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 sm:p-5 space-y-3 min-w-0"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <SafeImage
                            src={acc.avatar}
                            alt={acc.name}
                            fallbackLabel={acc.name}
                            fallbackVariant="avatar"
                            className="w-11 h-11 rounded-full object-cover border border-white/15 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h3 className="text-sm font-bold text-white truncate">{acc.name}</h3>
                              {acc.verified && (
                                <BadgeCheck className="w-4 h-4 text-[#10B981] shrink-0" />
                              )}
                              {statusBadge(status)}
                            </div>
                            <p className="text-xs text-slate-400 truncate">
                              {acc.username} · {acc.contact} · {acc.city}
                            </p>
                          </div>
                        </div>

                        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white/[0.06] text-slate-300 self-start sm:self-center shrink-0">
                          {acc.role === 'seller' ? 'Penjual UMKM' : 'Pembeli'}
                        </span>
                      </div>

                      <div className="flex flex-col lg:flex-row gap-2.5">
                        <input
                          type="text"
                          value={noteVal}
                          onChange={(e) =>
                            setAccountNotes((prev) => ({ ...prev, [acc.id]: e.target.value }))
                          }
                          placeholder="Catatan alasan operator (mis. pelanggaran harga, verifikasi dokumen Kepri)..."
                          className="flex-1 min-h-[40px] px-3.5 rounded-xl bg-[#0B0F17] border border-white/10 focus:border-[#06B6D4] focus:outline-none text-xs text-white"
                        />

                        <div className="flex flex-wrap gap-2 shrink-0">
                          {status !== 'suspended' ? (
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateAccount(
                                  acc,
                                  'suspended',
                                  false,
                                  noteVal || 'Dibekukan sementara oleh Operator SLive.'
                                )
                              }
                              className="min-h-[40px] px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-rose-300 text-xs font-semibold transition-colors"
                            >
                              Bekukan Sementara (Suspend)
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateAccount(
                                  acc,
                                  'approved',
                                  acc.role === 'seller',
                                  noteVal
                                )
                              }
                              className="min-h-[40px] px-3 rounded-xl bg-[#10B981] hover:bg-emerald-400 text-[#051314] text-xs font-bold transition-colors"
                            >
                              Aktifkan Kembali
                            </button>
                          )}

                          {acc.verified ? (
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateAccount(
                                  acc,
                                  status === 'suspended' ? 'suspended' : 'approved',
                                  false,
                                  noteVal || 'Verifikasi UMKM dicabut sementara untuk tinjauan ulang.'
                                )
                              }
                              className="min-h-[40px] px-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-slate-200 text-xs font-semibold transition-colors"
                            >
                              Cabut Verifikasi UMKM
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleUpdateAccount(acc, 'approved', true, noteVal)}
                              className="min-h-[40px] px-3 rounded-xl bg-teal-400/15 hover:bg-teal-400/25 border border-teal-400/30 text-teal-300 text-xs font-semibold transition-colors"
                            >
                              Verifikasi UMKM
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        )}

        {/* TAB 3: MODERASI VIDEO, LIVE & ETALASE (KEPATUHAN PSE) */}
        {activeTab === 'moderation' && (
          <section aria-label="Moderasi Konten dan Kepatuhan PSE" className="space-y-4">
            {/* Target Pilot 1.000 UMKM Meter */}
            <div className="rounded-2xl bg-[#131924] border border-[#10B981]/30 p-4 sm:p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Store className="w-5 h-5 text-[#10B981]" />
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-white">
                      Progres Target Pilot 1.000 UMKM Kepri
                    </h2>
                    <p className="text-xs text-slate-400">
                      Menghitung toko & pelaku UMKM aktif yang lolos moderasi dan tayang di SLive.
                    </p>
                  </div>
                </div>
                <span className="text-sm sm:text-base font-bold text-[#10B981] tabular-nums">
                  {stats.activeUmkmCount} / {OPERATOR_CONFIG.targetUmkmPilot.toLocaleString('id-ID')} UMKM ({stats.targetPct}%)
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-[#0B0F17] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#10B981] to-[#06B6D4] transition-all"
                  style={{
                    width: `${stats.activeUmkmCount === 0 ? 0 : Math.max(2, stats.targetPct)}%`,
                  }}
                />
              </div>
            </div>

            {/* Filter & Search */}
            <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={contentSearch}
                  onChange={(e) => setContentSearch(e.target.value)}
                  placeholder="Cari judul video, siaran live, nama produk, atau toko UMKM..."
                  className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#0B0F17] border border-white/10 focus:border-[#10B981] focus:outline-none text-xs sm:text-sm text-white"
                />
              </div>

              <div className="flex flex-wrap gap-1.5 items-center">
                {(
                  [
                    { id: 'all', label: 'Semua' },
                    { id: 'video', label: `Video (${videos.length})` },
                    { id: 'live', label: `Live (${liveStreams.length})` },
                    { id: 'product', label: `Etalase (${products.length})` },
                  ] as const
                ).map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setContentFilter(chip.id)}
                    className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold transition-colors ${
                      contentFilter === chip.id
                        ? 'bg-[#10B981] text-[#051314]'
                        : 'bg-[#0B0F17] border border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Content Items List */}
            <div className="space-y-3">
              {moderationItems.length === 0 ? (
                <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-8 text-center text-sm text-slate-400">
                  Tidak ada konten pada filter ini.
                </div>
              ) : (
                moderationItems.map((item) => {
                  const noteKey = `${item.kind}:${item.id}`;
                  const KindIcon =
                    item.kind === 'video' ? Film : item.kind === 'live' ? Radio : ShoppingBag;
                  const kindLabel =
                    item.kind === 'video'
                      ? 'Video For You'
                      : item.kind === 'live'
                      ? 'Live UMKM'
                      : 'Etalase Produk';

                  return (
                    <article
                      key={noteKey}
                      className={`rounded-2xl border p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 min-w-0 ${
                        item.hidden
                          ? 'bg-rose-950/20 border-rose-500/30'
                          : 'bg-[#131924] border-white/[0.08]'
                      }`}
                    >
                      <div className="flex items-start gap-3.5 min-w-0 flex-1">
                        <SafeImage
                          src={item.thumb}
                          alt={item.title}
                          fallbackLabel={item.title}
                          className="w-16 h-16 rounded-xl object-cover border border-white/10 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/[0.07] text-slate-200 text-[11px] font-semibold">
                              <KindIcon className="w-3 h-3 text-[#06B6D4]" />
                              <span>{kindLabel}</span>
                            </span>
                            {item.hidden ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500/20 border border-rose-400/30 text-rose-300 text-[11px] font-semibold">
                                <EyeOff className="w-3 h-3" />
                                <span>Ditangguhkan (PSE)</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-semibold">
                                <Eye className="w-3 h-3" />
                                <span>Tayang Publik</span>
                              </span>
                            )}
                          </div>

                          <h3 className="mt-1.5 text-sm font-bold text-white line-clamp-1">
                            {item.title}
                          </h3>
                          <p className="text-xs text-slate-400 truncate">{item.subtitle}</p>
                          <p className="text-[11px] text-teal-300 tabular-nums mt-0.5">
                            {item.meta}
                          </p>
                          {item.note && (
                            <p className="mt-1.5 text-[11px] text-rose-200 break-words">
                              Alasan PSE: {item.note}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0 lg:w-[420px]">
                        <input
                          type="text"
                          value={contentNotes[noteKey] ?? item.note ?? ''}
                          onChange={(e) =>
                            setContentNotes((prev) => ({
                              ...prev,
                              [noteKey]: e.target.value,
                            }))
                          }
                          placeholder="Catatan alasan takedown PSE (opsional)..."
                          className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#0B0F17] border border-white/10 focus:border-[#06B6D4] focus:outline-none text-xs text-white"
                        />

                        {item.hidden ? (
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleContent(item.kind, item.id, item.title, true)
                            }
                            className="min-h-[40px] px-3.5 rounded-xl bg-[#10B981] hover:bg-emerald-400 text-[#051314] text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                          >
                            <Eye className="w-4 h-4 shrink-0" />
                            <span>Tayangkan Kembali</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleContent(item.kind, item.id, item.title, false)
                            }
                            className="min-h-[40px] px-3.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-rose-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                          >
                            <EyeOff className="w-4 h-4 shrink-0" />
                            <span>Sembunyikan / Takedown</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
