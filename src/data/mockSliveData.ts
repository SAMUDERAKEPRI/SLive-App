import type {
  CurrencyCode,
  Language,
  LiveStreamItem,
  ProductCategory,
  ProductVariant,
  ShortVideoItem,
  UmkmProduct,
} from '../types/slive';

export const SMESSAGING_URL = 'https://app.smessaging.web.id/';
export const SAMUDERA_NEWS_URL = 'https://samuderakepri.co.id/';

export const VINANA_AVATAR = '/products/lisma-martina.png';
export const VINANA_HALAL_ID = 'ID21110021064571224';
export const VINANA_LOCATION = 'Kampung Bugis, Kota Tanjungpinang, Kepri';
export const VINANA_LOCATION_EN = 'Kampung Bugis, Tanjungpinang, Riau Islands';

export const CURRENCIES: CurrencyCode[] = ['IDR', 'SGD', 'MYR', 'USD'];

const CURRENCY_DIVISOR: Record<CurrencyCode, number> = {
  IDR: 1,
  SGD: 11800,
  MYR: 3550,
  USD: 15900,
};

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCurrency(amountIdr: number, currency: CurrencyCode = 'IDR'): string {
  if (currency === 'IDR') {
    return formatRupiah(amountIdr);
  }
  const converted = amountIdr / CURRENCY_DIVISOR[currency];
  if (currency === 'SGD') {
    return `S$ ${converted.toFixed(2)}`;
  }
  if (currency === 'MYR') {
    return `RM ${converted.toFixed(2)}`;
  }
  return `$${converted.toFixed(2)}`;
}

export function formatCompactNumber(num: number, lang: Language = 'id'): string {
  if (num >= 1000) {
    if (lang === 'en') {
      const val = (num / 1000).toFixed(1);
      return `${val.endsWith('.0') ? val.slice(0, -2) : val}k`;
    }
    const val = (num / 1000).toFixed(1).replace('.', ',');
    return `${val.endsWith(',0') ? val.slice(0, -2) : val} rb`;
  }
  return num.toString();
}

export function buildSmessagingMessage(
  product?: UmkmProduct | null,
  variant?: ProductVariant | null,
  lang: Language = 'id'
): string {
  if (!product) {
    return lang === 'en'
      ? 'Hello SMessaging team / Kepri MSME Sellers, I am connecting from the SLive platform (live.smessaging.web.id).'
      : 'Halo tim SMessaging / Penjual UMKM Kepri, saya terhubung dari platform SLive (live.smessaging.web.id).';
  }
  const activePrice = variant ? variant.price : product.price;
  const productName = lang === 'en' ? product.nameEn : product.name;
  const variantLabel = variant ? (lang === 'en' ? variant.labelEn : variant.label) : '';
  const variantText = variantLabel ? (lang === 'en' ? ` — Variant: ${variantLabel}` : ` — Varian: ${variantLabel}`) : '';
  const ownerText = product.ownerName ? ` (${product.ownerName})` : '';

  if (lang === 'en') {
    return `Hello ${product.storeName}${ownerText}, I would like to order "${productName}"${variantText} priced at ${formatRupiah(activePrice)} from SLive. Is it still available?`;
  }
  return `Halo ${product.storeName}${ownerText}, saya ingin memesan "${productName}"${variantText} seharga ${formatRupiah(activePrice)} dari SLive. Apakah stok masih tersedia?`;
}

export function buildSmessagingUrl(
  product?: UmkmProduct | null,
  variant?: ProductVariant | null,
  lang: Language = 'id'
): string {
  const autoMessage = buildSmessagingMessage(product, variant, lang);
  const targetHandle = product?.smessagingHandle?.trim().replace(/^@+/, '') || 'admin.slive';
  return `${SMESSAGING_URL}?to=${encodeURIComponent(targetHandle)}&text=${encodeURIComponent(autoMessage)}&source=slive`;
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Semua',
  'Kuliner Kepri',
  'Batik & Fesyen',
  'Kopi & Minuman',
  'Kriya & Anyaman',
];

