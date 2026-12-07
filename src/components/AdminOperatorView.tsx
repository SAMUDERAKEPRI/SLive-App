import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  EyeOff,
  FileCheck2,
  Film,
  Flag,
  KeyRound,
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
  Star,
  Store,
  Trash2,
  UserCheck,
  UserX,
  Users,
  X,
} from 'lucide-react';
import { ADMIN_EMAIL, OPERATOR_CONFIG, isAdminEmail, isAdminUser } from '../config/operatorConfig';
import { PRODUCT_CATEGORIES, formatCurrency } from '../data/mockSliveData';
import { sliveDataService } from '../services/sliveDataService';
import type {
  AccountApprovalStatus,
  ContentModerationState,
  CurrencyCode,
  Language,
  LiveStreamItem,
  OperatorAuditAction,
  OperatorAuditLogEntry,
  ProductCategory,
  ShortVideoItem,
  SliveUser,
  UmkmProduct,
  VideoComment,
} from '../types/slive';
import { SafeImage } from './SafeImage';

type OperatorTab = 'approval' | 'accounts' | 'marketplace' | 'moderation' | 'admin';
type ApprovalFilter = 'all' | AccountApprovalStatus;
type ContentFilter = 'all' | 'flagged' | 'video' | 'live' | 'product' | 'comment';

type ConfirmActionState =
  | { type: 'account'; user: SliveUser }
  | { type: 'product'; product: UmkmProduct }
  | {
      type: 'content';
      kind: 'video' | 'live' | 'product' | 'comment';
      id: string;
      title: string;
    };

interface AdminOperatorViewProps {
  lang: Language;
  currency: CurrencyCode;
  currentUser: SliveUser | null;
  videos: ShortVideoItem[];
  liveStreams: LiveStreamItem[];
  products: UmkmProduct[];
  commentsByVideo: Record<string, VideoComment[]>;
  moderationState: ContentModerationState;
  onModerationChange: (next: ContentModerationState) => void;
  onProductsChange: (next: UmkmProduct[]) => void;
  onVideosChange: (next: ShortVideoItem[]) => void;
  onLiveStreamsChange: (next: LiveStreamItem[]) => void;
  onCommentsChange: (next: Record<string, VideoComment[]>) => void;
  onAccountUpdated?: (accounts: SliveUser[]) => void;
  onAccountDeleted?: (deletedUserId: string) => void;
  onAdminLoginSuccess: (adminUser: SliveUser) => void;
  onAdminLogout: () => void;
  onExit: () => void;
}

const AUDIT_ACTION_BADGES: Record<OperatorAuditAction, { label: string; cls: string }> = {
  approve_verify: {
    label: 'Verifikasi UMKM',
    cls: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300',
  },
  approve_basic: {
    label: 'Setujui Akun',
    cls: 'bg-cyan-500/15 border-cyan-400/30 text-cyan-300',
  },
  suspend_account: {
    label: 'Tangguhkan Akun',
    cls: 'bg-amber-500/15 border-amber-400/30 text-amber-300',
  },
  delete_account: {
    label: 'Hapus Akun',
    cls: 'bg-rose-500/15 border-rose-400/30 text-rose-300',
  },
  feature_product: {
    label: 'Produk Unggulan',
    cls: 'bg-amber-400/15 border-amber-400/30 text-amber-300',
  },
  verify_halal_pirt: {
    label: 'Halal / P-IRT',
    cls: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300',
  },
  update_product_category: {
    label: 'Ubah Kategori',
    cls: 'bg-cyan-500/15 border-cyan-400/30 text-cyan-300',
  },
  delete_product: {
    label: 'Hapus Produk',
    cls: 'bg-rose-500/15 border-rose-400/30 text-rose-300',
  },
  flag_content: {
    label: 'Tandai Flagged',
    cls: 'bg-amber-500/15 border-amber-400/30 text-amber-300',
  },
  unflag_content: {
    label: 'Buka Flag',
    cls: 'bg-white/[0.08] border-white/15 text-slate-300',
  },
  takedown_content: {
    label: 'Takedown PSE',
    cls: 'bg-rose-500/15 border-rose-400/30 text-rose-300',
  },
  restore_content: {
    label: 'Pulihkan Konten',
    cls: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300',
  },
  delete_content: {
    label: 'Hapus Konten',
    cls: 'bg-rose-500/15 border-rose-400/30 text-rose-300',
  },
  change_admin_password: {
    label: 'Sandi Admin',
    cls: 'bg-teal-500/15 border-teal-400/30 text-teal-300',
  },
  export_csv: {
    label: 'Export CSV',
    cls: 'bg-cyan-500/15 border-cyan-400/30 text-cyan-300',
  },
};

