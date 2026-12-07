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
import { ADMIN_EMAIL, isAdminEmail } from '../config/operatorConfig';
import type {
  AccountApprovalStatus,
  ContentModerationState,
  CurrencyCode,
  LiveStreamItem,
  NewLiveStreamInput,
  NewProductVideoInput,
  NotificationPrefs,
  ProfileUpdateInput,
  ShortVideoItem,
  SliveStudioDraft,
  SliveUser,
  UmkmProduct,
  UserRole,
  VideoComment,
} from '../types/slive';
import {
  clearAllVideoBlobs,
  getVideoBlobUrl,
  saveVideoBlob,
} from './videoBlobStorage';

// Firestore collections dedicated to SLive
export const SLIVE_COLLECTIONS = {
  users: 'slive_users',
  products: 'slive_products',
  videos: 'slive_videos',
  comments: 'slive_comments',
} as const;

const STORAGE_KEYS = {
  user: 'slive_user_v1',
  registeredUsers: 'slive_registered_users_v1',
  customProducts: 'slive_custom_products_v1',
  customVideos: 'slive_custom_videos_v1',
  customLiveStreams: 'slive_custom_live_v1',
  studioDraft: 'slive_studio_draft_v1',
  likedIds: 'slive_liked_videos_v1',
  savedIds: 'slive_saved_videos_v1',
  commentsMap: 'slive_comments_v1',
  currency: 'slive_currency_v1',
  notifPrefs: 'slive_notif_prefs_v1',
  accountOverrides: 'slive_account_overrides_v1',
  moderationState: 'slive_moderation_state_v1',
  adminCredentialHash: 'slive_admin_cred_v1',
} as const;

type StoredAdminCredential = {
  salt: string;
  hash: string;
};

type AccountOverride = {
  approvalStatus: AccountApprovalStatus;
  verified: boolean;
  moderationNote?: string;
};

const SEED_OPERATOR_ACCOUNTS: SliveUser[] = [
  {
    id: 'seed-pending-1',
    name: 'Kerupuk Atom Natuna Mak Cik',
    username: '@kerupukatom.natuna',
    contact: '0812-7701-4410',
    role: 'seller',
    avatar: VINANA_AVATAR,
    city: 'Ranai, Natuna',
    verified: false,
    following: 18,
    followers: 142,
    totalLikes: 380,
    smessagingHandle: 'kerupukatom.natuna',
    approvalStatus: 'pending',
    halalId: 'ID2111001928401',
    pirtNumber: 'P-IRT 2062103010112-28',
    createdAt: '2026-06-14T08:15:00Z',
    provider: 'whatsapp_email',
  },
  {
    id: 'seed-pending-2',
    name: 'Batik Gonggong Pesisir',
    username: '@batikgonggong.tpi',
    contact: 'batik.gonggong@kepri.id',
    role: 'seller',
    avatar: VINANA_AVATAR,
    city: 'Tanjungpinang, Kepri',
    verified: false,
    following: 24,
    followers: 96,
    totalLikes: 215,
    smessagingHandle: 'batikgonggong.tpi',
    approvalStatus: 'pending',
    createdAt: '2026-06-14T09:40:00Z',
    provider: 'whatsapp_email',
  },
  {
    id: 'seed-pending-3',
    name: 'Rizky Pratama',
    username: '@rizky.batam',
    contact: 'rizky.pratama@gmail.com',
    role: 'buyer',
    avatar: VINANA_AVATAR,
    city: 'Batam Centre, Batam',
    verified: false,
    following: 15,
    followers: 12,
    totalLikes: 64,
    smessagingHandle: 'rizky.batam',
    approvalStatus: 'pending',
    createdAt: '2026-06-14T10:05:00Z',
    provider: 'google',
  },
  {
    id: 'seed-approved-vinana',
    name: 'Ibu Lisma Martina (VINANA Chips)',
    username: '@vinanachips.tpi',
    contact: 'vinana.chips@slive.id',
    role: 'seller',
    avatar: VINANA_AVATAR,
    city: 'Tanjungpinang, Kepri',
    verified: true,
    following: 142,
    followers: 2680,
    totalLikes: 12450,
    smessagingHandle: 'vinanachips.tpi',
    approvalStatus: 'approved',
    halalId: 'ID2111000045210',
    pirtNumber: 'P-IRT 2152172010290-27',
    createdAt: '2026-05-02T07:00:00Z',
    provider: 'whatsapp_email',
  },
  {
    id: 'seed-approved-kopi',
    name: 'Kedai Kopi Hawari Tarempa',
    username: '@kopihawari.anambas',
    contact: 'hawari.anambas@slive.id',
    role: 'seller',
    avatar: VINANA_AVATAR,
    city: 'Tarempa, Anambas',
    verified: true,
    following: 64,
    followers: 1120,
    totalLikes: 5340,
    smessagingHandle: 'kopihawari.anambas',
    approvalStatus: 'approved',
    halalId: 'ID2111000833219',
    pirtNumber: 'P-IRT 2102105010045-28',
    createdAt: '2026-05-10T11:20:00Z',
    provider: 'whatsapp_email',
  },
  {
    id: 'seed-approved-tudung',
    name: 'Sanggar Anyaman Bintan',
    username: '@anyaman.bintan',
    contact: 'sanggar.bintan@slive.id',
    role: 'seller',
    avatar: VINANA_AVATAR,
    city: 'Bintan Utara, Kepri',
    verified: true,
    following: 48,
    followers: 890,
    totalLikes: 4120,
    smessagingHandle: 'anyaman.bintan',
    approvalStatus: 'approved',
    createdAt: '2026-05-18T14:30:00Z',
    provider: 'whatsapp_email',
  },
  {
    id: 'seed-suspended-1',
    name: 'Distributor Snack Impor X',
    username: '@snackimpor.x',
    contact: '0852-9000-1122',
    role: 'seller',
    avatar: VINANA_AVATAR,
    city: 'Nagoya, Batam',
    verified: false,
    following: 5,
    followers: 34,
    totalLikes: 40,
    smessagingHandle: 'snackimpor.x',
    approvalStatus: 'suspended',
    moderationNote: 'Menunggu verifikasi izin edar P-IRT dan kesesuaian produk UMKM Kepri.',
    createdAt: '2026-06-01T16:10:00Z',
    provider: 'whatsapp_email',
  },
];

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