export const VINANA_VARIANTS: ProductVariant[] = [
  {
    id: 'var-asin-250',
    label: 'Rasa Asin · 250g',
    labelEn: 'Salty Flavor · 250g',
    flavor: 'Rasa Asin',
    flavorEn: 'Salty Flavor',
    weight: '250g',
    price: 25000,
    image: '/products/1.jpg',
    pirtNumber: '2.14.21.72.01.0659-26',
  },
  {
    id: 'var-asin-500',
    label: 'Rasa Asin · 500g',
    labelEn: 'Salty Flavor · 500g',
    flavor: 'Rasa Asin',
    flavorEn: 'Salty Flavor',
    weight: '500g',
    price: 48000,
    image: '/products/2.jpg',
    pirtNumber: '2.14.21.72.01.0659-26',
  },
  {
    id: 'var-manis-250',
    label: 'Rasa Manis · 250g',
    labelEn: 'Sweet Flavor · 250g',
    flavor: 'Rasa Manis',
    flavorEn: 'Sweet Flavor',
    weight: '250g',
    price: 25000,
    image: '/products/3.jpg',
    pirtNumber: '2.14.21.72.02.0659-26',
  },
  {
    id: 'var-manis-500',
    label: 'Rasa Manis · 500g',
    labelEn: 'Sweet Flavor · 500g',
    flavor: 'Rasa Manis',
    flavorEn: 'Sweet Flavor',
    weight: '500g',
    price: 48000,
    image: '/products/4.jpg',
    pirtNumber: '2.14.21.72.02.0659-26',
  },
  {
    id: 'var-hemat-1kg-asin',
    label: 'Paket Hemat 1 Kg · Rasa Asin',
    labelEn: 'Value Pack 1 Kg · Salty Flavor',
    flavor: 'Rasa Asin',
    flavorEn: 'Salty Flavor',
    weight: '1 Kg',
    price: 95000,
    image: '/products/2.jpg',
    pirtNumber: '2.14.21.72.01.0659-26',
  },
  {
    id: 'var-hemat-1kg-manis',
    label: 'Paket Hemat 1 Kg · Rasa Manis',
    labelEn: 'Value Pack 1 Kg · Sweet Flavor',
    flavor: 'Rasa Manis',
    flavorEn: 'Sweet Flavor',
    weight: '1 Kg',
    price: 95000,
    image: '/products/4.jpg',
    pirtNumber: '2.14.21.72.02.0659-26',
  },
];

