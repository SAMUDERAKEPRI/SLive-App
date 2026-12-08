import { useEffect, useRef, useState } from 'react';
import { AdminOperatorView } from './components/AdminOperatorView';
import { AuthModal } from './components/AuthModal';
import { BottomNav } from './components/BottomNav';
import { EtalaseGrid } from './components/EtalaseGrid';
import { LiveGrid } from './components/LiveGrid';
import { Navbar } from './components/Navbar';
import { OfflineIndicator } from './components/PWAStatus';
import { ProductDrawer } from './components/ProductDrawer';
import { PublicLegalPage } from './components/PublicLegalPage';
import { SettingsPage, type SettingsSubPage } from './components/SettingsPage';
import { Sidebar } from './components/Sidebar';
import { SliveStudioModal } from './components/SliveStudioModal';
import { SmessagingPreviewToast } from './components/SmessagingPreviewToast';
import { VideoFeed } from './components/VideoFeed';
import { UI_TEXT } from './i18n/translations';
import { initializeAdMob } from './services/admobService';
import { sliveDataService } from './services/sliveDataService';
import type {
  ContentModerationState,
  CurrencyCode,
  Language,
  LiveStreamItem,
  MainTab,
  NewLiveStreamInput,
  NewProductVideoInput,
  NotificationPrefs,
  ProductVariant,
  ProfileUpdateInput,
  ShortVideoItem,
  SliveUser,
  UmkmProduct,
  VideoComment,
} from './types/slive';

const LANG_STORAGE_KEY = 'slive_lang';
const DEFAULT_MUTED_STORAGE_KEY = 'slive_default_muted';

function getInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'id') return saved;
  } catch {
    // Ignore storage access errors in restricted sandboxes
  }
  return 'id';
}

function getInitialDefaultMuted(): boolean {
  try {
    const saved = window.localStorage.getItem(DEFAULT_MUTED_STORAGE_KEY);
    if (saved === 'true') return true;
  } catch {
    // Ignore storage access errors
  }
  // Sound ON by default when app opens (browser autoplay policy fallback handled in VideoCard)
  return false;
}

function detectLegalRoute(pathname: string): '/privacy' | '/delete-account' | null {
  if (pathname === '/privacy') return '/privacy';
  if (pathname === '/delete-account') return '/delete-account';
  return null;
}

