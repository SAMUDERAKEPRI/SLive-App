export type Language = 'id' | 'en';

export type CurrencyCode = 'IDR' | 'SGD' | 'MYR' | 'USD';

export type MainTab = 'foryou' | 'live' | 'etalase' | 'settings';

export type UserRole = 'buyer' | 'seller' | 'admin';

export type ProductCategory =
  | 'Semua'
  | 'Kuliner Kepri'
  | 'Batik & Fesyen'
  | 'Kopi & Minuman'
  | 'Kriya & Anyaman';

export interface ProductVariant {
  id: string;
  label: string;
  labelEn: string;
  flavor: string;
  flavorEn: string;
  weight: string;
  price: number;
  image: string;
  pirtNumber?: string;
}

export interface UmkmProduct {
  id: string;
  name: string;
  nameEn: string;
  price: number;
  originalPrice?: number;
  storeName: string;
  ownerName?: string;
  storeAvatar?: string;
  storeLocation: string;
  storeLocationEn?: string;
  verified: boolean;
  featured?: boolean;
  halalVerified?: boolean;
  isPilotUmkm?: boolean;
  exportReady?: boolean;
  shippingScope?: string;
  shippingScopeEn?: string;
  halalId?: string;
  pirtNumber?: string;
  category: Exclude<ProductCategory, 'Semua'>;
  soldCount: number;
  rating: string;
  stock: number;
  weight: string;
  image: string;
  description: string;
  descriptionEn: string;
  smessagingUrl: string;
  smessagingHandle?: string;
  sellerHandle?: string;
  variants?: ProductVariant[];
  createdByUserId?: string;
  ownerId?: string;
}

export interface VideoComment {
  id: string;
  user: string;
  text: string;
  textEn?: string;
  time: string;
  timeEn?: string;
}

export interface ShortVideoItem {
  id: string;
  creatorName: string;
  creatorHandle: string;
  storeName: string;
  ownerName?: string;
  storeAvatar?: string;
  verified: boolean;
  isPilotUmkm?: boolean;
  location: string;
  title: string;
  titleEn: string;
  caption: string;
  captionEn: string;
  durationSec: number;
  likes: number;
  commentsCount: number;
  shares: number;
  posterImage: string;
  videoUrl: string;
  idbVideoKey?: string;
  pinnedProductId: string;
  initialComments: VideoComment[];
  createdByUserId?: string;
  ownerId?: string;
  sellerHandle?: string;
}

export interface LiveChatMessage {
  id: string;
  user: string;
  message: string;
  messageEn?: string;
  isHost?: boolean;
}

export interface LiveStreamItem {
  id: string;
  title: string;
  titleEn: string;
  hostName: string;
  storeName: string;
  storeAvatar?: string;
  verified: boolean;
  isPilotUmkm?: boolean;
  location: string;
  viewers: number;
  category: Exclude<ProductCategory, 'Semua'>;
  posterImage: string;
  videoUrl?: string;
  pinnedProductId: string;
  basketProductIds: string[];
  initialChat: LiveChatMessage[];
}

export type AccountApprovalStatus = 'pending' | 'approved' | 'suspended';

export interface SliveUser {
  id: string;
  name: string;
  username: string;
  contact: string;
  phone?: string;
  role: UserRole;
  avatar: string;
  city: string;
  verified: boolean;
  following: number;
  followers: number;
  totalLikes: number;
  smessagingHandle?: string;
  bio?: string;
  approvalStatus?: AccountApprovalStatus;
  status?: AccountApprovalStatus;
  halalId?: string;
  pirtNumber?: string;
  moderationNote?: string;
  createdAt?: string;
  passwordSalt?: string;
  passwordHash?: string;
  provider: 'smessaging' | 'whatsapp_email' | 'google';
}

export interface ProfileUpdateInput {
  name: string;
  username: string;
  bio?: string;
  city: string;
  avatar: string;
  halalId?: string;
  pirtNumber?: string;
  smessagingHandle?: string;
}

export interface ContentModerationState {
  hiddenVideoIds: Record<string, boolean>;
  hiddenLiveIds: Record<string, boolean>;
  hiddenProductIds: Record<string, boolean>;
  hiddenCommentKeys: Record<string, boolean>;
  flaggedVideoIds: Record<string, boolean>;
  flaggedLiveIds: Record<string, boolean>;
  flaggedProductIds: Record<string, boolean>;
  flaggedCommentKeys: Record<string, boolean>;
  notes: Record<string, string>;
}

export interface MarketplaceProductOverride {
  featured?: boolean;
  halalVerified?: boolean;
  category?: Exclude<ProductCategory, 'Semua'>;
  halalId?: string;
  pirtNumber?: string;
}

export type OperatorAuditAction =
  | 'approve_verify'
  | 'approve_basic'
  | 'suspend_account'
  | 'delete_account'
  | 'feature_product'
  | 'verify_halal_pirt'
  | 'update_product_category'
  | 'delete_product'
  | 'flag_content'
  | 'unflag_content'
  | 'takedown_content'
  | 'restore_content'
  | 'delete_content'
  | 'change_admin_password'
  | 'export_csv';

export interface OperatorAuditLogEntry {
  id: string;
  timestamp: string;
  actorEmail: string;
  action: OperatorAuditAction;
  summary: string;
  targetName?: string;
  detail?: string;
}

export interface NotificationPrefs {
  liveAlerts: boolean;
  autoPlayVideos: boolean;
}

export interface NewProductVideoInput {
  name: string;
  category: Exclude<ProductCategory, 'Semua'>;
  priceIdr: number;
  stock: number;
  halalId?: string;
  pirtNumber?: string;
  imageUrl: string;
  videoTitle?: string;
  videoUrl?: string;
  videoBlob?: Blob | null;
  location?: string;
  caption?: string;
  shippingScope?: string;
  smessagingHandle?: string;
  linkedProductId?: string;
}

export interface NewLiveStreamInput {
  title: string;
  pinnedProductId: string;
  location: string;
  category: Exclude<ProductCategory, 'Semua'>;
  dataSaverRecommended?: boolean;
}

export interface SliveStudioDraft {
  studioTab: 'video' | 'photo' | 'live';
  step: 'media' | 'details';
  title: string;
  narrative: string;
  category: Exclude<ProductCategory, 'Semua'>;
  location: string;
  priceIdr: string;
  stock: string;
  halalId: string;
  pirtNumber: string;
  linkedProductId: string;
  smessagingHandle: string;
  coverImage: string;
  extraPhotos: string[];
  videoUrl: string;
  liveTitle: string;
  liveProductId: string;
  liveLocation: string;
  liveDataSaver: boolean;
  savedAt: string;
}