export const UMKM_PRODUCTS: UmkmProduct[] = [
  // Pilot UMKM Terverifikasi #1: VINANA Chips (Ibu Lisma Martina) — Urutan Pertama
  {
    id: 'prod-vinana-asin-250',
    name: 'Keripik Pisang Tanduk VINANA Chips — Rasa Asin 250g',
    nameEn: 'VINANA Chips Horn Banana Crisps — Salty Flavor 250g',
    price: 25000,
    storeName: 'VINANA Chips',
    ownerName: 'Ibu Lisma Martina',
    storeAvatar: VINANA_AVATAR,
    storeLocation: VINANA_LOCATION,
    storeLocationEn: VINANA_LOCATION_EN,
    verified: true,
    isPilotUmkm: true,
    exportReady: true,
    shippingScope: 'Kepri · Nasional · Batam–Singapura',
    shippingScopeEn: 'Kepri · Nationwide · Batam–Singapore',
    halalId: VINANA_HALAL_ID,
    pirtNumber: '2.14.21.72.01.0659-26',
    category: 'Kuliner Kepri',
    soldCount: 840,
    rating: '5.0',
    stock: 45,
    weight: '250g',
    image: '/products/1.jpg',
    description:
      'Keripik pisang tanduk renyah olahan rumahan Ibu Lisma Martina di Kampung Bugis, Tanjungpinang. Dibuat dari pisang tanduk pilihan, mentega, garam, dan kaldu gurih tanpa pengawet. Tersertifikasi Halal Indonesia dan P-IRT resmi.',
    descriptionEn:
      'Crispy horn banana chips handcrafted by Ibu Lisma Martina in Kampung Bugis, Tanjungpinang. Made from selected horn bananas, butter, sea salt, and savory seasoning with zero preservatives. Officially certified Halal Indonesia and P-IRT.',
    smessagingUrl: SMESSAGING_URL,
    smessagingHandle: 'vinanachips.tpi',
    variants: VINANA_VARIANTS,
  },
  {
    id: 'prod-vinana-asin-500',
    name: 'Keripik Pisang Tanduk VINANA Chips — Rasa Asin 500g',
    nameEn: 'VINANA Chips Horn Banana Crisps — Salty Flavor 500g',
    price: 48000,
    storeName: 'VINANA Chips',
    ownerName: 'Ibu Lisma Martina',
    storeAvatar: VINANA_AVATAR,
    storeLocation: VINANA_LOCATION,
    storeLocationEn: VINANA_LOCATION_EN,
    verified: true,
    isPilotUmkm: true,
    halalId: VINANA_HALAL_ID,
    pirtNumber: '2.14.21.72.01.0659-26',
    category: 'Kuliner Kepri',
    soldCount: 620,
    rating: '5.0',
    stock: 32,
    weight: '500g',
    image: '/products/2.jpg',
    description:
      'Kemasan keluarga 500g Keripik Pisang Tanduk VINANA Chips varian Rasa Asin gurih dan renyah. Diproduksi higienis di Jl. Abdul Rahman Kampung Bugis, Tanjungpinang dengan izin P-IRT dan Halal Indonesia resmi.',
    descriptionEn:
      'Family 500g pack of VINANA Chips Horn Banana Crisps in savory Salty Flavor. Hygienically produced at Jl. Abdul Rahman Kampung Bugis, Tanjungpinang with official P-IRT and Halal Indonesia certification.',
    smessagingUrl: SMESSAGING_URL,
    smessagingHandle: 'vinanachips.tpi',
    variants: VINANA_VARIANTS,
  },
  {
    id: 'prod-vinana-manis-250',
    name: 'Keripik Pisang Tanduk VINANA Chips — Rasa Manis 250g',
    nameEn: 'VINANA Chips Horn Banana Crisps — Sweet Flavor 250g',
    price: 25000,
    storeName: 'VINANA Chips',
    ownerName: 'Ibu Lisma Martina',
    storeAvatar: VINANA_AVATAR,
    storeLocation: VINANA_LOCATION,
    storeLocationEn: VINANA_LOCATION_EN,
    verified: true,
    isPilotUmkm: true,
    halalId: VINANA_HALAL_ID,
    pirtNumber: '2.14.21.72.02.0659-26',
    category: 'Kuliner Kepri',
    soldCount: 790,
    rating: '5.0',
    stock: 40,
    weight: '250g',
    image: '/products/3.jpg',
    description:
      'Varian Rasa Manis legit berpadu kerenyahan pisang tanduk iris tipis khas VINANA Chips. Cocok untuk camilan harian maupun oleh-oleh khas Tanjungpinang.',
    descriptionEn:
      'Signature Sweet Flavor pairing delicate caramel sweetness with thinly sliced crispy horn bananas by VINANA Chips. Ideal for daily snacking and Tanjungpinang souvenirs.',
    smessagingUrl: SMESSAGING_URL,
    smessagingHandle: 'vinanachips.tpi',
    variants: VINANA_VARIANTS,
  },
  {
    id: 'prod-vinana-manis-500',
    name: 'Keripik Pisang Tanduk VINANA Chips — Rasa Manis 500g',
    nameEn: 'VINANA Chips Horn Banana Crisps — Sweet Flavor 500g',
    price: 48000,
    storeName: 'VINANA Chips',
    ownerName: 'Ibu Lisma Martina',
    storeAvatar: VINANA_AVATAR,
    storeLocation: VINANA_LOCATION,
    storeLocationEn: VINANA_LOCATION_EN,
    verified: true,
    isPilotUmkm: true,
    halalId: VINANA_HALAL_ID,
    pirtNumber: '2.14.21.72.02.0659-26',
    category: 'Kuliner Kepri',
    soldCount: 515,
    rating: '5.0',
    stock: 28,
    weight: '500g',
    image: '/products/4.jpg',
    description:
      'Kemasan isi lebih banyak 500g Keripik Pisang Tanduk VINANA Chips Rasa Manis. Renyah tahan lama dengan standar produksi P-IRT Kota Tanjungpinang dan Halal Indonesia.',
    descriptionEn:
      'Generous 500g pack of VINANA Chips Horn Banana Crisps in Sweet Flavor. Long-lasting crispness produced under Tanjungpinang P-IRT and Halal Indonesia standards.',
    smessagingUrl: SMESSAGING_URL,
    smessagingHandle: 'vinanachips.tpi',
    variants: VINANA_VARIANTS,
  },
  {
    id: 'prod-vinana-paket-1kg',
    name: 'Paket Hemat 1 Kg Keripik Pisang Tanduk VINANA Chips (Asin/Manis)',
    nameEn: 'VINANA Chips Value Pack 1 Kg Horn Banana Crisps (Salty/Sweet)',
    price: 95000,
    originalPrice: 100000,
    storeName: 'VINANA Chips',
    ownerName: 'Ibu Lisma Martina',
    storeAvatar: VINANA_AVATAR,
    storeLocation: VINANA_LOCATION,
    storeLocationEn: VINANA_LOCATION_EN,
    verified: true,
    isPilotUmkm: true,
    halalId: VINANA_HALAL_ID,
    pirtNumber: '2.14.21.72.01.0659-26',
    category: 'Kuliner Kepri',
    soldCount: 410,
    rating: '5.0',
    stock: 18,
    weight: '1 Kg',
    image: '/products/2.jpg',
    description:
      'Paket hemat 1 Kilogram Keripik Pisang Tanduk VINANA Chips — bebas pilih varian Rasa Asin atau Rasa Manis langsung pada opsi varian sebelum chat penjual di SMessaging.',
    descriptionEn:
      '1 Kilogram Value Pack of VINANA Chips Horn Banana Crisps — choose Salty or Sweet flavor directly in the variant options before messaging the seller on SMessaging.',
    smessagingUrl: SMESSAGING_URL,
    smessagingHandle: 'vinanachips.tpi',
    variants: VINANA_VARIANTS,
  },
];

