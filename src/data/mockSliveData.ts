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

  // Produk UMKM Kepri Lainnya
  {
    id: 'prod-sambal-kepri',
    name: 'Sambal Belacan Kepri & Kerupuk Gonggong',
    nameEn: 'Kepri Belacan Chili Paste & Gonggong Crackers',
    price: 48000,
    originalPrice: 58000,
    storeName: 'Dapur Pesisir Tanjungpinang',
    storeLocation: 'Tanjungpinang',
    verified: true,
    category: 'Kuliner Kepri',
    soldCount: 1420,
    rating: '4.9',
    stock: 34,
    weight: '250g',
    image: '/src/assets/images/umkm_sambal_gonggong_1796462497916.jpg',
    description:
      'Sambal belacan sangrai khas pesisir Kepulauan Riau berpadu terasi udang pilihan dan perasan limau kesturi, dikemas higienis dalam toples kaca kedap udara bersama kerupuk gonggong renyah.',
    descriptionEn:
      'Slow-roasted coastal Riau Islands belacan chili paste blended with premium shrimp paste and calamansi lime, sealed in an airtight glass jar alongside crispy gonggong sea-snail crackers.',
    smessagingUrl: SMESSAGING_URL,
    smessagingHandle: 'dapurpesisir.tpi',
  },
  {
    id: 'prod-batik-gonggong',
    name: 'Kain Batik Gonggong Tulis Motif Indigo Emas',
    nameEn: 'Hand-Drawn Gonggong Batik Cloth Indigo Gold',
    price: 325000,
    originalPrice: 380000,
    storeName: 'Galeri Tenun & Batik Melayu Kepri',
    storeLocation: 'Tanjungpinang',
    verified: true,
    category: 'Batik & Fesyen',
    soldCount: 318,
    rating: '5.0',
    stock: 12,
    weight: '420g',
    image: '/src/assets/images/umkm_batik_melayu_1796462498392.jpg',
    description:
      'Kain katun primisima sepanjang 2 meter bermotif ikon Siput Gonggong dan gelombang laut Kepri. Dikerjakan perajin lokal dengan pewarnaan indigo mendalam dan sentuhan prada emas.',
    descriptionEn:
      '2-meter primisima cotton fabric featuring iconic Gonggong shell and Riau Islands sea-wave motifs, hand-crafted by local artisans in deep indigo and gold accents.',
    smessagingUrl: SMESSAGING_URL,
    smessagingHandle: 'batikgonggong.kepri',
  },
  {
    id: 'prod-kopi-o',
    name: 'Kopi O Tanjungpinang Roast Special (250g)',
    nameEn: 'Tanjungpinang Kopi O Special Roast (250g)',
    price: 65000,
    storeName: 'Kedai Kopi Pelantar II',
    storeLocation: 'Tanjungpinang',
    verified: true,
    category: 'Kopi & Minuman',
    soldCount: 2150,
    rating: '4.9',
    stock: 48,
    weight: '250g',
    image: '/src/assets/images/umkm_kopi_tanjungpinang_1796462499249.jpg',
    description:
      'Racikan biji kopi robusta sangrai tradisional ala kedai kopi legendaris Pelantar Tanjungpinang. Menghasilkan aroma karamel pekat dan body tebal untuk seduhan kopi O autentik.',
    descriptionEn:
      'Traditional dark-roasted robusta blend inspired by historic Pelantar coffee shops in Tanjungpinang. Rich caramelized aroma and full body for authentic Kopi O.',
    smessagingUrl: SMESSAGING_URL,
    smessagingHandle: 'kopipelantar2',
  },
  {
    id: 'prod-kerupuk-atom',
    name: 'Kerupuk Atom Ikan Tenggiri Asli Anambas',
    nameEn: 'Authentic Anambas Mackerel Fish Crackers (Kerupuk Atom)',
    price: 38000,
    originalPrice: 45000,
    storeName: 'Sentra Bahari Tarempa',
    storeLocation: 'Anambas',
    verified: true,
    category: 'Kuliner Kepri',
    soldCount: 3890,
    rating: '4.8',
    stock: 85,
    weight: '120g',
    image: '/src/assets/images/umkm_kerupuk_ikan_1796462499784.jpg',
    description:
      'Camilan renyah olahan ikan tenggiri segar hasil tangkapan nelayan Kepulauan Anambas tanpa pengawet. Digoreng suhu stabil dan dikemas pouch aluminium berlapis kraft.',
    descriptionEn:
      'Crispy snack made from fresh Anambas Islands mackerel caught by local fishermen with no preservatives. Packed in foil-lined kraft pouches for lasting crunch.',
    smessagingUrl: SMESSAGING_URL,
    smessagingHandle: 'kerupukanambas',
  },
  {
    id: 'prod-tas-pandan',
    name: 'Tas Anyaman Pandan Laut & Rotan Batam',
    nameEn: 'Batam Handwoven Sea Pandan & Rattan Tote Bag',
    price: 185000,
    originalPrice: 220000,
    storeName: 'Nusa Kraft Studio Batam',
    storeLocation: 'Batam',
    verified: true,
    category: 'Kriya & Anyaman',
    soldCount: 476,
    rating: '4.9',
    stock: 19,
    weight: '550g',
    image: '/src/assets/images/live_host_kriya_batam_1796462499894.jpg',
    description:
      'Tas jinjing elegan dari anyaman daun pandan laut kering dan gagang kulit sintetis jahit tangan oleh perajin pulau pesisir Batam. Dilengkapi furing katun dan pengait kancing kayu.',
    descriptionEn:
      'Handwoven tote crafted from dried coastal sea-pandan leaves with hand-stitched handles by Batam coastal artisans. Includes cotton lining and wooden toggle.',
    smessagingUrl: SMESSAGING_URL,
    smessagingHandle: 'nusakraft.batam',
  },
  {
    id: 'prod-hamper-bintan',
    name: 'Hampers Teri Medan & Olahan Laut Bintan',
    nameEn: 'Bintan Crispy Anchovies & Seafood Gift Hamper',
    price: 210000,
    originalPrice: 245000,
    storeName: 'Dapur Nusantara Bintan',
    storeLocation: 'Bintan',
    verified: true,
    category: 'Kuliner Kepri',
    soldCount: 640,
    rating: '4.9',
    stock: 22,
    weight: '900g',
    image: '/src/assets/images/live_host_kuliner_bintan_1796462500576.jpg',
    description:
      'Paket bingkisan eksklusif berisi teri medan kriuk, ikan bilis goreng gurih, sambal ikan bilis botol, dan kerupuk udang kemasan vakum siap kirim ke seluruh Indonesia.',
    descriptionEn:
      'Exclusive vacuum-sealed gift box containing crispy anchovies, savory Bintan bilis fish, bottled bilis chili sauce, and prawn crackers ready for nationwide shipping.',
    smessagingUrl: SMESSAGING_URL,
    smessagingHandle: 'dapurnusantara.bintan',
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
    id: 'vid-1',
    creatorName: 'Rina Pesisir',
    creatorHandle: '@dapurpesisir.tpi',
    storeName: 'Dapur Pesisir Tanjungpinang',
    verified: true,
    location: 'Tanjungpinang',
    title: 'Proses Sangrai Sambal Belacan & Perasan Limau Kesturi',
    titleEn: 'Slow-Roasted Belacan Chili & Fresh Calamansi Lime Preparation',
    caption:
      'Bukan sekadar pedas—belacan udang segar disangrai lambat biar wangi gurihnya nempel di lidah. Cocok disantap bareng kerupuk gonggong hangat.',
    captionEn:
      'More than heat—fresh shrimp belacan is slow-roasted for deep savory aroma, paired perfectly with warm crispy gonggong crackers.',
    durationSec: 5,
    likes: 4820,
    commentsCount: 214,
    shares: 389,
    posterImage: '/src/assets/images/umkm_sambal_gonggong_1796462497916.jpg',
    videoUrl: '/videos/vid-1.mp4',
    pinnedProductId: 'prod-sambal-kepri',
    initialComments: [
      {
        id: 'c1',
        user: 'hendra_btm',
        text: 'Kemarin pesan lewat SMessaging langsung dikirim hari yang sama, pedasnya pas!',
        textEn: 'Ordered via SMessaging yesterday and got same-day delivery, spice level is spot on!',
        time: '12m lalu',
        timeEn: '12m ago',
      },
      {
        id: 'c2',
        user: 'sari_lingga',
        text: 'Kerupuk gonggongnya renyah banget tidak keras.',
        textEn: 'The gonggong crackers are wonderfully light and crisp.',
        time: '28m lalu',
        timeEn: '28m ago',
      },
    ],
  },
  {
    id: 'vid-2',
    creatorName: 'Galeri Batik Melayu',
    creatorHandle: '@batikgonggong.kepri',
    storeName: 'Galeri Tenun & Batik Melayu Kepri',
    verified: true,
    location: 'Tanjungpinang',
    title: 'Detail Motif Siput Gonggong Indigo Emas di Kain Primisima',
    titleEn: 'Hand-Drawn Gonggong Shell Indigo Gold Motif on Primisima Cotton',
    caption:
      'Setiap helai batik membawa cerita maritim Kepulauan Riau. Stok edisi terbatas bulan ini tersedia untuk pemesanan seragam maupun koleksi pribadi.',
    captionEn:
      'Every batik cloth carries the maritime heritage of the Riau Islands. Limited monthly batch available for custom uniforms or personal collection.',
    durationSec: 5,
    likes: 3190,
    commentsCount: 142,
    shares: 510,
    posterImage: '/src/assets/images/umkm_batik_melayu_1796462498392.jpg',
    videoUrl: '/videos/vid-2.mp4',
    pinnedProductId: 'prod-batik-gonggong',
    initialComments: [
      {
        id: 'c3',
        user: 'nadia_jkt',
        text: 'Warnanya mewah sekali, cocok buat acara resmi di kantor.',
        textEn: 'Such a rich indigo-gold finish, great for formal office events.',
        time: '19m lalu',
        timeEn: '19m ago',
      },
      {
        id: 'c4',
        user: 'rizky_kepri',
        text: 'Bangga produk kriya Tanjungpinang tampil sekelas butik nasional.',
        textEn: 'Proud to see Tanjungpinang craft quality at national boutique level.',
        time: '45m lalu',
        timeEn: '45m ago',
      },
    ],
  },
  {
    id: 'vid-3',
    creatorName: 'Kedai Pelantar II',
    creatorHandle: '@kopipelantar2',
    storeName: 'Kedai Kopi Pelantar II',
    verified: true,
    location: 'Tanjungpinang',
    title: 'Cara Seduh Kopi O Tanjungpinang Biar Aroma Karamelnya Keluar',
    titleEn: 'How to Brew Tanjungpinang Kopi O for Deep Caramel Aroma',
    caption:
      'Pakai air suhu 94°C dan diamkan 3 menit sebelum disaring. Biji sangrai segar tiap pagi dari Pelantar II siap dikirim ke luar kota.',
    captionEn:
      'Steep with 94°C water for 3 minutes before straining. Freshly roasted beans every morning from Pelantar II ready to ship nationwide.',
    durationSec: 5,
    likes: 6410,
    commentsCount: 308,
    shares: 742,
    posterImage: '/src/assets/images/umkm_kopi_tanjungpinang_1796462499249.jpg',
    videoUrl: '/videos/vid-3.mp4',
    pinnedProductId: 'prod-kopi-o',
    initialComments: [
      {
        id: 'c5',
        user: 'andi_sg',
        text: 'Kangen ngopi di Pelantar, untung sekarang bisa order online via SMessaging.',
        textEn: 'Missing Pelantar coffee mornings—glad I can order online via SMessaging now.',
        time: '7m lalu',
        timeEn: '7m ago',
      },
    ],
  },
  {
    id: 'vid-4',
    creatorName: 'Sentra Bahari Tarempa',
    creatorHandle: '@kerupukanambas',
    storeName: 'Sentra Bahari Tarempa',
    verified: true,
    location: 'Anambas',
    title: 'Kerupuk Atom Ikan Tenggiri Segar Langsung dari Nelayan Anambas',
    titleEn: 'Fresh Anambas Mackerel Kerupuk Atom Direct from Local Fishermen',
    caption:
      'Persentase daging ikan tenggiri lebih dominan daripada tepung, menghasilkan rasa gurih alami tanpa MSG berlebih.',
    captionEn:
      'Higher fresh mackerel ratio than starch delivers clean savory flavor without excess additives.',
    durationSec: 5,
    likes: 5280,
    commentsCount: 195,
    shares: 430,
    posterImage: '/src/assets/images/umkm_kerupuk_ikan_1796462499784.jpg',
    videoUrl: '/videos/vid-4.mp4',
    pinnedProductId: 'prod-kerupuk-atom',
    initialComments: [
      {
        id: 'c6',
        user: 'maya_batam',
        text: 'Selalu stok 5 bungkus di rumah buat oleh-oleh tamu.',
        textEn: 'Always keep 5 packs at home for guests and gifts.',
        time: '15m lalu',
        timeEn: '15m ago',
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
  {
    id: 'vid-tas-pandan',
    creatorName: 'Ibu Melati',
    creatorHandle: '@nusakraft.batam',
    storeName: 'Nusa Kraft Studio Batam',
    verified: true,
    location: 'Batam',
    title: 'Anyaman Pandan Laut Pesisir Batam — Kuat Muat Laptop 13 Inci',
    titleEn: 'Batam Sea-Pandan Handwoven Tote — Fits 13-Inch Laptop',
    caption:
      'Karya perajin pesisir Batam dengan jahitan gagang kulit rapi dan furing katun penuh. Ringan dibawa kerja maupun berlibur ke pantai.',
    captionEn:
      'Handcrafted by Batam coastal artisans with stitched handles and full cotton lining. Lightweight for daily work or beach trips.',
    durationSec: 5,
    likes: 2890,
    commentsCount: 98,
    shares: 240,
    posterImage: '/src/assets/images/live_host_kriya_batam_1796462499894.jpg',
    videoUrl: '/videos/vid-tas-pandan.mp4',
    pinnedProductId: 'prod-tas-pandan',
    initialComments: [
      {
        id: 'c7',
        user: 'putri_batam',
        text: 'Anyamannya halus sekali, kemarin beli buat hadiah rekan kantor di Singapura.',
        textEn: 'Such fine weaving! Bought one last week as a gift for colleagues in Singapore.',
        time: '32m lalu',
        timeEn: '32m ago',
      },
    ],
  },
  {
    id: 'vid-hamper-bintan',
    creatorName: 'Chef Dimas',
    creatorHandle: '@dapurnusantara.bintan',
    storeName: 'Dapur Nusantara Bintan',
    verified: true,
    location: 'Bintan',
    title: 'Packing Vakum Hampers Teri Medan & Bilis Bintan Tahan 2 Bulan',
    titleEn: 'Vacuum-Sealed Bintan Anchovies & Bilis Gift Hamper (2-Month Freshness)',
    caption:
      'Isi lengkap teri medan kriuk, ikan bilis goreng, sambal bilis botol, dan kerupuk udang dalam kotak bingkisan rapi aman kirim luar pulau.',
    captionEn:
      'Complete box of crispy anchovies, fried Bintan bilis, bottled bilis sambal, and prawn crackers packed safely for inter-island delivery.',
    durationSec: 5,
    likes: 3740,
    commentsCount: 152,
    shares: 412,
    posterImage: '/src/assets/images/live_host_kuliner_bintan_1796462500576.jpg',
    videoUrl: '/videos/vid-hamper-bintan.mp4',
    pinnedProductId: 'prod-hamper-bintan',
    initialComments: [
      {
        id: 'c8',
        user: 'ahmad_tpi',
        text: 'Kemasan vakumnya aman sampai Jakarta, terinya masih renyah kriuk.',
        textEn: 'Vacuum seal arrived intact in Jakarta and the anchovies stayed super crisp.',
        time: '24m lalu',
        timeEn: '24m ago',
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
  {
    id: 'live-1',
    title: 'Live Workshop & Flash Showcase Tas Pandan Anyaman Pesisir Batam',
    titleEn: 'Live Craft Workshop & Flash Showcase: Batam Sea-Pandan Woven Tote Bags',
    hostName: 'Ibu Melati',
    storeName: 'Nusa Kraft Studio Batam',
    verified: true,
    location: 'Batam',
    viewers: 1428,
    category: 'Kriya & Anyaman',
    posterImage: '/src/assets/images/live_host_kriya_batam_1796462499894.jpg',
    videoUrl: '/videos/vid-tas-pandan.mp4',
    pinnedProductId: 'prod-tas-pandan',
    basketProductIds: ['prod-tas-pandan', 'prod-batik-gonggong', 'prod-sambal-kepri'],
    initialChat: [
      {
        id: 'lc-1',
        user: 'Nusa Kraft Studio',
        message: 'Selamat bergabung! Hari ini kita spill detail jahitan gagang kulit & stok warna natural.',
        messageEn: 'Welcome! Today we are showing close-up handle stitching & natural weave stock.',
        isHost: true,
      },
      {
        id: 'lc-2',
        user: 'dewi_batam',
        message: 'Kak, muat laptop 13 inci tidak ukuran tote ini?',
        messageEn: 'Does this tote size fit a 13-inch laptop?',
      },
      {
        id: 'lc-3',
        user: 'Nusa Kraft Studio',
        message: 'Muat kak Dewi! Lebar alas 34cm, aman untuk laptop tipis dan botol minum.',
        messageEn: 'Yes, it fits! 34cm base width easily holds a slim laptop and water bottle.',
        isHost: true,
      },
      {
        id: 'lc-4',
        user: 'fajar_tpi',
        message: 'Langsung klik Beli di SMessaging biar dapat potongan ongkir ya.',
        messageEn: 'Tapping Buy on SMessaging right now to lock in shipping promo.',
      },
    ],
  },
  {
    id: 'live-2',
    title: 'Unboxing Hampers Teri Medan & Bilis Bintan — Packing Vakum Aman Luar Pulau',
    titleEn: 'Unboxing Bintan Anchovies & Seafood Gift Hampers — Vacuum Sealed Shipping',
    hostName: 'Chef Dimas',
    storeName: 'Dapur Nusantara Bintan',
    verified: true,
    location: 'Bintan',
    viewers: 964,
    category: 'Kuliner Kepri',
    posterImage: '/src/assets/images/live_host_kuliner_bintan_1796462500576.jpg',
    videoUrl: '/videos/vid-hamper-bintan.mp4',
    pinnedProductId: 'prod-hamper-bintan',
    basketProductIds: ['prod-hamper-bintan', 'prod-kerupuk-atom', 'prod-kopi-o'],
    initialChat: [
      {
        id: 'lc-5',
        user: 'Dapur Nusantara Bintan',
        message: 'Sore semuanya! Yang cari bingkisan oleh-oleh khas Bintan, hampers ini tahan 2 bulan.',
        messageEn: 'Good afternoon everyone! Looking for authentic Bintan hampers? Vacuum-packed to stay fresh for 2 months.',
        isHost: true,
      },
      {
        id: 'lc-6',
        user: 'bagus_jkt',
        message: 'Bisa kirim ke Jakarta Selatan hari ini kak?',
        messageEn: 'Can you ship to South Jakarta today?',
      },
      {
        id: 'lc-7',
        user: 'Dapur Nusantara Bintan',
        message: 'Bisa banget mas Bagus, pesan lewat SMessaging sebelum jam 17.00 ikut kargo malam ini.',
        messageEn: 'Definitely! Order via SMessaging before 5 PM to catch tonight’s cargo flight.',
        isHost: true,
      },
    ],
  },
  {
    id: 'live-3',
    title: 'Seduh Live Kopi O Tanjungpinang & Tenun Batik Gonggong Edisi Terbatas',
    titleEn: 'Live Kopi O Brewing from Pelantar II & Limited Gonggong Batik Showcase',
    hostName: 'Bang Rizal',
    storeName: 'Kedai Kopi Pelantar II',
    verified: true,
    location: 'Tanjungpinang',
    viewers: 785,
    category: 'Kopi & Minuman',
    posterImage: '/src/assets/images/umkm_kopi_tanjungpinang_1796462499249.jpg',
    videoUrl: '/videos/vid-3.mp4',
    pinnedProductId: 'prod-kopi-o',
    basketProductIds: ['prod-kopi-o', 'prod-batik-gonggong', 'prod-vinana-asin-250'],
    initialChat: [
      {
        id: 'lc-8',
        user: 'Kedai Kopi Pelantar II',
        message: 'Selamat datang! Pagi ini kita sangrai fresh robusta Pelantar II kemasan 250g.',
        messageEn: 'Welcome! Fresh morning roast of Pelantar II robusta in 250g packs.',
        isHost: true,
      },
      {
        id: 'lc-9',
        user: 'rizal_batam',
        message: 'Aromanya mantap! Stok kirim ke Batam hari ini masih aman?',
        messageEn: 'Looks amazing! Still available for same-day delivery to Batam?',
      },
    ],
  },
];

export function getProductById(productId: string): UmkmProduct {
  return UMKM_PRODUCTS.find((p) => p.id === productId) ?? UMKM_PRODUCTS[0];
}