function detectAdminRoute(pathname: string): boolean {
  return pathname === '/admin';
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [currency, setCurrency] = useState<CurrencyCode>(() => sliveDataService.getCurrency());
  const [legalRoute, setLegalRoute] = useState<'/privacy' | '/delete-account' | null>(() =>
    typeof window !== 'undefined' ? detectLegalRoute(window.location.pathname) : null
  );
  const [adminRoute, setAdminRoute] = useState<boolean>(() =>
    typeof window !== 'undefined' ? detectAdminRoute(window.location.pathname) : false
  );
  const [moderationState, setModerationState] = useState<ContentModerationState>(() =>
    sliveDataService.getModerationState()
  );
  const [activeTab, setActiveTab] = useState<MainTab>('foryou');
  const [settingsSubPage, setSettingsSubPage] = useState<SettingsSubPage>('main');
  const [etalaseSearch, setEtalaseSearch] = useState('');
  const [inspectedProduct, setInspectedProduct] = useState<UmkmProduct | null>(null);
  const [dataSaverMode, setDataSaverMode] = useState(false);
  const [defaultMuted, setDefaultMuted] = useState<boolean>(getInitialDefaultMuted);
  const [notifPrefs, setNotifPrefs] = useState<NotificationPrefs>(() =>
    sliveDataService.getNotificationPrefs()
  );

  const [user, setUser] = useState<SliveUser | null>(() => sliveDataService.getCurrentUser());
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [products, setProducts] = useState<UmkmProduct[]>(() =>
    sliveDataService.getProductsSync()
  );
  const [videos, setVideos] = useState<ShortVideoItem[]>(() =>
    sliveDataService.getVideosSync()
  );
  const [liveStreams, setLiveStreams] = useState<LiveStreamItem[]>(() =>
    sliveDataService.getLiveStreamsSync()
  );
  const [studioOpen, setStudioOpen] = useState(false);
  const [autoOpenVideoId, setAutoOpenVideoId] = useState<string | null>(null);
  const [pendingLiveRoomId, setPendingLiveRoomId] = useState<string | null>(null);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>(() =>
    sliveDataService.getLikedMap()
  );
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>(() =>
    sliveDataService.getSavedMap()
  );
  const [boostedProductIds, setBoostedProductIds] = useState<Record<string, boolean>>({});
  const [commentsByVideo, setCommentsByVideo] = useState<Record<string, VideoComment[]>>(() =>
    sliveDataService.getCommentsMap(sliveDataService.getVideosSync())
  );

  const [smessagingPreview, setSmessagingPreview] = useState<{
    visible: boolean;
    product: UmkmProduct | null;
    variant: ProductVariant | null;
  }>({ visible: false, product: null, variant: null });

  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      const [loadedProducts, loadedVideos, syncedUser] = await Promise.all([
        sliveDataService.loadProducts(),
        sliveDataService.loadVideos(),
        sliveDataService.syncCurrentUserFromCloud(),
      ]);
      if (!active) return;
      setProducts(loadedProducts);
      setVideos(loadedVideos);
      setCommentsByVideo(sliveDataService.getCommentsMap(loadedVideos));
      setUser(syncedUser);
    })();
    void initializeAdMob();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setLegalRoute(detectLegalRoute(window.location.pathname));
      setAdminRoute(detectAdminRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage write errors
    }
  }, [lang]);

  useEffect(() => {
    try {
      window.localStorage.setItem(DEFAULT_MUTED_STORAGE_KEY, String(defaultMuted));
    } catch {
      // Ignore storage write errors
    }
  }, [defaultMuted]);

  const handleChangeCurrency = (next: CurrencyCode) => {
    setCurrency(next);
    sliveDataService.setCurrency(next);
  };

  const handleChangeNotifPrefs = (next: NotificationPrefs) => {
    setNotifPrefs(next);
    sliveDataService.setNotificationPrefs(next);
  };

  const handleOpenLegalRoute = (route: '/privacy' | '/delete-account') => {
    try {
      window.history.pushState({}, '', route);
    } catch {
      // Ignore history push errors in restricted iframes
    }
    setLegalRoute(route);
    window.scrollTo({ top: 0 });
  };

  const handleExitLegalRoute = () => {
    try {
      window.history.pushState({}, '', '/');
    } catch {
      // Ignore history push errors
    }
    setLegalRoute(null);
  };

  const handleOpenAdminPanel = () => {
    try {
      window.history.pushState({}, '', '/admin');
    } catch {
      // Ignore history push errors in restricted iframes
    }
    setAdminRoute(true);
    window.scrollTo({ top: 0 });
  };

  const handleExitAdminPanel = () => {
    try {
      window.history.pushState({}, '', '/');
    } catch {
      // Ignore history push errors
    }
    setAdminRoute(false);
  };

  const handleSelectTab = (tab: MainTab) => {
    setActiveTab(tab);
    if (tab !== 'settings') {
      setSettingsSubPage('main');
    }
    mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSidebarSearch = (query: string) => {
    setEtalaseSearch(query);
    if (activeTab !== 'etalase') {
      setActiveTab('etalase');
      mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleLike = (videoId: string) => {
    setLikedIds((prev) => {
      const next = { ...prev, [videoId]: !prev[videoId] };
      sliveDataService.setLikedMap(next);
      return next;
    });
  };

  const handleToggleSave = (videoId: string) => {
    setSavedIds((prev) => {
      const next = { ...prev, [videoId]: !prev[videoId] };
      sliveDataService.setSavedMap(next);
      return next;
    });
  };

  const handleAddComment = (videoId: string, text: string) => {
    const fy = UI_TEXT[lang].forYou;
    const newComment: VideoComment = {
      id: `user-${Date.now()}`,
      user: user?.username ?? fy.guestUser,
      text,
      textEn: text,
      time: fy.justNow,
      timeEn: fy.justNow,
    };
    setCommentsByVideo((prev) => {
      const nextList = [newComment, ...(prev[videoId] ?? [])];
      void sliveDataService.saveVideoComment(videoId, newComment, nextList);
      return {
        ...prev,
        [videoId]: nextList,
      };
    });
  };

  const handleAddProductVideo = async (input: NewProductVideoInput) => {
    const created = await sliveDataService.addProductAndVideo(input, user);
    if (created.product) {
      setProducts((prev) => [created.product!, ...prev]);
    }
    setVideos((prev) => [created.video, ...prev]);
    setCommentsByVideo((prev) => ({
      ...prev,
      [created.video.id]: [],
    }));
    return created;
  };

  const handlePublishStudioPost = async (input: NewProductVideoInput) => {
    const created = await handleAddProductVideo(input);
    setStudioOpen(false);
    setAutoOpenVideoId(created.video.id);
    setActiveTab('foryou');
    mainRef.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  };

  const handlePublishLive = async (input: NewLiveStreamInput) => {
    const createdStream = await sliveDataService.addLiveStream(input, products, user);
    setLiveStreams((prev) => [createdStream, ...prev]);
    setActiveTab('live');
    setPendingLiveRoomId(createdStream.id);
  };

  const handleLogout = () => {
    void sliveDataService.logoutUser();
    setUser(null);
  };

  const handleUpdateProfile = async (patch: ProfileUpdateInput) => {
    if (!user) return;
    const prevName = user.name;
    const updatedUser = await sliveDataService.updateCurrentUserProfile(user, patch);
    setUser(updatedUser);

    const isVinanaOwner =
      user.id === 'seed-approved-vinana' ||
      (user.smessagingHandle || '').toLowerCase() === 'vinanachips.tpi';

    // Real-time sync across active products, videos, and live streams authored by this user
    setProducts((prev) =>
      prev.map((p) =>
        p.createdByUserId === user.id ||
        p.ownerId === user.id ||
        (isVinanaOwner && p.isPilotUmkm)
          ? {
              ...p,
              storeName: updatedUser.name,
              ownerName: updatedUser.name,
              storeAvatar: updatedUser.avatar,
              storeLocation: updatedUser.city,
              storeLocationEn: updatedUser.city,
              smessagingHandle: updatedUser.smessagingHandle ?? p.smessagingHandle,
              sellerHandle: updatedUser.smessagingHandle ?? p.sellerHandle,
              halalId: updatedUser.halalId ?? p.halalId,
              pirtNumber: updatedUser.pirtNumber ?? p.pirtNumber,
            }
          : p
      )
    );
    setVideos((prev) =>
      prev.map((v) =>
        v.createdByUserId === user.id ||
        v.ownerId === user.id ||
        (isVinanaOwner && v.isPilotUmkm)
          ? {
              ...v,
              creatorName: updatedUser.name,
              creatorHandle: updatedUser.username,
              storeName: updatedUser.name,
              ownerName: updatedUser.name,
              storeAvatar: updatedUser.avatar,
              location: updatedUser.city,
              sellerHandle: updatedUser.smessagingHandle ?? v.sellerHandle,
            }
          : v
      )
    );
    setLiveStreams((prev) =>
      prev.map((l) =>
        l.storeName === prevName || l.hostName === prevName
          ? {
              ...l,
              hostName: updatedUser.name,
              storeName: updatedUser.name,
              storeAvatar: updatedUser.avatar,
              location: updatedUser.city,
            }
          : l
      )
    );
  };

  const handleBoostProducts = (productIds: string[]) => {
    if (productIds.length === 0) return;
    setBoostedProductIds((prev) => {
      const next = { ...prev };
      for (const id of productIds) {
        next[id] = true;
      }
      return next;
    });
  };

  const prioritizedProducts = [...products].sort((a, b) => {
    const aScore = (a.featured ? 2 : 0) + (boostedProductIds[a.id] ? 1 : 0);
    const bScore = (b.featured ? 2 : 0) + (boostedProductIds[b.id] ? 1 : 0);
    return bScore - aScore;
  });

  const handleDeleteAccountData = async () => {
    await sliveDataService.deleteUserAccountAndData();
    setUser(null);
    setLikedIds({});
    setSavedIds({});
  };

  const handleOpenSmessaging = (
    product?: UmkmProduct | null,
    variant?: ProductVariant | null
  ) => {
    setSmessagingPreview({
      visible: true,
      product: product ?? null,
      variant: variant ?? null,
    });
  };

  const visibleProducts = prioritizedProducts.filter(
    (p) => !moderationState.hiddenProductIds[p.id]
  );
  const visibleVideos = videos.filter((v) => !moderationState.hiddenVideoIds[v.id]);
  const visibleLiveStreams = liveStreams.filter((l) => !moderationState.hiddenLiveIds[l.id]);
  const visibleCommentsByVideo = Object.fromEntries(
    Object.entries(commentsByVideo).map(([videoId, list]) => [
      videoId,
      list.filter((c) => !moderationState.hiddenCommentKeys[`${videoId}:${c.id}`]),
    ])
  );

  if (adminRoute) {
    return (
      <AdminOperatorView
        lang={lang}
        currency={currency}
        currentUser={user}
        videos={videos}
        liveStreams={liveStreams}
        products={prioritizedProducts}
        commentsByVideo={commentsByVideo}
        moderationState={moderationState}
        onModerationChange={setModerationState}
        onProductsChange={setProducts}
        onVideosChange={setVideos}
        onLiveStreamsChange={setLiveStreams}
        onCommentsChange={setCommentsByVideo}
        onAccountUpdated={(updatedAccounts) => {
          if (!user) return;
          const matched = updatedAccounts.find((a) => a.id === user.id);
          if (matched) setUser(matched);
        }}
        onAccountDeleted={(deletedUserId) => {
          if (user?.id === deletedUserId) {
            setUser(null);
          }
        }}
        onAdminLoginSuccess={(adminUser) => setUser(adminUser)}
        onAdminLogout={handleLogout}
        onExit={handleExitAdminPanel}
      />
    );
  }

  if (legalRoute) {
    return (
      <PublicLegalPage
        route={legalRoute}
        lang={lang}
        onExitRoute={handleExitLegalRoute}
        onDeleteAccountData={handleDeleteAccountData}
      />
    );
  }

  const isForYou = activeTab === 'foryou';

  return (
    <div className="bg-[#0B0F17] text-[#F1F5F9] flex flex-col h-[100dvh] overflow-hidden lg:flex-row lg:min-h-[100dvh] lg:h-auto lg:overflow-visible overflow-x-clip">
      {/* Desktop Fixed Left Sidebar (>= 1024px) */}
      <Sidebar
        lang={lang}
        activeTab={activeTab}
        user={user}
        searchQuery={etalaseSearch}
        onSearchSubmit={handleSidebarSearch}
        onChangeLang={setLang}
        onSelectTab={handleSelectTab}
        onOpenAuth={() => setAuthModalOpen(true)}
        onOpenProfile={() => {
          setActiveTab('settings');
          setSettingsSubPage('profile');
        }}
        onOpenSmessaging={() => handleOpenSmessaging(null)}
      />

      {/* Mobile (<768px logo only) & Tablet (768px-1023px) Top Header */}
      <Navbar
        lang={lang}
        activeTab={activeTab}
        onChangeLang={setLang}
        onSelectTab={handleSelectTab}
        onOpenSmessaging={() => handleOpenSmessaging(null)}
      />

      {/* Main Content Shell */}
      <main
        ref={mainRef}
        className={
          isForYou
            ? 'flex-1 min-w-0 min-h-0 overflow-hidden lg:overflow-visible lg:pb-10'
            : 'flex-1 min-w-0 min-h-0 overflow-y-auto overflow-x-hidden android-scroll overscroll-y-contain pb-24 lg:overflow-visible lg:pb-10'
        }
      >
        {activeTab === 'foryou' && (
          <VideoFeed
            lang={lang}
            currency={currency}
            videos={visibleVideos}
            products={visibleProducts}
            likedIds={likedIds}
            savedIds={savedIds}
            commentsByVideo={visibleCommentsByVideo}
            dataSaverMode={dataSaverMode}
            defaultMuted={defaultMuted}
            autoPlayVideos={notifPrefs.autoPlayVideos}
            autoOpenVideoId={autoOpenVideoId}
            onClearAutoOpenVideo={() => setAutoOpenVideoId(null)}
            onToggleDataSaver={() => setDataSaverMode((prev) => !prev)}
            onToggleLike={handleToggleLike}
            onToggleSave={handleToggleSave}
            onAddComment={handleAddComment}
            onOpenSmessaging={(product, variant) => handleOpenSmessaging(product, variant)}
          />
        )}

        {activeTab === 'live' && (
          <LiveGrid
            lang={lang}
            currency={currency}
            products={visibleProducts}
            streams={visibleLiveStreams}
            externalActiveStreamId={pendingLiveRoomId}
            onClearExternalStreamId={() => setPendingLiveRoomId(null)}
            dataSaverMode={dataSaverMode}
            defaultMuted={defaultMuted}
            onToggleDataSaver={() => setDataSaverMode((prev) => !prev)}
            onOpenSmessaging={(product, variant) => handleOpenSmessaging(product, variant)}
          />
        )}

        {activeTab === 'etalase' && (
          <EtalaseGrid
            lang={lang}
            currency={currency}
            products={visibleProducts}
            searchQuery={etalaseSearch}
            onSearchChange={setEtalaseSearch}
            onInspectProduct={setInspectedProduct}
            onOpenSmessaging={(product, variant) => handleOpenSmessaging(product, variant)}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsPage
            lang={lang}
            currency={currency}
            user={user}
            products={visibleProducts}
            videos={visibleVideos}
            likedIds={likedIds}
            savedIds={savedIds}
            boostedProductIds={boostedProductIds}
            dataSaverMode={dataSaverMode}
            defaultMuted={defaultMuted}
            notifPrefs={notifPrefs}
            subPage={settingsSubPage}
            onChangeSubPage={setSettingsSubPage}
            onChangeLang={setLang}
            onChangeCurrency={handleChangeCurrency}
            onToggleDataSaver={() => setDataSaverMode((prev) => !prev)}
            onToggleDefaultMuted={() => setDefaultMuted((prev) => !prev)}
            onChangeNotifPrefs={handleChangeNotifPrefs}
            onOpenAuth={() => setAuthModalOpen(true)}
            onLogout={handleLogout}
            onNavigateTab={handleSelectTab}
            onOpenSmessaging={() => handleOpenSmessaging(null)}
            onInspectProduct={setInspectedProduct}
            onAddProductVideo={async (input) => {
              await handleAddProductVideo(input);
            }}
            onOpenStudio={() => setStudioOpen(true)}
            onBoostProducts={handleBoostProducts}
            onOpenLegalRoute={handleOpenLegalRoute}
            onUpdateProfile={handleUpdateProfile}
            onOpenAdminPanel={handleOpenAdminPanel}
          />
        )}
      </main>

      {/* Mobile Non-Fixed Bottom Navigation Bar (< 768px) */}
      <BottomNav lang={lang} activeTab={activeTab} onSelectTab={handleSelectTab} />

      {/* SLive Studio Modal */}
      <SliveStudioModal
        open={studioOpen}
        lang={lang}
        currency={currency}
        user={user}
        products={visibleProducts}
        dataSaverMode={dataSaverMode}
        onClose={() => setStudioOpen(false)}
        onToggleDataSaver={() => setDataSaverMode((prev) => !prev)}
        onPublishPost={handlePublishStudioPost}
        onPublishLive={handlePublishLive}
      />

      {/* Login / Register Modal */}
      <AuthModal
        lang={lang}
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(loggedUser) => {
          setUser(loggedUser);
          setActiveTab('settings');
          setSettingsSubPage('profile');
        }}
      />

      {/* Product Detail Inspection Bottom Sheet / Drawer */}
      <ProductDrawer
        lang={lang}
        currency={currency}
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
        onOpenSmessaging={(product, variant) => handleOpenSmessaging(product, variant)}
      />

      {/* SMessaging Automatic Message Preview Toast */}
      <SmessagingPreviewToast
        lang={lang}
        currency={currency}
        product={smessagingPreview.product}
        variant={smessagingPreview.variant}
        visible={smessagingPreview.visible}
        onClose={() => setSmessagingPreview((prev) => ({ ...prev, visible: false }))}
      />

      {/* Offline Connectivity Indicator */}
      <OfflineIndicator lang={lang} />
    </div>
  );
}
