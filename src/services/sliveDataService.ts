import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import {
  LIVE_STREAMS,
  SHORT_VIDEOS,
  SMESSAGING_URL,
  UMKM_PRODUCTS,
  VINANA_AVATAR,
} from '../data/mockSliveData';
import type {
  CurrencyCode,
  LiveStreamItem,
  NewLiveStreamInput,
  NewProductVideoInput,
  NotificationPrefs,
  ShortVideoItem,
  SliveStudioDraft,
  SliveUser,
  UmkmProduct,
  UserRole,
  VideoComment,
} from '../types/slive';

// Firestore collections dedicated to SLive
export const SLIVE_COLLECTIONS = {
  users: 'slive_users',
  products: 'slive_products',
  videos: 'slive_videos',
  comments: 'slive_comments',
} as const;

const STORAGE_KEYS = {
  user: 'slive_user_v1',
  customProducts: 'slive_custom_products_v1',
  customVideos: 'slive_custom_videos_v1',
  customLiveStreams: 'slive_custom_live_v1',
  studioDraft: 'slive_studio_draft_v1',
  likedIds: 'slive_liked_videos_v1',
  savedIds: 'slive_saved_videos_v1',
  commentsMap: 'slive_comments_v1',
  currency: 'slive_currency_v1',
  notifPrefs: 'slive_notif_prefs_v1',
} as const;

interface FirebaseRuntime {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  authMod: typeof import('firebase/auth');
  firestoreMod: typeof import('firebase/firestore');
}

let cachedFirebase: FirebaseRuntime | null | undefined;

export function isFirebaseConfigured(): boolean {
  return Boolean(
    import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_PROJECT_ID
  );
}

async function getFirebaseRuntime(): Promise<FirebaseRuntime | null> {
  if (cachedFirebase !== undefined) return cachedFirebase;
  if (!isFirebaseConfigured()) {
    cachedFirebase = null;
    return null;
  }

  try {
    const [appMod, authMod, firestoreMod] = await Promise.all([
      import('firebase/app'),
      import('firebase/auth'),
      import('firebase/firestore'),
    ]);
    const config = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
    };
    const app = appMod.getApps().length > 0 ? appMod.getApps()[0] : appMod.initializeApp(config);
    const auth = authMod.getAuth(app);
    const db = firestoreMod.getFirestore(app);
    cachedFirebase = { app, auth, db, authMod, firestoreMod };
    return cachedFirebase;
  } catch {
    cachedFirebase = null;
    return null;
  }
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota/sandbox issues
  }
}

function normalizeHandle(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9._]/g, '');
  return `@${cleaned || 'umkm_kepri'}`;
}

