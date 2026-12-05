export type Language = 'id' | 'en';

export type MainTab = 'foryou' | 'live' | 'etalase' | 'ekosistem';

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
  isPilotUmkm?: boolean;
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
  variants?: ProductVariant[];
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
  pinnedProductId: string;
  initialComments: VideoComment[];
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
  pinnedProductId: string;
  basketProductIds: string[];
  initialChat: LiveChatMessage[];
}