export function AdminOperatorView({
  lang,
  currency,
  currentUser,
  videos,
  liveStreams,
  products,
  commentsByVideo,
  moderationState,
  onModerationChange,
  onProductsChange,
  onVideosChange,
  onLiveStreamsChange,
  onCommentsChange,
  onAccountUpdated,
  onAccountDeleted,
  onAdminLoginSuccess,
  onAdminLogout,
  onExit,
}: AdminOperatorViewProps) {
  const isAuthorizedAdmin = isAdminUser(currentUser);
  const [cloudAdminActivated, setCloudAdminActivated] = useState(false);
  const needsFirstRunSetup = !sliveDataService.isAdminPasswordConfigured() && !cloudAdminActivated;

  const [adminEmailInput, setAdminEmailInput] = useState(
    currentUser && isAdminEmail(currentUser.contact) ? ADMIN_EMAIL : ''
  );
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [showAdminPass, setShowAdminPass] = useState(false);
  const [showAdminConfirmPass, setShowAdminConfirmPass] = useState(false);
  const [forgotAdminMode, setForgotAdminMode] = useState(false);
  const [resetAdminSending, setResetAdminSending] = useState(false);
  const [resetAdminFeedback, setResetAdminFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<OperatorTab>('approval');
  const [accounts, setAccounts] = useState<SliveUser[]>(() =>
    sliveDataService.getManagedAccounts()
  );
  const [auditLogs, setAuditLogs] = useState<OperatorAuditLogEntry[]>(() =>
    sliveDataService.getAuditLogs()
  );

  useEffect(() => {
    let active = true;
    if (!isAuthorizedAdmin) {
      void sliveDataService.hasCloudAdminProfile().then((exists) => {
        if (active && exists) {
          setCloudAdminActivated(true);
        }
      });
      return () => {
        active = false;
      };
    }

    void sliveDataService.loadManagedAccounts().then((syncedAccounts) => {
      if (!active) return;
      setAccounts(syncedAccounts);
      onAccountUpdated?.(syncedAccounts);
    });
    return () => {
      active = false;
    };
  }, [isAuthorizedAdmin]);

  // Tab 1 state
  const [approvalFilter, setApprovalFilter] = useState<ApprovalFilter>('all');

  // Tab 2 state
  const [accountSearch, setAccountSearch] = useState('');
  const [accountStatusFilter, setAccountStatusFilter] = useState<ApprovalFilter>('all');
  const [accountNotes, setAccountNotes] = useState<Record<string, string>>({});

  // Tab 3 (Marketplace) state
  const [marketplaceSearch, setMarketplaceSearch] = useState('');
  const [marketplaceCategory, setMarketplaceCategory] = useState<ProductCategory>('Semua');

  // Tab 4 (Moderation) state
  const [contentFilter, setContentFilter] = useState<ContentFilter>('all');
  const [contentSearch, setContentSearch] = useState('');
  const [contentNotes, setContentNotes] = useState<Record<string, string>>({});

  // Tab 5 (Admin password change) state
  const [currPassInput, setCurrPassInput] = useState('');
  const [newPassInput, setNewPassInput] = useState('');
  const [confirmNewPassInput, setConfirmNewPassInput] = useState('');
  const [showCurrPass, setShowCurrPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmNewPass, setShowConfirmNewPass] = useState(false);
  const [passChanging, setPassChanging] = useState(false);
  const [passFeedback, setPassFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Confirmation modal & banner
  const [confirmAction, setConfirmAction] = useState<ConfirmActionState | null>(null);
  const [confirmProcessing, setConfirmProcessing] = useState(false);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  const showBanner = (msg: string) => {
    setActionBanner(msg);
  };

  const refreshAuditLogs = () => {
    setAuditLogs(sliveDataService.getAuditLogs());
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
      const syncedAccounts = await sliveDataService.loadManagedAccounts();
      setAccounts(syncedAccounts);
      refreshAuditLogs();
      onAdminLoginSuccess(adminUser);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Gagal masuk sebagai Administrator SLive.'
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleAdminSignOut = () => {
    setAdminPasswordInput('');
    setAdminConfirmPassword('');
    setAuthError(null);
    setForgotAdminMode(false);
    setResetAdminFeedback(null);
    onAdminLogout();
  };

  const handleAdminResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetAdminFeedback(null);
    const targetEmail = adminEmailInput.trim() || ADMIN_EMAIL;
    if (!isAdminEmail(targetEmail)) {
      setResetAdminFeedback({
        type: 'error',
        message: `Reset kata sandi admin hanya berlaku untuk ${ADMIN_EMAIL}.`,
      });
      return;
    }
    setResetAdminSending(true);
    try {
      const res = await sliveDataService.requestPasswordReset(ADMIN_EMAIL);
      setResetAdminFeedback({
        type: res.ok ? 'success' : 'error',
        message: res.message,
      });
    } catch (err) {
      setResetAdminFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Gagal mengirim tautan reset kata sandi admin.',
      });
    } finally {
      setResetAdminSending(false);
    }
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
    refreshAuditLogs();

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

  const handleToggleFeaturedProduct = (product: UmkmProduct) => {
    const nextVal = !product.featured;
    const updatedProducts = sliveDataService.updateProductMarketplaceMeta(
      product.id,
      product.name,
      { featured: nextVal }
    );
    onProductsChange(updatedProducts);
    refreshAuditLogs();
    showBanner(
      nextVal
        ? `"${product.name}" dijadikan Produk Unggulan di urutan teratas Etalase.`
        : `"${product.name}" dilepas dari daftar Produk Unggulan.`
    );
  };

  const handleToggleHalalProduct = (product: UmkmProduct) => {
    const currentVerified =
      product.halalVerified === true ||
      (product.halalVerified !== false && Boolean(product.halalId || product.pirtNumber));
    const nextVal = !currentVerified;
    const updatedProducts = sliveDataService.updateProductMarketplaceMeta(
      product.id,
      product.name,
      { halalVerified: nextVal }
    );
    onProductsChange(updatedProducts);
    refreshAuditLogs();
    showBanner(
      nextVal
        ? `Verifikasi Halal / P-IRT aktif untuk "${product.name}".`
        : `Verifikasi Halal / P-IRT dicabut dari "${product.name}".`
    );
  };

  const handleChangeProductCategory = (
    product: UmkmProduct,
    nextCategory: Exclude<ProductCategory, 'Semua'>
  ) => {
    const updatedProducts = sliveDataService.updateProductMarketplaceMeta(
      product.id,
      product.name,
      { category: nextCategory }
    );
    onProductsChange(updatedProducts);
    refreshAuditLogs();
    showBanner(`Kategori "${product.name}" diperbarui menjadi ${nextCategory}.`);
  };

  const handleToggleContent = (
    kind: 'video' | 'live' | 'product' | 'comment',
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
      note,
      title
    );
    onModerationChange(nextState);
    refreshAuditLogs();
    showBanner(
      !currentlyHidden
        ? `"${title}" disembunyikan dari tampilan publik (Takedown PSE).`
        : `"${title}" dipulihkan kembali ke tampilan publik.`
    );
  };

  const handleToggleFlagContent = (
    kind: 'video' | 'live' | 'product' | 'comment',
    id: string,
    title: string,
    currentlyFlagged: boolean
  ) => {
    const key = `${kind}:${id}`;
    const note =
      contentNotes[key]?.trim() ||
      (!currentlyFlagged ? 'Ditandai untuk peninjauan kepatuhan oleh Operator.' : undefined);
    const nextState = sliveDataService.setContentFlagged(
      kind,
      id,
      !currentlyFlagged,
      note,
      title
    );
    onModerationChange(nextState);
    refreshAuditLogs();
    showBanner(
      !currentlyFlagged
        ? `"${title}" ditandai sebagai Dilaporkan / Flagged.`
        : `Tanda laporan pada "${title}" dihapus.`
    );
  };

  const handleConfirmDelete = async () => {
    if (!confirmAction) return;
    setConfirmProcessing(true);
    try {
      if (confirmAction.type === 'account') {
        const res = await sliveDataService.deleteUserAccount(confirmAction.user.id);
        setAccounts(res.accounts);
        onAccountUpdated?.(res.accounts);
        onProductsChange(res.products);
        onVideosChange(res.videos);
        onLiveStreamsChange(res.liveStreams);
        onCommentsChange(res.commentsByVideo);
        onModerationChange(res.moderationState);
        onAccountDeleted?.(confirmAction.user.id);
        refreshAuditLogs();
        showBanner(
          `Akun "${confirmAction.user.name}" beserta seluruh produk, video, dan live miliknya telah dihapus permanen.`
        );
      } else if (confirmAction.type === 'product') {
        const res = await sliveDataService.deleteProductPermanently(
          confirmAction.product.id,
          confirmAction.product.name
        );
        onProductsChange(res.products);
        onModerationChange(res.moderationState);
        refreshAuditLogs();
        showBanner(`Produk "${confirmAction.product.name}" dihapus permanen dari Marketplace.`);
      } else if (confirmAction.type === 'content') {
        const res = await sliveDataService.deleteContentPermanently(
          confirmAction.kind,
          confirmAction.id,
          confirmAction.title
        );
        onProductsChange(res.products);
        onVideosChange(res.videos);
        onLiveStreamsChange(res.liveStreams);
        onCommentsChange(res.commentsByVideo);
        onModerationChange(res.moderationState);
        refreshAuditLogs();
        showBanner(`"${confirmAction.title}" dihapus permanen dari sistem.`);
      }
      setConfirmAction(null);
    } catch (err) {
      showBanner(err instanceof Error ? err.message : 'Gagal menghapus data secara permanen.');
      setConfirmAction(null);
    } finally {
      setConfirmProcessing(false);
    }
  };

  const handleChangeAdminPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassFeedback(null);
    if (newPassInput.trim().length < 6) {
      setPassFeedback({
        type: 'error',
        message: 'Kata sandi baru minimal 6 karakter.',
      });
      return;
    }
    if (newPassInput !== confirmNewPassInput) {
      setPassFeedback({
        type: 'error',
        message: 'Konfirmasi kata sandi baru tidak cocok.',
      });
      return;
    }

    setPassChanging(true);
    try {
      await sliveDataService.changeAdminPassword({
        currentPassword: currPassInput,
        newPassword: newPassInput,
      });
      setCurrPassInput('');
      setNewPassInput('');
      setConfirmNewPassInput('');
      refreshAuditLogs();
      setPassFeedback({
        type: 'success',
        message: 'Kata sandi admin berhasil diperbarui dan tersimpan aman.',
      });
    } catch (err) {
      setPassFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Gagal mengubah kata sandi admin.',
      });
    } finally {
      setPassChanging(false);
    }
  };

  const handleExportCsv = () => {
    const csvContent = sliveDataService.buildUmkmCsv(accounts, products);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateSlug = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `slive-daftar-umkm-${dateSlug}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    refreshAuditLogs();
    showBanner(`Daftar ${accounts.length} akun UMKM berhasil diekspor ke CSV.`);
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
      Object.keys(moderationState.hiddenProductIds).length +
      Object.keys(moderationState.hiddenCommentKeys).length;

    const flaggedCount =
      Object.keys(moderationState.flaggedVideoIds).length +
      Object.keys(moderationState.flaggedLiveIds).length +
      Object.keys(moderationState.flaggedProductIds).length +
      Object.keys(moderationState.flaggedCommentKeys).length;

    const featuredCount = products.filter((p) => p.featured).length;

    return {
      pendingCount,
      approvedSellers,
      suspendedCount,
      activeUmkmCount,
      targetPct,
      hiddenContentCount,
      flaggedCount,
      featuredCount,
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

  const filteredMarketplaceProducts = useMemo(() => {
    const q = marketplaceSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (marketplaceCategory !== 'Semua' && p.category !== marketplaceCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.storeName.toLowerCase().includes(q) ||
        p.storeLocation.toLowerCase().includes(q) ||
        (p.halalId ?? '').toLowerCase().includes(q) ||
        (p.pirtNumber ?? '').toLowerCase().includes(q)
      );
    });
  }, [products, marketplaceCategory, marketplaceSearch]);

  const totalCommentsCount = useMemo(
    () => Object.values(commentsByVideo).reduce((sum, list) => sum + list.length, 0),
    [commentsByVideo]
  );

  const moderationItems = useMemo(() => {
    const q = contentSearch.trim().toLowerCase();
    const list: Array<{
      kind: 'video' | 'live' | 'product' | 'comment';
      id: string;
      title: string;
      subtitle: string;
      meta: string;
      thumb: string;
      hidden: boolean;
      flagged: boolean;
      note?: string;
    }> = [];

    const includeAllOrFlagged = contentFilter === 'all' || contentFilter === 'flagged';

    if (includeAllOrFlagged || contentFilter === 'video') {
      for (const v of videos) {
        list.push({
          kind: 'video',
          id: v.id,
          title: v.title,
          subtitle: `${v.storeName} · ${v.location}`,
          meta: `${v.creatorHandle} · ${v.durationSec}s`,
          thumb: v.posterImage,
          hidden: Boolean(moderationState.hiddenVideoIds[v.id]),
          flagged: Boolean(moderationState.flaggedVideoIds[v.id]),
          note: moderationState.notes[`video:${v.id}`],
        });
      }
    }

    if (includeAllOrFlagged || contentFilter === 'live') {
      for (const l of liveStreams) {
        list.push({
          kind: 'live',
          id: l.id,
          title: l.title,
          subtitle: `${l.storeName} · ${l.location}`,
          meta: `${l.category} · ${l.viewers} penonton`,
          thumb: l.posterImage,
          hidden: Boolean(moderationState.hiddenLiveIds[l.id]),
          flagged: Boolean(moderationState.flaggedLiveIds[l.id]),
          note: moderationState.notes[`live:${l.id}`],
        });
      }
    }

    if (includeAllOrFlagged || contentFilter === 'product') {
      for (const p of products) {
        list.push({
          kind: 'product',
          id: p.id,
          title: p.name,
          subtitle: `${p.storeName} · ${p.storeLocation}`,
          meta: `${formatCurrency(p.price, currency)} · Stok ${p.stock}`,
          thumb: p.image,
          hidden: Boolean(moderationState.hiddenProductIds[p.id]),
          flagged: Boolean(moderationState.flaggedProductIds[p.id]),
          note: moderationState.notes[`product:${p.id}`],
        });
      }
    }

    if (includeAllOrFlagged || contentFilter === 'comment') {
      for (const v of videos) {
        const listForVideo = commentsByVideo[v.id] ?? [];
        for (const c of listForVideo) {
          const commentKey = `${v.id}:${c.id}`;
          list.push({
            kind: 'comment',
            id: commentKey,
            title: c.text,
            subtitle: `Komentar oleh ${c.user} pada "${v.title}"`,
            meta: `${v.storeName} · ${c.time}`,
            thumb: v.posterImage,
            hidden: Boolean(moderationState.hiddenCommentKeys[commentKey]),
            flagged: Boolean(moderationState.flaggedCommentKeys[commentKey]),
            note: moderationState.notes[`comment:${commentKey}`],
          });
        }
      }
    }

    const filteredByFlag =
      contentFilter === 'flagged' ? list.filter((item) => item.flagged) : list;

    if (!q) return filteredByFlag;
    return filteredByFlag.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q)
    );
  }, [
    videos,
    liveStreams,
    products,
    commentsByVideo,
    contentFilter,
    contentSearch,
    moderationState,
    currency,
  ]);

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
            {forgotAdminMode
              ? 'Reset Kata Sandi Admin'
              : lang === 'en'
              ? 'SLive Admin Login'
              : 'Login Khusus Admin SLive'}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-slate-400 leading-relaxed">
            {forgotAdminMode
              ? `Kirim tautan pemulihan kata sandi resmi ke email administrator (${ADMIN_EMAIL}).`
              : needsFirstRunSetup
              ? 'Aktivasi pertama akun administrator resmi (admin@smessaging.web.id). Tetapkan kata sandi admin untuk membuka panel persetujuan & moderasi.'
              : 'Masuk menggunakan akun resmi administrator SLive (admin@smessaging.web.id) untuk mengelola persetujuan UMKM, marketplace, dan kepatuhan konten PSE.'}
          </p>

          {forgotAdminMode ? (
            <form onSubmit={(e) => void handleAdminResetPasswordSubmit(e)} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-reset-email"
                  className="block text-xs font-semibold text-slate-300 mb-1.5"
                >
                  Email Admin Resmi
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-20" />
                  <input
                    id="admin-reset-email"
                    type="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={adminEmailInput || ADMIN_EMAIL}
                    onChange={(e) => {
                      setAdminEmailInput(e.target.value);
                      if (resetAdminFeedback) setResetAdminFeedback(null);
                    }}
                    placeholder={ADMIN_EMAIL}
                    className="relative z-10 w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-[#0B0F17] border border-white/15 focus:border-[#10B981] focus:outline-none text-sm text-white"
                    required
                  />
                </div>
              </div>

              {resetAdminFeedback && (
                <div
                  role="status"
                  className={`rounded-xl border px-3.5 py-3 text-xs leading-relaxed ${
                    resetAdminFeedback.type === 'success'
                      ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                      : 'bg-rose-500/15 border-rose-400/35 text-rose-200'
                  }`}
                >
                  {resetAdminFeedback.message}
                </div>
              )}

              <button
                type="submit"
                disabled={resetAdminSending}
                className="w-full min-h-[46px] rounded-xl bg-[#10B981] hover:bg-emerald-400 disabled:opacity-60 text-[#051314] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <KeyRound className="w-4 h-4" />
                <span>
                  {resetAdminSending ? 'Mengirim Tautan Reset...' : 'Kirim Email Reset Kata Sandi'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setForgotAdminMode(false);
                  setResetAdminFeedback(null);
                }}
                className="w-full min-h-[42px] rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs font-semibold text-slate-200 transition-colors"
              >
                Kembali ke Login Admin
              </button>
            </form>
          ) : (
            <form onSubmit={(e) => void handleAdminLoginSubmit(e)} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-email-input"
                  className="block text-xs font-semibold text-slate-300 mb-1.5"
                >
                  Email Admin Resmi
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-20" />
                  <input
                    id="admin-email-input"
                    type="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={adminEmailInput}
                    onChange={(e) => {
                      setAdminEmailInput(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder={ADMIN_EMAIL}
                    className="relative z-10 w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-[#0B0F17] border border-white/15 focus:border-[#10B981] focus:outline-none text-sm text-white"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="admin-password-input"
                    className="block text-xs font-semibold text-slate-300"
                  >
                    {needsFirstRunSetup ? 'Buat Kata Sandi Admin (min. 6 karakter)' : 'Kata Sandi Admin'}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotAdminMode(true);
                      setAuthError(null);
                      setResetAdminFeedback(null);
                    }}
                    className="text-[11px] font-semibold text-[#10B981] hover:text-emerald-300 transition-colors"
                  >
                    Lupa kata sandi?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-20" />
                  <input
                    id="admin-password-input"
                    name="password"
                    type={showAdminPass ? 'text' : 'password'}
                    minLength={6}
                    autoComplete={needsFirstRunSetup ? 'new-password' : 'current-password'}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={adminPasswordInput}
                    onChange={(e) => {
                      setAdminPasswordInput(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder="Minimal 6 karakter"
                    className="relative z-10 w-full min-h-[46px] pl-10 pr-11 rounded-xl bg-[#0B0F17] border border-white/15 focus:border-[#10B981] focus:outline-none text-sm text-white"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminPass((prev) => !prev)}
                    aria-label={showAdminPass ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-20 min-h-[34px] min-w-[34px] rounded-lg text-slate-400 hover:text-white flex items-center justify-center transition-colors"
                  >
                    {showAdminPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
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
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-20" />
                    <input
                      id="admin-password-confirm"
                      name="confirm-password"
                      type={showAdminConfirmPass ? 'text' : 'password'}
                      minLength={6}
                      autoComplete="new-password"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      value={adminConfirmPassword}
                      onChange={(e) => {
                        setAdminConfirmPassword(e.target.value);
                        if (authError) setAuthError(null);
                      }}
                      placeholder="Ulangi kata sandi admin"
                      className="relative z-10 w-full min-h-[46px] pl-10 pr-11 rounded-xl bg-[#0B0F17] border border-white/15 focus:border-[#10B981] focus:outline-none text-sm text-white"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminConfirmPass((prev) => !prev)}
                      aria-label={
                        showAdminConfirmPass ? 'Sembunyikan konfirmasi' : 'Tampilkan konfirmasi'
                      }
                      className="absolute right-2 top-1/2 -translate-y-1/2 z-20 min-h-[34px] min-w-[34px] rounded-lg text-slate-400 hover:text-white flex items-center justify-center transition-colors"
                    >
                      {showAdminConfirmPass ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {authError && <p className="text-xs text-rose-400 font-medium">{authError}</p>}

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
          )}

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
                {stats.activeUmkmCount} /{' '}
                {OPERATOR_CONFIG.targetUmkmPilot.toLocaleString('id-ID')}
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
              {stats.approvedSellers} penjual disetujui · {stats.visibleProductsCount} produk
              tayang
            </p>
          </div>

          <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 col-span-2 lg:col-span-1 min-w-0">
            <p className="text-[11px] font-semibold text-rose-300">Moderasi &amp; Flagged</p>
            <p className="mt-1 text-2xl font-bold text-white tabular-nums">
              {stats.hiddenContentCount}{' '}
              <span className="text-sm font-semibold text-amber-300">
                ({stats.flaggedCount} flag)
              </span>
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400 truncate">
              Takedown PSE &amp; laporan konten
            </p>
          </div>
        </div>

        {/* 5 Main Admin Tabs */}
        <div
          role="tablist"
          aria-label="Menu Panel Operator SLive"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 rounded-2xl bg-[#131924] border border-white/[0.08] p-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'approval'}
            onClick={() => setActiveTab('approval')}
            className={`min-h-[44px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'approval'
                ? 'bg-[#10B981] text-[#051314]'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <UserCheck className="w-4 h-4 shrink-0" />
            <span className="truncate">Persetujuan ({stats.pendingCount})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'accounts'}
            onClick={() => setActiveTab('accounts')}
            className={`min-h-[44px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'accounts'
                ? 'bg-[#10B981] text-[#051314]'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span className="truncate">Pantau Akun ({accounts.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'marketplace'}
            onClick={() => setActiveTab('marketplace')}
            className={`min-h-[44px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'marketplace'
                ? 'bg-[#10B981] text-[#051314]'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span className="truncate">Marketplace ({products.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'moderation'}
            onClick={() => setActiveTab('moderation')}
            className={`min-h-[44px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'moderation'
                ? 'bg-[#10B981] text-[#051314]'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span className="truncate">Moderasi PSE</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'admin'}
            onClick={() => setActiveTab('admin')}
            className={`col-span-2 sm:col-span-1 min-h-[44px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'admin'
                ? 'bg-[#10B981] text-[#051314]'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <KeyRound className="w-4 h-4 shrink-0" />
            <span className="truncate">Akun Admin</span>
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
                  Verifikasi calon Penjual UMKM &amp; Pembeli sebelum memperoleh lencana resmi
                  SLive.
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
                            <span className="text-slate-400 block text-[11px]">
                              Email / WhatsApp
                            </span>
                            <span className="text-white font-medium break-all">
                              {acc.contact}
                              {acc.phone && acc.phone !== acc.contact ? ` · ${acc.phone}` : ''}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <span className="text-slate-400 block text-[11px]">Kota di Kepri</span>
                            <span className="text-white font-medium inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-teal-400 shrink-0" />
                              <span className="truncate">{acc.city}</span>
                            </span>
                          </div>
                          <div className="min-w-0">
                            <span className="text-slate-400 block text-[11px]">
                              Handle SMessaging
                            </span>
                            <span className="text-teal-300 font-medium inline-flex items-center gap-1">
                              <MessageSquare className="w-3 h-3 shrink-0" />
                              <span className="truncate">
                                {acc.smessagingHandle || 'Belum diisi'}
                              </span>
                            </span>
                          </div>
                          <div className="min-w-0">
                            <span className="text-slate-400 block text-[11px]">
                              Dokumen Halal / P-IRT
                            </span>
                            {hasDocs ? (
                              <span className="text-emerald-300 font-medium inline-flex items-center gap-1">
                                <FileCheck2 className="w-3 h-3 shrink-0" />
                                <span className="truncate">
                                  {[acc.halalId, acc.pirtNumber].filter(Boolean).join(' · ')}
                                </span>
                              </span>
                            ) : (
                              <span className="text-slate-400">
                                {acc.role === 'buyer'
                                  ? 'Tidak wajib (Pembeli)'
                                  : 'Belum dilampirkan'}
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
                          <span>Setujui &amp; Verifikasi</span>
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
                              acc.moderationNote ||
                                'Ditolak / ditangguhkan pada peninjauan operator.'
                            )
                          }
                          className="min-h-[40px] px-3.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/30 text-amber-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                        >
                          <UserX className="w-4 h-4 shrink-0" />
                          <span>Tolak / Tangguhkan</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setConfirmAction({ type: 'account', user: acc })}
                          className="min-h-[40px] px-3.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/35 border border-rose-500/40 text-rose-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                        >
                          <Trash2 className="w-4 h-4 shrink-0" />
                          <span>Hapus Permanen</span>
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
                              {acc.username} · {acc.contact}
                              {acc.phone && acc.phone !== acc.contact ? ` · ${acc.phone}` : ''} ·{' '}
                              {acc.city}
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
                              className="min-h-[40px] px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/30 text-amber-300 text-xs font-semibold transition-colors"
                            >
                              Bekukan Sementara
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
                                  noteVal ||
                                    'Verifikasi UMKM dicabut sementara untuk tinjauan ulang.'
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

                          <button
                            type="button"
                            onClick={() => setConfirmAction({ type: 'account', user: acc })}
                            className="min-h-[40px] px-3 rounded-xl bg-rose-600/20 hover:bg-rose-600/35 border border-rose-500/40 text-rose-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Hapus Permanen</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        )}

        {/* TAB 3: KELOLA MARKETPLACE */}
        {activeTab === 'marketplace' && (
          <section aria-label="Kelola Marketplace SLive" className="space-y-4">
            <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-white">
                    Kelola Marketplace &amp; Etalase UMKM
                  </h2>
                  <p className="text-xs text-slate-400">
                    Naikkan produk unggulan ke posisi teratas, verifikasi sertifikat Halal / P-IRT,
                    atur kategori, atau hapus produk dari Marketplace.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-lg bg-amber-400/15 border border-amber-400/30 text-amber-300 font-semibold tabular-nums">
                    {stats.featuredCount} Unggulan
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-semibold tabular-nums">
                    {products.length} Total Produk
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={marketplaceSearch}
                    onChange={(e) => setMarketplaceSearch(e.target.value)}
                    placeholder="Cari nama produk, toko UMKM, nomor Halal, atau P-IRT..."
                    className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#0B0F17] border border-white/10 focus:border-[#10B981] focus:outline-none text-xs sm:text-sm text-white"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setMarketplaceCategory(cat)}
                      className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        marketplaceCategory === cat
                          ? 'bg-[#10B981] text-[#051314]'
                          : 'bg-[#0B0F17] border border-white/10 text-slate-300 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {filteredMarketplaceProducts.length === 0 ? (
              <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-8 text-center text-sm text-slate-400">
                Tidak ada produk pada filter kategori/pencarian ini.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredMarketplaceProducts.map((product) => {
                  const isHidden = Boolean(moderationState.hiddenProductIds[product.id]);
                  const isHalalVerified =
                    product.halalVerified === true ||
                    (product.halalVerified !== false &&
                      Boolean(product.halalId || product.pirtNumber));

                  return (
                    <article
                      key={product.id}
                      className={`rounded-2xl border p-4 sm:p-5 space-y-3 min-w-0 ${
                        isHidden
                          ? 'bg-rose-950/20 border-rose-500/30'
                          : product.featured
                          ? 'bg-[#131924] border-amber-400/35'
                          : 'bg-[#131924] border-white/[0.08]'
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <SafeImage
                            src={product.image}
                            alt={product.name}
                            fallbackLabel={product.name}
                            className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-white/10 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {product.featured && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-400 text-[#051314] text-[11px] font-bold">
                                  <Star className="w-3 h-3 fill-[#051314]" />
                                  <span>Unggulan</span>
                                </span>
                              )}
                              {isHalalVerified ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-semibold">
                                  <ShieldCheck className="w-3 h-3" />
                                  <span>Halal / P-IRT Terverifikasi</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/[0.06] text-slate-400 text-[11px] font-medium">
                                  Belum Verifikasi Halal/P-IRT
                                </span>
                              )}
                              {isHidden && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500/20 border border-rose-400/30 text-rose-300 text-[11px] font-semibold">
                                  <EyeOff className="w-3 h-3" />
                                  <span>Disembunyikan</span>
                                </span>
                              )}
                            </div>

                            <h3 className="mt-1.5 text-sm sm:text-base font-bold text-white line-clamp-1">
                              {product.name}
                            </h3>
                            <p className="text-xs text-slate-400 truncate">
                              {product.storeName} · {product.storeLocation} · Stok {product.stock}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-bold text-[#10B981] tabular-nums">
                                {formatCurrency(product.price, currency)}
                              </span>
                              {(product.halalId || product.pirtNumber) && (
                                <span className="text-[11px] text-cyan-300 truncate">
                                  {[
                                    product.halalId ? `Halal: ${product.halalId}` : null,
                                    product.pirtNumber ? `P-IRT: ${product.pirtNumber}` : null,
                                  ]
                                    .filter(Boolean)
                                    .join(' · ')}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0">
                          <label
                            htmlFor={`cat-select-${product.id}`}
                            className="block text-[11px] text-slate-400 mb-1"
                          >
                            Kategori Etalase
                          </label>
                          <select
                            id={`cat-select-${product.id}`}
                            value={product.category}
                            onChange={(e) =>
                              handleChangeProductCategory(
                                product,
                                e.target.value as Exclude<ProductCategory, 'Semua'>
                              )
                            }
                            className="min-h-[38px] px-3 rounded-xl bg-[#0B0F17] border border-white/15 text-xs text-white focus:border-[#10B981] focus:outline-none"
                          >
                            {PRODUCT_CATEGORIES.filter(
                              (c): c is Exclude<ProductCategory, 'Semua'> => c !== 'Semua'
                            ).map((catOption) => (
                              <option key={catOption} value={catOption}>
                                {catOption}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-2 border-t border-white/[0.06]">
                        <button
                          type="button"
                          onClick={() => handleToggleFeaturedProduct(product)}
                          className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                            product.featured
                              ? 'bg-amber-400 hover:bg-amber-300 text-[#051314]'
                              : 'bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 text-amber-300'
                          }`}
                        >
                          <Star
                            className={`w-4 h-4 shrink-0 ${
                              product.featured ? 'fill-[#051314]' : ''
                            }`}
                          />
                          <span>
                            {product.featured ? 'Unggulan Aktif' : 'Jadikan Unggulan'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleHalalProduct(product)}
                          className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                            isHalalVerified
                              ? 'bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-300'
                              : 'bg-white/[0.08] hover:bg-white/[0.14] text-slate-200'
                          }`}
                        >
                          <ShieldCheck className="w-4 h-4 shrink-0" />
                          <span>
                            {isHalalVerified
                              ? 'Halal / P-IRT Terverifikasi'
                              : 'Verifikasi Halal / P-IRT'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleToggleContent('product', product.id, product.name, isHidden)
                          }
                          className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                            isHidden
                              ? 'bg-[#10B981] hover:bg-emerald-400 text-[#051314] font-bold'
                              : 'bg-white/[0.08] hover:bg-white/[0.14] text-slate-200'
                          }`}
                        >
                          {isHidden ? (
                            <>
                              <Eye className="w-4 h-4 shrink-0" />
                              <span>Tayangkan Kembali</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-4 h-4 shrink-0" />
                              <span>Sembunyikan / Takedown</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => setConfirmAction({ type: 'product', product })}
                          className="min-h-[40px] px-3.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/35 border border-rose-500/40 text-rose-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                        >
                          <Trash2 className="w-4 h-4 shrink-0" />
                          <span>Hapus Produk</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 4: MODERASI VIDEO, LIVE, ETALASE & KOMENTAR (KEPATUHAN PSE) */}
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
                      Menghitung toko &amp; pelaku UMKM aktif yang lolos moderasi dan tayang di
                      SLive.
                    </p>
                  </div>
                </div>
                <span className="text-sm sm:text-base font-bold text-[#10B981] tabular-nums">
                  {stats.activeUmkmCount} /{' '}
                  {OPERATOR_CONFIG.targetUmkmPilot.toLocaleString('id-ID')} UMKM ({stats.targetPct}
                  %)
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
            <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 space-y-3">
              <div className="relative w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={contentSearch}
                  onChange={(e) => setContentSearch(e.target.value)}
                  placeholder="Cari judul video, komentar, siaran live, produk, atau toko UMKM..."
                  className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#0B0F17] border border-white/10 focus:border-[#10B981] focus:outline-none text-xs sm:text-sm text-white"
                />
              </div>

              <div className="flex flex-wrap gap-1.5 items-center">
                {(
                  [
                    {
                      id: 'all',
                      label: `Semua (${videos.length + liveStreams.length + products.length + totalCommentsCount})`,
                    },
                    {
                      id: 'flagged',
                      label: `Dilaporkan / Flagged (${stats.flaggedCount})`,
                    },
                    { id: 'video', label: `Video (${videos.length})` },
                    { id: 'live', label: `Live (${liveStreams.length})` },
                    { id: 'product', label: `Etalase (${products.length})` },
                    { id: 'comment', label: `Komentar (${totalCommentsCount})` },
                  ] as const
                ).map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setContentFilter(chip.id)}
                    className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold transition-colors ${
                      contentFilter === chip.id
                        ? chip.id === 'flagged'
                          ? 'bg-amber-400 text-[#051314]'
                          : 'bg-[#10B981] text-[#051314]'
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
                  {contentFilter === 'flagged'
                    ? 'Belum ada konten atau komentar yang ditandai sebagai Dilaporkan / Flagged.'
                    : 'Tidak ada konten pada filter ini.'}
                </div>
              ) : (
                moderationItems.map((item) => {
                  const noteKey = `${item.kind}:${item.id}`;
                  const KindIcon =
                    item.kind === 'video'
                      ? Film
                      : item.kind === 'live'
                      ? Radio
                      : item.kind === 'product'
                      ? ShoppingBag
                      : MessageSquare;
                  const kindLabel =
                    item.kind === 'video'
                      ? 'Video For You'
                      : item.kind === 'live'
                      ? 'Live UMKM'
                      : item.kind === 'product'
                      ? 'Etalase Produk'
                      : 'Komentar Video';

                  return (
                    <article
                      key={noteKey}
                      className={`rounded-2xl border p-4 space-y-3 min-w-0 ${
                        item.hidden
                          ? 'bg-rose-950/20 border-rose-500/30'
                          : item.flagged
                          ? 'bg-amber-950/15 border-amber-400/35'
                          : 'bg-[#131924] border-white/[0.08]'
                      }`}
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <SafeImage
                          src={item.thumb}
                          alt={item.title}
                          fallbackLabel={item.title}
                          className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover border border-white/10 shrink-0"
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
                            {item.flagged && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[11px] font-semibold">
                                <Flag className="w-3 h-3" />
                                <span>Dilaporkan / Flagged</span>
                              </span>
                            )}
                          </div>

                          <h3 className="mt-1.5 text-sm font-bold text-white line-clamp-2 break-words">
                            {item.title}
                          </h3>
                          <p className="text-xs text-slate-400 truncate">{item.subtitle}</p>
                          <p className="text-[11px] text-teal-300 tabular-nums mt-0.5">
                            {item.meta}
                          </p>
                          {item.note && (
                            <p className="mt-1.5 text-[11px] text-rose-200 break-words">
                              Catatan Moderasi: {item.note}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col lg:flex-row gap-2 pt-2 border-t border-white/[0.06]">
                        <input
                          type="text"
                          value={contentNotes[noteKey] ?? item.note ?? ''}
                          onChange={(e) =>
                            setContentNotes((prev) => ({
                              ...prev,
                              [noteKey]: e.target.value,
                            }))
                          }
                          placeholder="Catatan alasan flag / takedown PSE (opsional)..."
                          className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#0B0F17] border border-white/10 focus:border-[#06B6D4] focus:outline-none text-xs text-white"
                        />

                        <div className="flex flex-wrap gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleFlagContent(
                                item.kind,
                                item.id,
                                item.title,
                                item.flagged
                              )
                            }
                            className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                              item.flagged
                                ? 'bg-amber-400 text-[#051314] font-bold'
                                : 'bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/30 text-amber-300'
                            }`}
                          >
                            <Flag className="w-3.5 h-3.5 shrink-0" />
                            <span>{item.flagged ? 'Hapus Flag' : 'Tandai (Flag)'}</span>
                          </button>

                          {item.hidden ? (
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleContent(item.kind, item.id, item.title, true)
                              }
                              className="min-h-[40px] px-3 rounded-xl bg-[#10B981] hover:bg-emerald-400 text-[#051314] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5 shrink-0" />
                              <span>Pulihkan</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleContent(item.kind, item.id, item.title, false)
                              }
                              className="min-h-[40px] px-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                            >
                              <EyeOff className="w-3.5 h-3.5 shrink-0" />
                              <span>Takedown</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                type: 'content',
                                kind: item.kind,
                                id: item.id,
                                title: item.title,
                              })
                            }
                            className="min-h-[40px] px-3 rounded-xl bg-rose-600/20 hover:bg-rose-600/35 border border-rose-500/40 text-rose-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Hapus Permanen</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        )}

        {/* TAB 5: AKUN ADMIN & LAPORAN */}
        {activeTab === 'admin' && (
          <section aria-label="Akun Admin dan Laporan Operator" className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Operator Profile + Export CSV */}
              <div className="space-y-4">
                <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-5 space-y-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-[#10B981]/15 border border-[#10B981]/35 flex items-center justify-center text-[#10B981] shrink-0">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] font-semibold text-[#06B6D4] uppercase tracking-wider">
                        Sesi Operator Resmi
                      </span>
                      <h2 className="text-base font-bold text-white truncate">
                        {currentUser?.name || 'Admin Operator SLive'}
                      </h2>
                      <p className="text-xs text-slate-300 truncate">{ADMIN_EMAIL}</p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#0B0F17] border border-white/[0.06] p-3.5 text-xs space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400">Pengelola Ekosistem</span>
                      <span className="text-white font-semibold">
                        {OPERATOR_CONFIG.organizationName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400">Status Proteksi Akun</span>
                      <span className="text-emerald-300 font-semibold">
                        Dilindungi (Tidak Dapat Dihapus)
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400">Total Akun UMKM &amp; Pembeli</span>
                      <span className="text-white font-bold tabular-nums">
                        {accounts.length} akun
                      </span>
                    </div>
                  </div>
                </div>

                {/* Export CSV Card */}
                <div className="rounded-2xl bg-[#131924] border border-[#06B6D4]/30 p-5 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#06B6D4]/15 border border-[#06B6D4]/30 flex items-center justify-center text-[#06B6D4] shrink-0">
                      <Download className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-white">
                        Laporan Rekap UMKM Pemda &amp; Investor
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-400 leading-relaxed">
                        Unduh rekap lengkap seluruh akun &amp; pelaku UMKM terdaftar beserta status
                        verifikasi, nomor Halal/P-IRT, kota Kepri, dan jumlah produk.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#06B6D4] hover:bg-cyan-300 text-[#051314] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>Export Daftar UMKM (.CSV)</span>
                  </button>
                </div>
              </div>

              {/* Change Admin Password Form */}
              <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-5">
                <div className="flex items-center gap-2.5 mb-4">
                  <KeyRound className="w-5 h-5 text-[#10B981] shrink-0" />
                  <div>
                    <h2 className="text-base font-bold text-white">Ubah Kata Sandi Admin</h2>
                    <p className="text-xs text-slate-400">
                      Perbarui kata sandi masuk Panel Admin untuk {ADMIN_EMAIL}.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={(e) => void handleChangeAdminPasswordSubmit(e)}
                  className="space-y-3.5"
                >
                  <div>
                    <label
                      htmlFor="admin-curr-pass"
                      className="block text-xs font-semibold text-slate-300 mb-1"
                    >
                      Kata Sandi Saat Ini
                    </label>
                    <div className="relative">
                      <input
                        id="admin-curr-pass"
                        type={showCurrPass ? 'text' : 'password'}
                        autoComplete="current-password"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        value={currPassInput}
                        onChange={(e) => {
                          setCurrPassInput(e.target.value);
                          if (passFeedback) setPassFeedback(null);
                        }}
                        placeholder="Masukkan kata sandi saat ini"
                        className="relative z-10 w-full min-h-[44px] pl-3.5 pr-11 rounded-xl bg-[#0B0F17] border border-white/15 focus:border-[#10B981] focus:outline-none text-sm text-white"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrPass((prev) => !prev)}
                        aria-label={showCurrPass ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 z-20 min-h-[34px] min-w-[34px] rounded-lg text-slate-400 hover:text-white flex items-center justify-center transition-colors"
                      >
                        {showCurrPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-new-pass"
                      className="block text-xs font-semibold text-slate-300 mb-1"
                    >
                      Kata Sandi Baru (min. 6 karakter)
                    </label>
                    <div className="relative">
                      <input
                        id="admin-new-pass"
                        type={showNewPass ? 'text' : 'password'}
                        minLength={6}
                        autoComplete="new-password"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        value={newPassInput}
                        onChange={(e) => {
                          setNewPassInput(e.target.value);
                          if (passFeedback) setPassFeedback(null);
                        }}
                        placeholder="Minimal 6 karakter"
                        className="relative z-10 w-full min-h-[44px] pl-3.5 pr-11 rounded-xl bg-[#0B0F17] border border-white/15 focus:border-[#10B981] focus:outline-none text-sm text-white"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPass((prev) => !prev)}
                        aria-label={showNewPass ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 z-20 min-h-[34px] min-w-[34px] rounded-lg text-slate-400 hover:text-white flex items-center justify-center transition-colors"
                      >
                        {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-confirm-new-pass"
                      className="block text-xs font-semibold text-slate-300 mb-1"
                    >
                      Konfirmasi Kata Sandi Baru
                    </label>
                    <div className="relative">
                      <input
                        id="admin-confirm-new-pass"
                        type={showConfirmNewPass ? 'text' : 'password'}
                        minLength={6}
                        autoComplete="new-password"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        value={confirmNewPassInput}
                        onChange={(e) => {
                          setConfirmNewPassInput(e.target.value);
                          if (passFeedback) setPassFeedback(null);
                        }}
                        placeholder="Ulangi kata sandi baru"
                        className="relative z-10 w-full min-h-[44px] pl-3.5 pr-11 rounded-xl bg-[#0B0F17] border border-white/15 focus:border-[#10B981] focus:outline-none text-sm text-white"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmNewPass((prev) => !prev)}
                        aria-label={
                          showConfirmNewPass ? 'Sembunyikan konfirmasi' : 'Tampilkan konfirmasi'
                        }
                        className="absolute right-2 top-1/2 -translate-y-1/2 z-20 min-h-[34px] min-w-[34px] rounded-lg text-slate-400 hover:text-white flex items-center justify-center transition-colors"
                      >
                        {showConfirmNewPass ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {passFeedback && (
                    <p
                      className={`text-xs font-medium ${
                        passFeedback.type === 'success' ? 'text-emerald-300' : 'text-rose-400'
                      }`}
                    >
                      {passFeedback.message}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={passChanging}
                    className="w-full min-h-[44px] rounded-xl bg-[#10B981] hover:bg-emerald-400 disabled:opacity-60 text-[#051314] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>{passChanging ? 'Menyimpan...' : 'Simpan Kata Sandi Baru'}</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Operator Audit Log */}
            <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <ClipboardList className="w-5 h-5 text-[#06B6D4] shrink-0" />
                  <div>
                    <h2 className="text-base font-bold text-white">
                      Audit Log Aktivitas Operator
                    </h2>
                    <p className="text-xs text-slate-400">
                      Catatan otomatis aksi persetujuan, penangguhan, penghapusan, moderasi PSE,
                      dan pengelolaan marketplace.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-slate-300 tabular-nums">
                  {auditLogs.length} aktivitas tercatat
                </span>
              </div>

              {auditLogs.length === 0 ? (
                <div className="rounded-xl bg-[#0B0F17] border border-white/[0.06] p-6 text-center text-xs text-slate-400">
                  Belum ada aktivitas operator tercatat pada sesi ini. Setiap aksi Approve,
                  Suspend, Hapus, Takedown, atau Marketplace akan muncul otomatis di sini.
                </div>
              ) : (
                <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                  {auditLogs.map((log) => {
                    const badge = AUDIT_ACTION_BADGES[log.action] ?? {
                      label: log.action,
                      cls: 'bg-white/[0.08] border-white/15 text-slate-300',
                    };
                    const formattedTime = new Date(log.timestamp).toLocaleString('id-ID', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    });

                    return (
                      <div
                        key={log.id}
                        className="rounded-xl bg-[#0B0F17] border border-white/[0.06] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-bold ${badge.cls}`}
                            >
                              {badge.label}
                            </span>
                            <span className="text-[11px] text-slate-400 tabular-nums">
                              {formattedTime}
                            </span>
                            <span className="text-[11px] text-[#06B6D4] truncate">
                              {log.actorEmail}
                            </span>
                          </div>
                          <p className="text-xs font-medium text-white break-words">
                            {log.summary}
                          </p>
                          {log.detail && (
                            <p className="text-[11px] text-slate-400 break-words">{log.detail}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Permanent Deletion Confirmation Dialog Modal */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-title"
          onClick={() => !confirmProcessing && setConfirmAction(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#131924] border border-rose-500/35 p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-400/30 flex items-center justify-center text-rose-400 shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="confirm-delete-title" className="text-base font-bold text-white">
                    {confirmAction.type === 'account'
                      ? 'Hapus Akun Permanen?'
                      : confirmAction.type === 'product'
                      ? 'Hapus Produk Permanen?'
                      : 'Hapus Konten Permanen?'}
                  </h3>
                  <p className="text-xs text-rose-300">Tindakan ini tidak dapat dibatalkan.</p>
                </div>
              </div>
              <button
                type="button"
                disabled={confirmProcessing}
                onClick={() => setConfirmAction(null)}
                aria-label="Tutup dialog"
                className="min-h-[36px] min-w-[36px] rounded-lg text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed break-words">
              {confirmAction.type === 'account' && (
                <>
                  Anda akan menghapus permanen akun{' '}
                  <strong className="text-white">{confirmAction.user.name}</strong> (
                  {confirmAction.user.contact}) beserta seluruh video, siaran live, komentar, dan
                  produk UMKM miliknya.
                </>
              )}
              {confirmAction.type === 'product' && (
                <>
                  Produk{' '}
                  <strong className="text-white">{confirmAction.product.name}</strong> dari{' '}
                  {confirmAction.product.storeName} akan dihapus permanen dari Etalase &amp;
                  Marketplace SLive.
                </>
              )}
              {confirmAction.type === 'content' && (
                <>
                  Konten <strong className="text-white">&ldquo;{confirmAction.title}&rdquo;</strong>{' '}
                  akan dihapus permanen dari sistem SLive.
                </>
              )}
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={confirmProcessing}
                onClick={() => setConfirmAction(null)}
                className="min-h-[42px] px-4 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-xs sm:text-sm font-semibold text-slate-200 transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={confirmProcessing}
                onClick={() => void handleConfirmDelete()}
                className="min-h-[42px] px-4 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-4 h-4 shrink-0" />
                <span>{confirmProcessing ? 'Menghapus...' : 'Ya, Hapus Permanen'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