export const SHORT_VIDEOS: ShortVideoItem[] = [
  {
    id: 'vid-vinana',
    creatorName: 'Ibu Lisma Martina',
    creatorHandle: '@vinanachips.tpi',
    storeName: 'VINANA Chips',
    ownerName: 'Ibu Lisma Martina',
    storeAvatar: VINANA_AVATAR,
    verified: true,
    isPilotUmkm: true,
    location: 'Kampung Bugis, Tanjungpinang',
    title: 'Keripik Pisang Tanduk VINANA Chips — Renyah Asin & Manis Halal Resmi',
    titleEn: 'VINANA Chips Horn Banana Crisps — Official Halal Salty & Sweet Packs',
    caption:
      'Pilot UMKM Terverifikasi SLive dari Kampung Bugis, Tanjungpinang. Irisan pisang tanduk renyah dengan varian Rasa Asin & Rasa Manis (250g, 500g, hingga Paket Hemat 1 Kg). Halal ID21110021064571224 & P-IRT resmi.',
    captionEn:
      'SLive Verified Pilot MSME from Kampung Bugis, Tanjungpinang. Crispy horn banana chips in Salty & Sweet flavors (250g, 500g, and 1 Kg Value Pack). Certified Halal ID21110021064571224 & Official P-IRT.',
    durationSec: 5,
    likes: 5940,
    commentsCount: 312,
    shares: 618,
    posterImage: '/products/1.jpg',
    videoUrl: '/videos/vid-vinana.mp4',
    pinnedProductId: 'prod-vinana-asin-250',
    initialComments: [
      {
        id: 'cv-1',
        user: 'ratna_tpi',
        text: 'Favorit keluarga di Tanjungpinang! Yang Rasa Asin 500g renyah banget tidak berminyak.',
        textEn: 'Family favorite in Tanjungpinang! The 500g Salty pack is super crispy and never oily.',
        time: '8m lalu',
        timeEn: '8m ago',
      },
      {
        id: 'cv-2',
        user: 'budi_batam',
        text: 'Baru order Paket Hemat 1 Kg lewat SMessaging ke Ibu Lisma, responnya cepat sekali.',
        textEn: 'Just ordered the 1 Kg Value Pack via SMessaging from Ibu Lisma, super fast reply.',
        time: '21m lalu',
        timeEn: '21m ago',
      },
    ],
  },
  {
    id: 'vid-vinana-manis',
    creatorName: 'Ibu Lisma Martina',
    creatorHandle: '@vinanachips.tpi',
    storeName: 'VINANA Chips',
    ownerName: 'Ibu Lisma Martina',
    storeAvatar: VINANA_AVATAR,
    verified: true,
    isPilotUmkm: true,
    location: 'Kampung Bugis, Tanjungpinang',
    title: 'Varian Rasa Manis 250g VINANA Chips — Karamel Renyah Favorit Oleh-Oleh',
    titleEn: 'VINANA Chips Sweet Flavor 250g — Crispy Caramel Souvenir Favorite',
    caption:
      'Irisan pisang tanduk tipis berbalut karamel manis pas tanpa bikin enek. Kemasan 250g & 500g siap kirim dari Kampung Bugis, Tanjungpinang.',
    captionEn:
      'Thinly sliced horn bananas coated in balanced caramel sweetness. Available in 250g & 500g packs shipped directly from Kampung Bugis, Tanjungpinang.',
    durationSec: 5,
    likes: 4180,
    commentsCount: 164,
    shares: 305,
    posterImage: '/products/3.jpg',
    videoUrl: '/videos/vid-vinana-manis.mp4',
    pinnedProductId: 'prod-vinana-manis-250',
    initialComments: [
      {
        id: 'cv-3',
        user: 'rina_bintan',
        text: 'Anak-anak di rumah paling suka yang Rasa Manis 250g, cepat sekali habis!',
        textEn: 'The kids love the 250g Sweet Flavor pack—finishes so fast!',
        time: '11m lalu',
        timeEn: '11m ago',
      },
    ],
  },
];