function withTimeout<T>(promise: Promise<T>, ms = 2500): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error('Firebase operation timed out'));
    }, ms);
    promise.then(
      (val) => {
        window.clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        window.clearTimeout(timer);
        reject(err);
      }
    );
  });
}

async function getFirebaseRuntime(): Promise<FirebaseRuntime | null> {
  if (cachedFirebase !== undefined) return cachedFirebase;
  if (!isFirebaseConfigured()) {
    cachedFirebase = null;
    return null;
  }

  try {
    const [appMod, authMod, firestoreMod] = await withTimeout(
      Promise.all([
        import('firebase/app'),
        import('firebase/auth'),
        import('firebase/firestore'),
      ]),
      2500
    );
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
    // Gracefully ignore QuotaExceededError or sandbox storage restrictions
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

function normalizeSmessagingHandle(raw?: string, fallbackName?: string): string | undefined {
  const source = raw?.trim() || fallbackName?.trim() || '';
  if (!source) return undefined;
  const cleaned = source
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/\s+/g, '.')
    .replace(/[^a-z0-9._-]/g, '');
  return cleaned || undefined;
}

function saveLocalRegisteredUser(user: SliveUser): void {
  const existing = readJson<SliveUser[]>(STORAGE_KEYS.registeredUsers, []);
  const filtered = existing.filter(
    (u) =>
      u.id !== user.id &&
      u.contact.trim().toLowerCase() !== user.contact.trim().toLowerCase()
  );
  writeJson(STORAGE_KEYS.registeredUsers, [user, ...filtered].slice(0, 20));
}

function findLocalRegisteredUser(contact: string): SliveUser | null {
  const target = contact.trim().toLowerCase();
  if (!target) return null;
  const list = readJson<SliveUser[]>(STORAGE_KEYS.registeredUsers, []);
  return (
    list.find(
      (u) =>
        u.contact.trim().toLowerCase() === target ||
        u.username.replace(/^@+/, '').toLowerCase() === target.replace(/^@+/, '')
    ) ?? null
  );
}

function sanitizeImageForLocalStorage(imageUrl: string): string {
  // Never store giant base64 strings (>120KB) or transient blob URLs in localStorage
  if (!imageUrl) return '/products/1.jpg';
  if (imageUrl.startsWith('blob:')) return '/products/1.jpg';
  if (imageUrl.startsWith('data:')) {
    if (!/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(imageUrl)) {
      return '/products/1.jpg';
    }
    if (imageUrl.length > 120_000) return '/products/1.jpg';
    return imageUrl;
  }
  if (imageUrl.startsWith('/') || /^https?:\/\//i.test(imageUrl)) {
    return imageUrl;
  }
  return '/products/1.jpg';
}

function sanitizeAvatarForProfile(avatarUrl: string, fallback: string): string {
  const trimmed = avatarUrl.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('data:')) {
    if (
      /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed) &&
      trimmed.length <= 120_000
    ) {
      return trimmed;
    }
    return fallback;
  }
  if (trimmed.startsWith('/') || /^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function computeSaltedHash(password: string, salt: string): Promise<string> {
  const payload = `${salt}:${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(payload);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return bytesToHex(new Uint8Array(digest));
  }
  // Fallback deterministic mixing if WebCrypto unavailable in plain HTTP dev
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < payload.length; i += 1) {
    const ch = payload.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193);
    h2 = Math.imul(h2 ^ (ch + i), 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

function generateSaltHex(): string {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const buf = new Uint8Array(16);
    window.crypto.getRandomValues(buf);
    return bytesToHex(buf);
  }
  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export const sliveDataService = {
  isCloudEnabled(): boolean {
    return isFirebaseConfigured();
  },

  isAdminPasswordConfigured(): boolean {
    const envPass = (import.meta.env.VITE_ADMIN_PASSWORD as string | undefined)?.trim();
    if (envPass) return true;
    const savedCred = readJson<StoredAdminCredential | null>(
      STORAGE_KEYS.adminCredentialHash,
      null
    );
    return Boolean(savedCred?.hash && savedCred?.salt);
  },

  // --- Auth & Profile ---
  getCurrentUser(): SliveUser | null {
    const raw = readJson<SliveUser | null>(STORAGE_KEYS.user, null);
    if (!raw) return null;
    if (isAdminEmail(raw.contact)) {
      return {
        ...raw,
        role: 'admin',
        verified: true,
        approvalStatus: 'approved',
      };
    }
    const overrides = readJson<Record<string, AccountOverride>>(STORAGE_KEYS.accountOverrides, {});
    const ov = overrides[raw.id];
    if (!ov) return raw;
    return {
      ...raw,
      approvalStatus: ov.approvalStatus,
      verified: ov.verified,
      moderationNote: ov.moderationNote,
    };
  },

  async loginAdmin(input: { email: string; password: string }): Promise<SliveUser> {
    const cleanedEmail = input.email.trim().toLowerCase();
    if (!isAdminEmail(cleanedEmail)) {
      throw new Error(`Akses Panel Admin hanya diperuntukkan bagi ${ADMIN_EMAIL}.`);
    }

    const cleanedPassword = input.password.trim();
    if (cleanedPassword.length < 6) {
      throw new Error('Kata sandi admin minimal 6 karakter.');
    }

    const fb = await getFirebaseRuntime();
    let firebaseVerified = false;
    if (fb) {
      try {
        await withTimeout(
          fb.authMod.signInWithEmailAndPassword(fb.auth, ADMIN_EMAIL, cleanedPassword),
          2500
        );
        firebaseVerified = true;
      } catch (err) {
        const code = (err as { code?: string } | null)?.code ?? '';
        if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
          throw new Error('Kata sandi admin tidak sesuai.');
        }
        // Fallback smoothly if Firebase auth isn't configured or timed out
      }
    }

    if (!firebaseVerified) {
      const envPass = (import.meta.env.VITE_ADMIN_PASSWORD as string | undefined)?.trim();
      if (envPass) {
        if (!constantTimeEqual(cleanedPassword, envPass)) {
          throw new Error('Kata sandi admin tidak sesuai.');
        }
      } else {
        const existingCred = readJson<StoredAdminCredential | null>(
          STORAGE_KEYS.adminCredentialHash,
          null
        );
        if (existingCred?.salt && existingCred?.hash) {
          const candidateHash = await computeSaltedHash(cleanedPassword, existingCred.salt);
          if (!constantTimeEqual(candidateHash, existingCred.hash)) {
            throw new Error('Kata sandi admin tidak sesuai.');
          }
        } else {
          // First-run activation: claim & store salted hash locally
          const salt = generateSaltHex();
          const hash = await computeSaltedHash(cleanedPassword, salt);
          writeJson(STORAGE_KEYS.adminCredentialHash, { salt, hash });
        }
      }
    }

    const prevAdmin = findLocalRegisteredUser(ADMIN_EMAIL);
    const adminUser: SliveUser = {
      id: prevAdmin?.id || 'admin-smessaging',
      name: prevAdmin?.name || 'Admin Operator SLive',
      username: prevAdmin?.username || '@admin.slive',
      contact: ADMIN_EMAIL,
      role: 'admin',
      avatar: prevAdmin?.avatar || VINANA_AVATAR,
      bio:
        prevAdmin?.bio ||
        'Administrator Resmi Ekosistem SLive · PT Media Samudera Kepri',
      city: prevAdmin?.city || 'Tanjungpinang, Kepri',
      verified: true,
      following: prevAdmin?.following ?? 0,
      followers: prevAdmin?.followers ?? 0,
      totalLikes: prevAdmin?.totalLikes ?? 0,
      smessagingHandle: prevAdmin?.smessagingHandle || 'admin.slive',
      approvalStatus: 'approved',
      provider: 'whatsapp_email',
    };

    saveLocalRegisteredUser(adminUser);
    writeJson(STORAGE_KEYS.user, adminUser);
    return adminUser;
  },

  async loginWithCredentials(input: {
    contact: string;
    password: string;
  }): Promise<SliveUser> {
    const cleanedContact = input.contact.trim() || 'umkm.kepri@slive.id';
    if (isAdminEmail(cleanedContact)) {
      return this.loginAdmin({ email: cleanedContact, password: input.password });
    }
    const previouslyRegistered = findLocalRegisteredUser(cleanedContact);

    const fb = await getFirebaseRuntime();
    if (fb && cleanedContact.includes('@')) {
      try {
        const cred = await withTimeout(
          fb.authMod.signInWithEmailAndPassword(fb.auth, cleanedContact, input.password || 'slive123'),
          2500
        );
        const handleBase =
          previouslyRegistered?.smessagingHandle ||
          normalizeSmessagingHandle(cred.user.displayName || cleanedContact.split('@')[0]);
        const cloudUser: SliveUser = {
          id: cred.user.uid,
          name:
            previouslyRegistered?.name ||
            cred.user.displayName ||
            cleanedContact.split('@')[0],
          username:
            previouslyRegistered?.username || normalizeHandle(cleanedContact.split('@')[0]),
          contact: cleanedContact,
          role: previouslyRegistered?.role || 'seller',
          avatar: cred.user.photoURL || VINANA_AVATAR,
          city: previouslyRegistered?.city || 'Tanjungpinang, Kepri',
          verified: true,
          following: previouslyRegistered?.following ?? 128,
          followers: previouslyRegistered?.followers ?? 1420,
          totalLikes: previouslyRegistered?.totalLikes ?? 8450,
          smessagingHandle: handleBase,
          provider: 'whatsapp_email',
        };
        try {
          await withTimeout(
            fb.firestoreMod.setDoc(
              fb.firestoreMod.doc(fb.db, SLIVE_COLLECTIONS.users, cloudUser.id),
              cloudUser,
              { merge: true }
            ),
            2000
          );
        } catch {
          // Ignore Firestore sync failure when offline/unconfigured
        }
        writeJson(STORAGE_KEYS.user, cloudUser);
        return cloudUser;
      } catch {
        // Fallback smoothly to local session so login never blocks
      }
    }

    if (previouslyRegistered) {
      writeJson(STORAGE_KEYS.user, previouslyRegistered);
      return previouslyRegistered;
    }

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
      smessagingHandle: normalizeSmessagingHandle(baseName),
      provider: 'whatsapp_email',
    };
    saveLocalRegisteredUser(localUser);
    writeJson(STORAGE_KEYS.user, localUser);
    return localUser;
  },

  async loginWithGoogle(role: UserRole = 'seller'): Promise<SliveUser> {
    const safeRole: UserRole = role === 'admin' ? 'seller' : role;
    const fb = await getFirebaseRuntime();
    if (fb) {
      try {
        const provider = new fb.authMod.GoogleAuthProvider();
        const cred = await withTimeout(fb.authMod.signInWithPopup(fb.auth, provider), 2500);
        const emailLower = (cred.user.email || '').trim().toLowerCase();
        const resolvedRole: UserRole = isAdminEmail(emailLower) ? 'admin' : safeRole;
        const cloudUser: SliveUser = {
          id: cred.user.uid,
          name: cred.user.displayName || 'Pengguna SLive',
          username: normalizeHandle(cred.user.displayName || 'slive_user'),
          contact: cred.user.email || 'user@slive.id',
          role: resolvedRole,
          avatar: cred.user.photoURL || VINANA_AVATAR,
          city: 'Batam, Kepri',
          verified: resolvedRole === 'admin' || resolvedRole === 'seller',
          following: 96,
          followers: resolvedRole === 'seller' ? 1840 : 42,
          totalLikes: resolvedRole === 'seller' ? 9120 : 320,
          smessagingHandle: normalizeSmessagingHandle(
            cred.user.displayName || cred.user.email?.split('@')[0]
          ),
          approvalStatus: resolvedRole === 'admin' ? 'approved' : undefined,
          provider: 'google',
        };
        try {
          await withTimeout(
            fb.firestoreMod.setDoc(
              fb.firestoreMod.doc(fb.db, SLIVE_COLLECTIONS.users, cloudUser.id),
              cloudUser,
              { merge: true }
            ),
            2000
          );
        } catch {
          // Ignore Firestore failure
        }
        saveLocalRegisteredUser(cloudUser);
        writeJson(STORAGE_KEYS.user, cloudUser);
        return cloudUser;
      } catch {
        // Fallback smoothly when popup blocked, timed out, or env unconfigured
      }
    }

    const demoGoogleUser: SliveUser = {
      id: `google-${safeRole}-pilot`,
      name: safeRole === 'seller' ? 'Ibu Lisma Martina (VINANA Chips)' : 'Pembeli SLive Kepri',
      username: safeRole === 'seller' ? '@vinanachips.tpi' : '@pembeli_kepri',
      contact: safeRole === 'seller' ? 'vinana.chips@gmail.com' : 'pembeli.kepri@gmail.com',
      role: safeRole,
      avatar: VINANA_AVATAR,
      city: 'Tanjungpinang, Kepri',
      verified: safeRole === 'seller',
      following: safeRole === 'seller' ? 142 : 38,
      followers: safeRole === 'seller' ? 2680 : 19,
      totalLikes: safeRole === 'seller' ? 12450 : 185,
      smessagingHandle: safeRole === 'seller' ? 'vinanachips.tpi' : 'pembeli.kepri',
      provider: 'google',
    };
    saveLocalRegisteredUser(demoGoogleUser);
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
    smessagingHandle?: string;
  }): Promise<SliveUser> {
    const cleanedContact = input.contact.trim() || 'user.kepri@slive.id';
    if (isAdminEmail(cleanedContact)) {
      throw new Error('Email administrator tidak dapat didaftarkan melalui formulir publik.');
    }
    const safeRole: UserRole = input.role === 'admin' ? 'buyer' : input.role;
    const displayName = input.name.trim() || 'Pengguna Baru SLive';
    const cleanedHandle = normalizeSmessagingHandle(
      input.smessagingHandle,
      input.username || displayName
    );
    const baseUserPayload: Omit<SliveUser, 'id'> = {
      name: displayName,
      username: normalizeHandle(input.username || input.smessagingHandle || displayName),
      contact: cleanedContact,
      role: safeRole,
      avatar: VINANA_AVATAR,
      city: input.city || 'Tanjungpinang, Kepri',
      verified: false,
      following: 12,
      followers: input.role === 'seller' ? 105 : 8,
      totalLikes: input.role === 'seller' ? 420 : 25,
      smessagingHandle: cleanedHandle,
      approvalStatus: 'pending',
      createdAt: new Date().toISOString(),
      provider: 'whatsapp_email',
    };

    const fb = await getFirebaseRuntime();
    if (fb && cleanedContact.includes('@')) {
      try {
        const safePass =
          input.password && input.password.length >= 6
            ? input.password
            : `${input.password || 'slive'}123456`.slice(0, 12);
        const cred = await withTimeout(
          fb.authMod.createUserWithEmailAndPassword(fb.auth, cleanedContact, safePass),
          2500
        );
        const cloudUser: SliveUser = {
          id: cred.user.uid,
          ...baseUserPayload,
        };
        try {
          await withTimeout(
            fb.firestoreMod.setDoc(
              fb.firestoreMod.doc(fb.db, SLIVE_COLLECTIONS.users, cloudUser.id),
              cloudUser
            ),
            2000
          );
        } catch {
          // Ignore Firestore rules/network failure
        }
        saveLocalRegisteredUser(cloudUser);
        writeJson(STORAGE_KEYS.user, cloudUser);
        return cloudUser;
      } catch {
        // Never block registration on Firebase config/auth/network errors -> auto fallback to localStorage
      }
    }

    const localUser: SliveUser = {
      id: `user-${Date.now()}`,
      ...baseUserPayload,
    };
    saveLocalRegisteredUser(localUser);
    writeJson(STORAGE_KEYS.user, localUser);
    return localUser;
  },

  async updateCurrentUserProfile(
    currentUser: SliveUser,
    patch: ProfileUpdateInput
  ): Promise<SliveUser> {
    const nextName = patch.name.trim() || currentUser.name;
    const nextUsername = normalizeHandle(patch.username || nextName);
    const nextCity = patch.city.trim() || currentUser.city;
    const nextAvatar = sanitizeAvatarForProfile(patch.avatar, currentUser.avatar || VINANA_AVATAR);
    const nextBio = patch.bio?.trim() || undefined;
    const nextHalalId = patch.halalId?.trim() || undefined;
    const nextPirt = patch.pirtNumber?.trim() || undefined;
    const nextSmessaging = normalizeSmessagingHandle(
      patch.smessagingHandle,
      nextUsername.replace(/^@+/, '')
    );

    const updatedUser: SliveUser = {
      ...currentUser,
      name: nextName,
      username: nextUsername,
      bio: nextBio,
      city: nextCity,
      avatar: nextAvatar,
      halalId: nextHalalId,
      pirtNumber: nextPirt,
      smessagingHandle: nextSmessaging,
    };

    saveLocalRegisteredUser(updatedUser);
    writeJson(STORAGE_KEYS.user, updatedUser);

    // Sync creator/store avatar, name, handle & location onto custom items in localStorage
    const customProducts = readJson<UmkmProduct[]>(STORAGE_KEYS.customProducts, []);
    const nextCustomProducts = customProducts.map((p) =>
      p.createdByUserId === currentUser.id
        ? {
            ...p,
            storeName: nextName,
            ownerName: nextName,
            storeAvatar: nextAvatar,
            storeLocation: nextCity,
            storeLocationEn: nextCity,
            smessagingHandle: nextSmessaging ?? p.smessagingHandle,
            halalId: nextHalalId ?? p.halalId,
            pirtNumber: nextPirt ?? p.pirtNumber,
          }
        : p
    );
    writeJson(STORAGE_KEYS.customProducts, nextCustomProducts);

    const customVideos = readJson<ShortVideoItem[]>(STORAGE_KEYS.customVideos, []);
    const nextCustomVideos = customVideos.map((v) =>
      v.createdByUserId === currentUser.id
        ? {
            ...v,
            creatorName: nextName,
            creatorHandle: nextUsername,
            storeName: nextName,
            ownerName: nextName,
            storeAvatar: nextAvatar,
            location: nextCity,
          }
        : v
    );
    writeJson(STORAGE_KEYS.customVideos, nextCustomVideos);

    const customLives = readJson<LiveStreamItem[]>(STORAGE_KEYS.customLiveStreams, []);
    const nextCustomLives = customLives.map((l) =>
      l.storeName === currentUser.name || l.hostName === currentUser.name
        ? {
            ...l,
            hostName: nextName,
            storeName: nextName,
            storeAvatar: nextAvatar,
            location: nextCity,
          }
        : l
    );
    writeJson(STORAGE_KEYS.customLiveStreams, nextCustomLives);

    const fb = await getFirebaseRuntime();
    if (fb) {
      try {
        await withTimeout(
          fb.firestoreMod.setDoc(
            fb.firestoreMod.doc(fb.db, SLIVE_COLLECTIONS.users, updatedUser.id),
            updatedUser,
            { merge: true }
          ),
          2000
        );
      } catch {
        // Already persisted locally
      }
    }

    return updatedUser;
  },

  async logoutUser(): Promise<void> {
    const fb = await getFirebaseRuntime();
    if (fb) {
      try {
        await withTimeout(fb.authMod.signOut(fb.auth), 1500);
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
    await clearAllVideoBlobs();
    try {
      window.localStorage.removeItem(STORAGE_KEYS.registeredUsers);
      window.localStorage.removeItem(STORAGE_KEYS.customProducts);
      window.localStorage.removeItem(STORAGE_KEYS.customVideos);
      window.localStorage.removeItem(STORAGE_KEYS.customLiveStreams);
      window.localStorage.removeItem(STORAGE_KEYS.studioDraft);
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
        const snap = await withTimeout(
          fb.firestoreMod.getDocs(fb.firestoreMod.collection(fb.db, SLIVE_COLLECTIONS.products)),
          2500
        );
        const cloudProducts = snap.docs.map((d) => ({ ...(d.data() as UmkmProduct), id: d.id }));
        if (cloudProducts.length > 0) {
          return [...localCustom, ...cloudProducts, ...UMKM_PRODUCTS].filter(
            (item, idx, arr) => arr.findIndex((p) => p.id === item.id) === idx
          );
        }
      } catch {
        // Fallback to local
      }
    }
    return [...localCustom, ...UMKM_PRODUCTS];
  },

  getVideosSync(): ShortVideoItem[] {
    const custom = readJson<ShortVideoItem[]>(STORAGE_KEYS.customVideos, []);
    const hydratedSync = custom.map((v) => ({
      ...v,
      videoUrl: v.videoUrl || '/videos/vid-vinana.mp4',
    }));
    return [...hydratedSync, ...SHORT_VIDEOS];
  },

  async loadVideos(): Promise<ShortVideoItem[]> {
    const localCustom = readJson<ShortVideoItem[]>(STORAGE_KEYS.customVideos, []);
    const hydratedLocal = await Promise.all(
      localCustom.map(async (v) => {
        if (v.idbVideoKey) {
          const blobUrl = await getVideoBlobUrl(v.idbVideoKey);
          if (blobUrl) {
            return { ...v, videoUrl: blobUrl };
          }
        }
        return {
          ...v,
          videoUrl: v.videoUrl || '/videos/vid-vinana.mp4',
        };
      })
    );

    const fb = await getFirebaseRuntime();
    if (fb) {
      try {
        const snap = await withTimeout(
          fb.firestoreMod.getDocs(fb.firestoreMod.collection(fb.db, SLIVE_COLLECTIONS.videos)),
          2500
        );
        const cloudVideos = snap.docs.map((d) => ({ ...(d.data() as ShortVideoItem), id: d.id }));
        if (cloudVideos.length > 0) {
          return [...hydratedLocal, ...cloudVideos, ...SHORT_VIDEOS].filter(
            (item, idx, arr) => arr.findIndex((v) => v.id === item.id) === idx
          );
        }
      } catch {
        // Fallback to local
      }
    }
    return [...hydratedLocal, ...SHORT_VIDEOS];
  },

  async addProductAndVideo(
    input: NewProductVideoInput,
    user: SliveUser | null
  ): Promise<{ product: UmkmProduct | null; video: ShortVideoItem }> {
    const idSuffix = Date.now().toString(36);
    const videoId = `vid-user-${idSuffix}`;
    const storeName = user?.name || 'UMKM Mitra SLive Kepri';
    const location = input.location?.trim() || user?.city || 'Tanjungpinang, Kepri';
    const rawImage = input.imageUrl.trim() || '/products/1.jpg';
    const storageSafeImage = sanitizeImageForLocalStorage(rawImage);
    const shipping = input.shippingScope?.trim() || 'Kepri · Nasional · Batam–Singapura';

    // Persist large real uploaded video File/Blob in IndexedDB (never in localStorage!)
    let idbSaved = false;
    let liveVideoUrl = input.videoUrl?.trim() || '/videos/vid-vinana.mp4';
    if (input.videoBlob) {
      idbSaved = await saveVideoBlob(videoId, input.videoBlob);
      if (!liveVideoUrl.startsWith('blob:')) {
        liveVideoUrl = URL.createObjectURL(input.videoBlob);
      }
    }

    const existingAll = this.getProductsSync();
    const linkedExisting = input.linkedProductId
      ? existingAll.find((p) => p.id === input.linkedProductId)
      : undefined;

    let createdProduct: UmkmProduct | null = null;
    const targetProductId = linkedExisting?.id ?? `prod-user-${idSuffix}`;

    if (!linkedExisting) {
      const resolvedHandle =
        input.smessagingHandle?.trim().replace(/^@+/, '') ||
        user?.smessagingHandle ||
        undefined;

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
        image: rawImage,
        description:
          input.caption?.trim() ||
          `Produk unggulan ${input.name.trim()} oleh ${storeName} (${location}). Pesan langsung melalui SMessaging.`,
        descriptionEn:
          input.caption?.trim() ||
          `Featured product ${input.name.trim()} by ${storeName} (${location}). Order directly via SMessaging.`,
        smessagingUrl: SMESSAGING_URL,
        smessagingHandle: resolvedHandle,
        createdByUserId: user?.id,
      };
    }

    const displayTitle =
      input.videoTitle?.trim() ||
      input.name.trim() ||
      linkedExisting?.name ||
      'Tayangan UMKM Kepri';

    const newVideo: ShortVideoItem = {
      id: videoId,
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
      posterImage: rawImage || linkedExisting?.image || '/products/1.jpg',
      videoUrl: liveVideoUrl,
      idbVideoKey: idbSaved ? videoId : undefined,
      pinnedProductId: targetProductId,
      initialComments: [],
      createdByUserId: user?.id,
    };

    if (createdProduct) {
      const prevProducts = readJson<UmkmProduct[]>(STORAGE_KEYS.customProducts, []);
      const productForStorage: UmkmProduct = {
        ...createdProduct,
        image: storageSafeImage,
      };
      writeJson(STORAGE_KEYS.customProducts, [productForStorage, ...prevProducts]);
    }

    // Store lightweight video metadata in localStorage (no huge blobs or transient blob URLs)
    const prevVideos = readJson<ShortVideoItem[]>(STORAGE_KEYS.customVideos, []);
    const videoForStorage: ShortVideoItem = {
      ...newVideo,
      posterImage: storageSafeImage,
      videoUrl: idbSaved || liveVideoUrl.startsWith('blob:') ? '' : liveVideoUrl,
    };
    writeJson(STORAGE_KEYS.customVideos, [videoForStorage, ...prevVideos]);

    const fb = await getFirebaseRuntime();
    if (fb) {
      try {
        if (createdProduct) {
          await withTimeout(
            fb.firestoreMod.setDoc(
              fb.firestoreMod.doc(fb.db, SLIVE_COLLECTIONS.products, createdProduct.id),
              { ...createdProduct, image: storageSafeImage }
            ),
            2000
          );
        }
        await withTimeout(
          fb.firestoreMod.setDoc(
            fb.firestoreMod.doc(fb.db, SLIVE_COLLECTIONS.videos, newVideo.id),
            videoForStorage
          ),
          2000
        );
      } catch {
        // Already persisted locally & in IndexedDB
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
    const safeDraft: SliveStudioDraft = {
      ...draft,
      coverImage: sanitizeImageForLocalStorage(draft.coverImage),
      extraPhotos: draft.extraPhotos.map(sanitizeImageForLocalStorage),
      videoUrl: draft.videoUrl.startsWith('blob:') ? '/videos/vid-vinana.mp4' : draft.videoUrl,
    };
    writeJson(STORAGE_KEYS.studioDraft, safeDraft);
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

  async saveVideoComment(
    videoId: string,
    comment: VideoComment,
    nextList: VideoComment[]
  ): Promise<void> {
    const current = readJson<Record<string, VideoComment[]>>(STORAGE_KEYS.commentsMap, {});
    current[videoId] = nextList;
    writeJson(STORAGE_KEYS.commentsMap, current);

    const fb = await getFirebaseRuntime();
    if (fb) {
      try {
        await withTimeout(
          fb.firestoreMod.addDoc(fb.firestoreMod.collection(fb.db, SLIVE_COLLECTIONS.comments), {
            videoId,
            ...comment,
          }),
          2000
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

  // --- Admin / Operator Account Approval & Content Moderation ---
  getManagedAccounts(): SliveUser[] {
    const registered = readJson<SliveUser[]>(STORAGE_KEYS.registeredUsers, []);
    const activeUser = readJson<SliveUser | null>(STORAGE_KEYS.user, null);
    const overrides = readJson<Record<string, AccountOverride>>(STORAGE_KEYS.accountOverrides, {});

    const combined: SliveUser[] = [];
    const seenIds = new Set<string>();
    const seenContacts = new Set<string>();

    const pushIfNew = (u: SliveUser) => {
      const normContact = u.contact.trim().toLowerCase();
      if (u.role === 'admin' || isAdminEmail(normContact)) return;
      if (seenIds.has(u.id) || (normContact && seenContacts.has(normContact))) return;
      seenIds.add(u.id);
      if (normContact) seenContacts.add(normContact);
      const ov = overrides[u.id];
      const fallbackStatus: AccountApprovalStatus =
        u.approvalStatus ?? (u.verified ? 'approved' : 'pending');
      combined.push({
        ...u,
        approvalStatus: ov ? ov.approvalStatus : fallbackStatus,
        verified: ov ? ov.verified : u.verified,
        moderationNote: ov ? ov.moderationNote : u.moderationNote,
      });
    };

    for (const u of registered) pushIfNew(u);
    if (activeUser) pushIfNew(activeUser);
    for (const seed of SEED_OPERATOR_ACCOUNTS) pushIfNew(seed);

    return combined;
  },

  updateAccountStatus(
    userId: string,
    patch: {
      approvalStatus: AccountApprovalStatus;
      verified: boolean;
      moderationNote?: string;
    }
  ): SliveUser[] {
    const overrides = readJson<Record<string, AccountOverride>>(STORAGE_KEYS.accountOverrides, {});
    overrides[userId] = {
      approvalStatus: patch.approvalStatus,
      verified: patch.verified,
      moderationNote: patch.moderationNote?.trim() || undefined,
    };
    writeJson(STORAGE_KEYS.accountOverrides, overrides);

    const registered = readJson<SliveUser[]>(STORAGE_KEYS.registeredUsers, []);
    const nextRegistered = registered.map((u) =>
      u.id === userId
        ? {
            ...u,
            approvalStatus: patch.approvalStatus,
            verified: patch.verified,
            moderationNote: patch.moderationNote?.trim() || undefined,
          }
        : u
    );
    writeJson(STORAGE_KEYS.registeredUsers, nextRegistered);

    const currentUser = readJson<SliveUser | null>(STORAGE_KEYS.user, null);
    if (currentUser && currentUser.id === userId) {
      writeJson(STORAGE_KEYS.user, {
        ...currentUser,
        approvalStatus: patch.approvalStatus,
        verified: patch.verified,
        moderationNote: patch.moderationNote?.trim() || undefined,
      });
    }

    return this.getManagedAccounts();
  },

  getModerationState(): ContentModerationState {
    const saved = readJson<Partial<ContentModerationState>>(STORAGE_KEYS.moderationState, {});
    return {
      hiddenVideoIds: saved.hiddenVideoIds ?? {},
      hiddenLiveIds: saved.hiddenLiveIds ?? {},
      hiddenProductIds: saved.hiddenProductIds ?? {},
      notes: saved.notes ?? {},
    };
  },

  setContentVisibility(
    kind: 'video' | 'live' | 'product',
    id: string,
    hidden: boolean,
    note?: string
  ): ContentModerationState {
    const current = this.getModerationState();
    const next: ContentModerationState = {
      hiddenVideoIds: { ...current.hiddenVideoIds },
      hiddenLiveIds: { ...current.hiddenLiveIds },
      hiddenProductIds: { ...current.hiddenProductIds },
      notes: { ...current.notes },
    };

    if (kind === 'video') {
      if (hidden) next.hiddenVideoIds[id] = true;
      else delete next.hiddenVideoIds[id];
    } else if (kind === 'live') {
      if (hidden) next.hiddenLiveIds[id] = true;
      else delete next.hiddenLiveIds[id];
    } else {
      if (hidden) next.hiddenProductIds[id] = true;
      else delete next.hiddenProductIds[id];
    }

    const noteKey = `${kind}:${id}`;
    if (hidden && note?.trim()) {
      next.notes[noteKey] = note.trim();
    } else if (!hidden) {
      delete next.notes[noteKey];
    }

    writeJson(STORAGE_KEYS.moderationState, next);
    return next;
  },
};