export const sliveDataService = {
  isCloudEnabled(): boolean {
    return isFirebaseConfigured();
  },

  // --- Auth & Profile ---
  getCurrentUser(): SliveUser | null {
    return readJson<SliveUser | null>(STORAGE_KEYS.user, null);
  },

  async loginWithCredentials(input: {
    contact: string;
    password: string;
  }): Promise<SliveUser> {
    const fb = await getFirebaseRuntime();
    if (fb && input.contact.includes('@')) {
      try {
        const cred = await fb.authMod.signInWithEmailAndPassword(
          fb.auth,
          input.contact,
          input.password
        );
        const cloudUser: SliveUser = {
          id: cred.user.uid,
          name: cred.user.displayName || input.contact.split('@')[0],
          username: normalizeHandle(input.contact.split('@')[0]),
          contact: input.contact,
          role: 'seller',
          avatar: cred.user.photoURL || VINANA_AVATAR,
          city: 'Tanjungpinang, Kepri',
          verified: true,
          following: 128,
          followers: 1420,
          totalLikes: 8450,
          provider: 'whatsapp_email',
        };
        await fb.firestoreMod.setDoc(
          fb.firestoreMod.doc(fb.db, SLIVE_COLLECTIONS.users, cloudUser.id),
          cloudUser,
          { merge: true }
        );
        writeJson(STORAGE_KEYS.user, cloudUser);
        return cloudUser;
      } catch {
        // Fallback to local session if cloud sign-in fails or is unprovisioned
      }
    }

    const cleanedContact = input.contact.trim() || 'umkm.kepri@slive.id';
    const baseName = cleanedContact.includes('@')
      ? cleanedContact.split('@')[0]
      : 'Pelaku UMKM Kepri';

    const localUser: SliveUser = {
      id: `local-${Date.now()}`,
      name: baseName.replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      username: normalizeHandle(baseName),
      contact: cleanedContact,
      role: 'seller',
      avatar: VINANA_AVATAR,
      city: 'Tanjungpinang, Kepri',
      verified: true,
      following: 128,
      followers: 1420,
      totalLikes: 8450,
      provider: 'whatsapp_email',
    };
    writeJson(STORAGE_KEYS.user, localUser);
    return localUser;
  },

  async loginWithGoogle(role: UserRole = 'seller'): Promise<SliveUser> {
    const fb = await getFirebaseRuntime();
    if (fb) {
      try {
        const provider = new fb.authMod.GoogleAuthProvider();
        const cred = await fb.authMod.signInWithPopup(fb.auth, provider);
        const cloudUser: SliveUser = {
          id: cred.user.uid,
          name: cred.user.displayName || 'Pengguna SLive',
          username: normalizeHandle(cred.user.displayName || 'slive_user'),
          contact: cred.user.email || 'user@slive.id',
          role,
          avatar: cred.user.photoURL || VINANA_AVATAR,
          city: 'Batam, Kepri',
          verified: role === 'seller',
          following: 96,
          followers: role === 'seller' ? 1840 : 42,
          totalLikes: role === 'seller' ? 9120 : 320,
          provider: 'google',
        };
        await fb.firestoreMod.setDoc(
          fb.firestoreMod.doc(fb.db, SLIVE_COLLECTIONS.users, cloudUser.id),
          cloudUser,
          { merge: true }
        );
        writeJson(STORAGE_KEYS.user, cloudUser);
        return cloudUser;
      } catch {
        // Fallback smoothly when popup blocked or env unconfigured
      }
    }

    const demoGoogleUser: SliveUser = {
      id: 'google-umkm-pilot',
      name: role === 'seller' ? 'Ibu Lisma Martina (VINANA Chips)' : 'Pembeli SLive Kepri',
      username: role === 'seller' ? '@vinanachips.tpi' : '@pembeli_kepri',
      contact: role === 'seller' ? 'vinana.chips@gmail.com' : 'pembeli.kepri@gmail.com',
      role,
      avatar: VINANA_AVATAR,
      city: 'Tanjungpinang, Kepri',
      verified: role === 'seller',
      following: role === 'seller' ? 142 : 38,
      followers: role === 'seller' ? 2680 : 19,
      totalLikes: role === 'seller' ? 12450 : 185,
      provider: 'google',
    };
    writeJson(STORAGE_KEYS.user, demoGoogleUser);
    return demoGoogleUser;
  },

  async registerUser(input: {
    name: string;
    username: string;
    contact: string;
    password: string;
    city: string;
    role: UserRole;
  }): Promise<SliveUser> {
    const fb = await getFirebaseRuntime();
    if (fb && input.contact.includes('@')) {
      try {
        const cred = await fb.authMod.createUserWithEmailAndPassword(
          fb.auth,
          input.contact,
          input.password
        );
        const cloudUser: SliveUser = {
          id: cred.user.uid,
          name: input.name.trim(),
          username: normalizeHandle(input.username || input.name),
          contact: input.contact.trim(),
          role: input.role,
          avatar: VINANA_AVATAR,
          city: input.city,
          verified: input.role === 'seller',
          following: 12,
          followers: input.role === 'seller' ? 105 : 8,
          totalLikes: input.role === 'seller' ? 420 : 25,
          provider: 'whatsapp_email',
        };
        await fb.firestoreMod.setDoc(
          fb.firestoreMod.doc(fb.db, SLIVE_COLLECTIONS.users, cloudUser.id),
          cloudUser
        );
        writeJson(STORAGE_KEYS.user, cloudUser);
        return cloudUser;
      } catch {
        // Fallback to localStorage registration
      }
    }

    const localUser: SliveUser = {
      id: `user-${Date.now()}`,
      name: input.name.trim(),
      username: normalizeHandle(input.username || input.name),
      contact: input.contact.trim(),
      role: input.role,
      avatar: VINANA_AVATAR,
      city: input.city,
      verified: input.role === 'seller',
      following: 12,
      followers: input.role === 'seller' ? 105 : 8,
      totalLikes: input.role === 'seller' ? 420 : 25,
      provider: 'whatsapp_email',
    };
    writeJson(STORAGE_KEYS.user, localUser);
    return localUser;
  },

  async logoutUser(): Promise<void> {
    const fb = await getFirebaseRuntime();
    if (fb) {
      try {
        await fb.authMod.signOut(fb.auth);
      } catch {
        // Ignore signOut failures
      }
    }
    try {
      window.localStorage.removeItem(STORAGE_KEYS.user);
    } catch {
      // Ignore storage error
    }
  },

  async deleteUserAccountAndData(): Promise<void> {
    await this.logoutUser();
    try {
      window.localStorage.removeItem(STORAGE_KEYS.customProducts);
      window.localStorage.removeItem(STORAGE_KEYS.customVideos);
      window.localStorage.removeItem(STORAGE_KEYS.likedIds);
      window.localStorage.removeItem(STORAGE_KEYS.savedIds);
      window.localStorage.removeItem(STORAGE_KEYS.commentsMap);
    } catch {
      // Ignore storage cleanup error
    }
  },

  // --- Products & Videos ---
  getProductsSync(): UmkmProduct[] {
    const custom = readJson<UmkmProduct[]>(STORAGE_KEYS.customProducts, []);
    return [...custom, ...UMKM_PRODUCTS];
  },

  async loadProducts(): Promise<UmkmProduct[]> {
    const localCustom = readJson<UmkmProduct[]>(STORAGE_KEYS.customProducts, []);
    const fb = await getFirebaseRuntime();
    if (fb) {
      try {
        const snap = await fb.firestoreMod.getDocs(
          fb.firestoreMod.collection(fb.db, SLIVE_COLLECTIONS.products)
        );
        const cloudProducts = snap.docs.map((d) => ({ ...(d.data() as UmkmProduct), id: d.id }));
        if (cloudProducts.length > 0) {
          return [...cloudProducts, ...UMKM_PRODUCTS];
        }
      } catch {
        // Fallback to local
      }
    }
    return [...localCustom, ...UMKM_PRODUCTS];
  },

  getVideosSync(): ShortVideoItem[] {
    const custom = readJson<ShortVideoItem[]>(STORAGE_KEYS.customVideos, []);
    return [...custom, ...SHORT_VIDEOS];
  },

  async loadVideos(): Promise<ShortVideoItem[]> {
    const localCustom = readJson<ShortVideoItem[]>(STORAGE_KEYS.customVideos, []);
    const fb = await getFirebaseRuntime();
    if (fb) {
      try {
        const snap = await fb.firestoreMod.getDocs(
          fb.firestoreMod.collection(fb.db, SLIVE_COLLECTIONS.videos)
        );
        const cloudVideos = snap.docs.map((d) => ({ ...(d.data() as ShortVideoItem), id: d.id }));
        if (cloudVideos.length > 0) {
          return [...cloudVideos, ...SHORT_VIDEOS];
        }
      } catch {
        // Fallback to local
      }
    }
    return [...localCustom, ...SHORT_VIDEOS];
  },

  async addProductAndVideo(
    input: NewProductVideoInput,
    user: SliveUser | null
  ): Promise<{ product: UmkmProduct | null; video: ShortVideoItem }> {
    const idSuffix = Date.now().toString(36);
    const storeName = user?.name || 'UMKM Mitra SLive Kepri';
    const location = input.location?.trim() || user?.city || 'Tanjungpinang, Kepri';
    const image = input.imageUrl.trim() || '/products/1.jpg';
    const videoUrl = input.videoUrl?.trim() || '/videos/vid-vinana.mp4';
    const shipping = input.shippingScope?.trim() || 'Kepri · Nasional · Batam–Singapura';

    const existingAll = this.getProductsSync();
    const linkedExisting = input.linkedProductId
      ? existingAll.find((p) => p.id === input.linkedProductId)
      : undefined;

    let createdProduct: UmkmProduct | null = null;
    let targetProductId = linkedExisting?.id ?? `prod-user-${idSuffix}`;

    if (!linkedExisting) {
      createdProduct = {
        id: targetProductId,
        name: input.name.trim(),
        nameEn: input.name.trim(),
        price: Math.max(1000, Math.round(input.priceIdr)),
        storeName,
        ownerName: user?.name,
        storeAvatar: user?.avatar || VINANA_AVATAR,
        storeLocation: location,
        storeLocationEn: location,
        verified: true,
        exportReady: Boolean(input.halalId || input.pirtNumber),
        shippingScope: shipping,
        shippingScopeEn: shipping,
        halalId: input.halalId?.trim() || undefined,
        pirtNumber: input.pirtNumber?.trim() || undefined,
        category: input.category,
        soldCount: 1,
        rating: '5.0',
        stock: Math.max(1, Math.round(input.stock)),
        weight: '250g',
        image,
        description:
          input.caption?.trim() ||
          `Produk unggulan ${input.name.trim()} oleh ${storeName} (${location}). Pesan langsung melalui SMessaging.`,
        descriptionEn:
          input.caption?.trim() ||
          `Featured product ${input.name.trim()} by ${storeName} (${location}). Order directly via SMessaging.`,
        smessagingUrl: SMESSAGING_URL,
        smessagingHandle: input.smessagingHandle?.trim().replace(/^@+/, '') || undefined,
        createdByUserId: user?.id,
      };
    }

    const displayTitle = input.videoTitle?.trim() || input.name.trim() || linkedExisting?.name || 'Tayangan UMKM Kepri';
    const newVideo: ShortVideoItem = {
      id: `vid-user-${idSuffix}`,
      creatorName: user?.name || linkedExisting?.ownerName || storeName,
      creatorHandle: user?.username || '@umkm_kepri',
      storeName: linkedExisting?.storeName || storeName,
      ownerName: user?.name || linkedExisting?.ownerName,
      storeAvatar: user?.avatar || linkedExisting?.storeAvatar || VINANA_AVATAR,
      verified: true,
      location,
      title: displayTitle,
      titleEn: displayTitle,
      caption:
        input.caption?.trim() ||
        `${displayTitle} tersedia di etalase ${linkedExisting?.storeName || storeName}. Ketuk produk di bawah untuk pesan lewat SMessaging!`,
      captionEn:
        input.caption?.trim() ||
        `${displayTitle} is now in ${linkedExisting?.storeName || storeName}'s showcase. Tap the product pill below to order on SMessaging!`,
      durationSec: 5,
      likes: 1,
      commentsCount: 0,
      shares: 0,
      posterImage: image || linkedExisting?.image || '/products/1.jpg',
      videoUrl,
      pinnedProductId: targetProductId,
      initialComments: [],
      createdByUserId: user?.id,
    };

    if (createdProduct) {
      const prevProducts = readJson<UmkmProduct[]>(STORAGE_KEYS.customProducts, []);
      writeJson(STORAGE_KEYS.customProducts, [createdProduct, ...prevProducts]);
    }

    const prevVideos = readJson<ShortVideoItem[]>(STORAGE_KEYS.customVideos, []);
    writeJson(STORAGE_KEYS.customVideos, [newVideo, ...prevVideos]);

    const fb = await getFirebaseRuntime();
    if (fb) {
      try {
        if (createdProduct) {
          await fb.firestoreMod.setDoc(
            fb.firestoreMod.doc(fb.db, SLIVE_COLLECTIONS.products, createdProduct.id),
            createdProduct
          );
        }
        await fb.firestoreMod.setDoc(
          fb.firestoreMod.doc(fb.db, SLIVE_COLLECTIONS.videos, newVideo.id),
          newVideo
        );
      } catch {
        // Already persisted in localStorage
      }
    }

    return { product: createdProduct, video: newVideo };
  },

  // --- Live Streams & Studio Drafts ---
  getLiveStreamsSync(): LiveStreamItem[] {
    const custom = readJson<LiveStreamItem[]>(STORAGE_KEYS.customLiveStreams, []);
    return [...custom, ...LIVE_STREAMS];
  },

  async addLiveStream(
    input: NewLiveStreamInput,
    products: UmkmProduct[],
    user: SliveUser | null
  ): Promise<LiveStreamItem> {
    const idSuffix = Date.now().toString(36);
    const pinned = products.find((p) => p.id === input.pinnedProductId) ?? products[0];
    const storeName = user?.name || pinned?.storeName || 'UMKM Mitra SLive Kepri';
    const hostName = user?.name || pinned?.ownerName || 'Host UMKM Kepri';
    const newStream: LiveStreamItem = {
      id: `live-user-${idSuffix}`,
      title: input.title.trim(),
      titleEn: input.title.trim(),
      hostName,
      storeName,
      storeAvatar: user?.avatar || pinned?.storeAvatar || VINANA_AVATAR,
      verified: true,
      location: input.location.trim() || user?.city || 'Tanjungpinang, Kepri',
      viewers: 128,
      category: input.category,
      posterImage: pinned?.image || '/products/1.jpg',
      videoUrl: '/videos/vid-vinana.mp4',
      pinnedProductId: pinned.id,
      basketProductIds: [
        pinned.id,
        ...products.filter((p) => p.id !== pinned.id).slice(0, 2).map((p) => p.id),
      ],
      initialChat: [
        {
          id: `lc-studio-${idSuffix}`,
          user: storeName,
          message: `Siaran langsung dimulai dari ${input.location}! Ketuk Etalase di bawah untuk memesan ${pinned.name} via SMessaging.`,
          messageEn: `Live broadcast started from ${input.location}! Tap Showcase below to order ${pinned.nameEn} via SMessaging.`,
          isHost: true,
        },
      ],
    };

    const prev = readJson<LiveStreamItem[]>(STORAGE_KEYS.customLiveStreams, []);
    writeJson(STORAGE_KEYS.customLiveStreams, [newStream, ...prev]);
    return newStream;
  },

  getStudioDraft(): SliveStudioDraft | null {
    return readJson<SliveStudioDraft | null>(STORAGE_KEYS.studioDraft, null);
  },

  saveStudioDraft(draft: SliveStudioDraft): void {
    writeJson(STORAGE_KEYS.studioDraft, draft);
  },

  clearStudioDraft(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.studioDraft);
    } catch {
      // Ignore storage error
    }
  },

  // --- Video Interactions (Likes, Bookmarks, Comments) ---
  getLikedMap(): Record<string, boolean> {
    return readJson<Record<string, boolean>>(STORAGE_KEYS.likedIds, {});
  },

  setLikedMap(map: Record<string, boolean>): void {
    writeJson(STORAGE_KEYS.likedIds, map);
  },

  getSavedMap(): Record<string, boolean> {
    return readJson<Record<string, boolean>>(STORAGE_KEYS.savedIds, {});
  },

  setSavedMap(map: Record<string, boolean>): void {
    writeJson(STORAGE_KEYS.savedIds, map);
  },

  getCommentsMap(videos: ShortVideoItem[]): Record<string, VideoComment[]> {
    const saved = readJson<Record<string, VideoComment[]>>(STORAGE_KEYS.commentsMap, {});
    const merged: Record<string, VideoComment[]> = {};
    for (const v of videos) {
      merged[v.id] = saved[v.id] ?? v.initialComments;
    }
    return merged;
  },

  async saveVideoComment(videoId: string, comment: VideoComment, nextList: VideoComment[]): Promise<void> {
    const current = readJson<Record<string, VideoComment[]>>(STORAGE_KEYS.commentsMap, {});
    current[videoId] = nextList;
    writeJson(STORAGE_KEYS.commentsMap, current);

    const fb = await getFirebaseRuntime();
    if (fb) {
      try {
        await fb.firestoreMod.addDoc(
          fb.firestoreMod.collection(fb.db, SLIVE_COLLECTIONS.comments),
          {
            videoId,
            ...comment,
          }
        );
      } catch {
        // Persisted locally
      }
    }
  },

  // --- Preferences ---
  getCurrency(): CurrencyCode {
    const saved = readJson<string>(STORAGE_KEYS.currency, 'IDR');
    if (saved === 'IDR' || saved === 'SGD' || saved === 'MYR' || saved === 'USD') {
      return saved;
    }
    return 'IDR';
  },

  setCurrency(currency: CurrencyCode): void {
    writeJson(STORAGE_KEYS.currency, currency);
  },

  getNotificationPrefs(): NotificationPrefs {
    return readJson<NotificationPrefs>(STORAGE_KEYS.notifPrefs, {
      liveAlerts: true,
      autoPlayVideos: true,
    });
  },

  setNotificationPrefs(prefs: NotificationPrefs): void {
    writeJson(STORAGE_KEYS.notifPrefs, prefs);
  },
};