export const LIVE_STREAMS: LiveStreamItem[] = [
  {
    id: 'live-vinana',
    title:
      'Live Pilot UMKM Tanjungpinang: Bongkar Stok Keripik Pisang Tanduk VINANA Chips (Asin & Manis)',
    titleEn:
      'Verified Pilot MSME Live: Fresh Batch Showcase of VINANA Chips Horn Banana Crisps (Salty & Sweet)',
    hostName: 'Ibu Lisma Martina',
    storeName: 'VINANA Chips',
    storeAvatar: VINANA_AVATAR,
    verified: true,
    isPilotUmkm: true,
    location: 'Kampung Bugis, Tanjungpinang',
    viewers: 1845,
    category: 'Kuliner Kepri',
    posterImage: '/products/2.jpg',
    videoUrl: '/videos/vid-vinana.mp4',
    pinnedProductId: 'prod-vinana-asin-250',
    basketProductIds: [
      'prod-vinana-asin-250',
      'prod-vinana-manis-500',
      'prod-vinana-paket-1kg',
    ],
    initialChat: [
      {
        id: 'lcv-1',
        user: 'VINANA Chips (Ibu Lisma)',
        message:
          'Assalamualaikum dan salam hangat dari Kampung Bugis, Tanjungpinang! Hari ini kita ready stok baru Rasa Asin & Manis kemasan 250g, 500g, dan Paket Hemat 1 Kg.',
        messageEn:
          'Warm greetings from Kampung Bugis, Tanjungpinang! Fresh batches of Salty & Sweet flavors are ready in 250g, 500g, and 1 Kg Value Packs.',
        isHost: true,
      },
      {
        id: 'lcv-2',
        user: 'dina_tpi',
        message: 'Bu Lisma, sudah ada izin Halal dan P-IRT resminya ya?',
        messageEn: 'Ibu Lisma, are official Halal and P-IRT certifications already printed?',
      },
      {
        id: 'lcv-3',
        user: 'VINANA Chips (Ibu Lisma)',
        message:
          'Sudah lengkap kak Dina! Halal Indonesia ID21110021064571224 dan P-IRT resmi tercetak di kemasan. Silakan klik Varian untuk pilih rasa/berat lalu chat di SMessaging.',
        messageEn:
          'Yes! Halal Indonesia ID21110021064571224 and official P-IRT are printed on every pack. Tap Variants to choose flavor/weight and chat on SMessaging.',
        isHost: true,
      },
    ],
  },
];

export function getProductById(productId: string): UmkmProduct {
  return UMKM_PRODUCTS.find((p) => p.id === productId) ?? UMKM_PRODUCTS[0];
}
