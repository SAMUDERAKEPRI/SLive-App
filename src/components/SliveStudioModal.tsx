import { useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  Camera,
  CheckCircle2,
  ChevronLeft,
  Eye,
  FileCheck2,
  Film,
  Hash,
  Image as ImageIcon,
  MapPin,
  MessageCircle,
  Plus,
  Radio,
  Save,
  ShoppingBag,
  SignalLow,
  Sparkles,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { PRODUCT_CATEGORIES, formatCurrency } from '../data/mockSliveData';
import { CATEGORY_LABELS } from '../i18n/translations';
import { sliveDataService } from '../services/sliveDataService';
import type {
  CurrencyCode,
  Language,
  NewLiveStreamInput,
  NewProductVideoInput,
  ProductCategory,
  SliveStudioDraft,
  SliveUser,
  UmkmProduct,
} from '../types/slive';
import { SafeImage } from './SafeImage';

interface SliveStudioModalProps {
  open: boolean;
  lang: Language;
  currency: CurrencyCode;
  user: SliveUser | null;
  products: UmkmProduct[];
  dataSaverMode: boolean;
  onClose: () => void;
  onToggleDataSaver: () => void;
  onPublishPost: (input: NewProductVideoInput) => Promise<void>;
  onPublishLive: (input: NewLiveStreamInput) => Promise<void>;
}

const KEPRI_CITIES = [
  'Tanjungpinang',
  'Batam',
  'Bintan',
  'Karimun',
  'Lingga',
  'Natuna',
  'Anambas',
] as const;

const QUICK_HASHTAGS = [
  '#KulinerKepri',
  '#KriyaKepri',
  '#Halal',
  '#UMKMKepri',
] as const;

const VIDEO_PRESETS = [
  {
    label: 'VINANA Chips 5s',
    url: '/videos/vid-vinana.mp4',
    cover: '/products/1.jpg',
  },
  {
    label: 'Batik & Kriya Kepri',
    url: '/videos/vid-vinana.mp4',
    cover: '/products/3.jpg',
  },
];

const PHOTO_PRESETS = [
  { label: 'VINANA Asin', url: '/products/1.jpg' },
  { label: 'VINANA Manis', url: '/products/3.jpg' },
  { label: 'Sambal Gonggong', url: '/src/assets/images/umkm_sambal_gonggong_1796462497916.jpg' },
  { label: 'Kopi Pelantar', url: '/src/assets/images/umkm_kopi_tanjungpinang_1796462499249.jpg' },
];

export function SliveStudioModal({
  open,
  lang,
  currency,
  user,
  products,
  dataSaverMode,
  onClose,
  onToggleDataSaver,
  onPublishPost,
  onPublishLive,
}: SliveStudioModalProps) {
  const [studioTab, setStudioTab] = useState<'video' | 'photo' | 'live'>('video');
  const [step, setStep] = useState<'media' | 'details'>('media');

  // Shared & Step 2 fields
  const [title, setTitle] = useState('');
  const [narrative, setNarrative] = useState('');
  const [category, setCategory] = useState<Exclude<ProductCategory, 'Semua'>>('Kuliner Kepri');
  const [location, setLocation] = useState<string>('Tanjungpinang');

  // Product / Photo fields
  const [linkedProductId, setLinkedProductId] = useState<string>('__new__');
  const [productName, setProductName] = useState('');
  const [priceIdr, setPriceIdr] = useState('35000');
  const [stock, setStock] = useState('25');
  const [halalId, setHalalId] = useState('ID21110021064571224');
  const [pirtNumber, setPirtNumber] = useState('2.14.21.72.01.0659-26');
  const [smessagingHandle, setSmessagingHandle] = useState(
    user?.username.replace(/^@+/, '') || 'vinanachips.tpi'
  );

  // Media fields
  const [videoUrl, setVideoUrl] = useState<string>(VIDEO_PRESETS[0].url);
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const [videoSourceName, setVideoSourceName] = useState<string>('Clip UMKM Kepri (5s)');
  const [videoFileSize, setVideoFileSize] = useState<string | null>(null);
  const [coverImage, setCoverImage] = useState<string>(PHOTO_PRESETS[0].url);
  const [photos, setPhotos] = useState<string[]>([PHOTO_PRESETS[0].url]);
  const [photoUrlInput, setPhotoUrlInput] = useState('');

  // Camera capture state
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const cameraVideoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  // Live broadcast tab fields
  const [liveTitle, setLiveTitle] = useState('');
  const [liveProductId, setLiveProductId] = useState<string>(products[0]?.id || '');
  const [liveLocation, setLiveLocation] = useState<string>('Tanjungpinang');
  const [liveCategory, setLiveCategory] =
    useState<Exclude<ProductCategory, 'Semua'>>('Kuliner Kepri');
  const [liveDataSaver, setLiveDataSaver] = useState<boolean>(dataSaverMode);

  // UI feedback & draft
  const [previewOpen, setPreviewOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [draftNotice, setDraftNotice] = useState<string | null>(null);
  const [savedDraftAvailable, setSavedDraftAvailable] = useState<SliveStudioDraft | null>(null);

  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  const catLabels = CATEGORY_LABELS[lang];
  const isId = lang === 'id';

  const stopCameraStream = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore recorder stop errors
      }
    }
    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }
    setCameraActive(false);
    setIsRecording(false);
  };

  useEffect(() => {
    if (!open) {
      stopCameraStream();
      setPreviewOpen(false);
      return;
    }
    setSavedDraftAvailable(sliveDataService.getStudioDraft());
    setLiveDataSaver(dataSaverMode);
    if (user?.smessagingHandle) {
      setSmessagingHandle(user.smessagingHandle);
    } else if (user?.username) {
      setSmessagingHandle(user.username.replace(/^@+/, ''));
    }
    if (!liveProductId && products[0]?.id) {
      setLiveProductId(products[0].id);
    }
  }, [open, dataSaverMode, liveProductId, products, user]);

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  if (!open) return null;

  const selectedLinkedProduct =
    linkedProductId !== '__new__' ? products.find((p) => p.id === linkedProductId) : undefined;

  const resolvedHandle = (
    smessagingHandle.trim() ||
    selectedLinkedProduct?.smessagingHandle ||
    'admin.slive'
  ).replace(/^@+/, '');

  const smessagingPreviewUrl = `https://app.smessaging.web.id/?to=${encodeURIComponent(
    resolvedHandle
  )}&source=slive`;

  const handleLoadDraft = () => {
    if (!savedDraftAvailable) return;
    setStudioTab(savedDraftAvailable.studioTab);
    setStep(savedDraftAvailable.step);
    setTitle(savedDraftAvailable.title);
    setNarrative(savedDraftAvailable.narrative);
    setCategory(savedDraftAvailable.category);
    setLocation(savedDraftAvailable.location);
    setPriceIdr(savedDraftAvailable.priceIdr);
    setStock(savedDraftAvailable.stock);
    setHalalId(savedDraftAvailable.halalId);
    setPirtNumber(savedDraftAvailable.pirtNumber);
    setLinkedProductId(savedDraftAvailable.linkedProductId);
    setSmessagingHandle(savedDraftAvailable.smessagingHandle);
    setCoverImage(savedDraftAvailable.coverImage || PHOTO_PRESETS[0].url);
    setPhotos(
      savedDraftAvailable.extraPhotos.length > 0
        ? savedDraftAvailable.extraPhotos
        : [savedDraftAvailable.coverImage || PHOTO_PRESETS[0].url]
    );
    setVideoUrl(savedDraftAvailable.videoUrl || VIDEO_PRESETS[0].url);
    setLiveTitle(savedDraftAvailable.liveTitle);
    setLiveProductId(savedDraftAvailable.liveProductId || products[0]?.id || '');
    setLiveLocation(savedDraftAvailable.liveLocation);
    setLiveDataSaver(savedDraftAvailable.liveDataSaver);
    setSavedDraftAvailable(null);
    setDraftNotice(isId ? 'Draf terakhir berhasil dimuat.' : 'Latest draft restored.');
    window.setTimeout(() => setDraftNotice(null), 2600);
  };

  const handleSaveDraft = () => {
    const draft: SliveStudioDraft = {
      studioTab,
      step,
      title,
      narrative,
      category,
      location,
      priceIdr,
      stock,
      halalId,
      pirtNumber,
      linkedProductId,
      smessagingHandle,
      coverImage,
      extraPhotos: photos,
      videoUrl,
      liveTitle,
      liveProductId,
      liveLocation,
      liveDataSaver,
      savedAt: new Date().toISOString(),
    };
    sliveDataService.saveStudioDraft(draft);
    setDraftNotice(
      isId
        ? 'Draf tersimpan di perangkat Anda.'
        : 'Draft saved locally on your device.'
    );
    window.setTimeout(() => setDraftNotice(null), 2600);
  };

  const captureVideoPoster = (blobUrl: string) => {
    try {
      const tempVideo = document.createElement('video');
      tempVideo.muted = true;
      tempVideo.playsInline = true;
      tempVideo.preload = 'metadata';
      tempVideo.src = blobUrl;
      tempVideo.onloadeddata = () => {
        try {
          tempVideo.currentTime = Math.min(0.4, (tempVideo.duration || 1) * 0.2);
        } catch {
          // Ignore seek error
        }
      };
      tempVideo.onseeked = () => {
        try {
          const canvas = document.createElement('canvas');
          const ratio = tempVideo.videoWidth && tempVideo.videoHeight
            ? tempVideo.videoHeight / tempVideo.videoWidth
            : 16 / 9;
          canvas.width = 240;
          canvas.height = Math.round(240 * ratio);
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(tempVideo, 0, 0, canvas.width, canvas.height);
            const thumb = canvas.toDataURL('image/jpeg', 0.65);
            if (thumb && thumb.length < 80_000) {
              setCoverImage(thumb);
              setPhotos((prev) => [thumb, ...prev.filter((p) => !p.startsWith('data:'))].slice(0, 3));
            }
          }
        } catch {
          // Fallback cleanly to default cover image
        }
      };
    } catch {
      // Ignore unsupported environment
    }
  };

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCameraStream();
    const objUrl = URL.createObjectURL(file);
    setVideoBlob(file);
    setVideoUrl(objUrl);
    setVideoSourceName(file.name);
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    setVideoFileSize(`${sizeMb} MB`);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
    }
    captureVideoPoster(objUrl);
    e.target.value = '';
  };

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const incoming: string[] = [];
    for (let i = 0; i < files.length; i += 1) {
      incoming.push(URL.createObjectURL(files[i]));
    }
    setPhotos((prev) => {
      const merged = [...prev, ...incoming].slice(0, 3);
      if (merged[0]) setCoverImage(merged[0]);
      return merged;
    });
    e.target.value = '';
  };

  const handleCoverFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCoverImage(url);
    setPhotos((prev) => [url, ...prev.filter((p) => p !== url)].slice(0, 3));
    e.target.value = '';
  };

  const handleAddPhotoUrl = () => {
    const trimmed = photoUrlInput.trim();
    if (!trimmed) return;
    setPhotos((prev) => {
      const next = [...prev.filter((p) => p !== trimmed), trimmed].slice(0, 3);
      setCoverImage(trimmed);
      return next;
    });
    setPhotoUrlInput('');
  };

  const handleRemovePhoto = (url: string) => {
    setPhotos((prev) => {
      const next = prev.filter((p) => p !== url);
      if (coverImage === url) {
        setCoverImage(next[0] || PHOTO_PRESETS[0].url);
      }
      return next;
    });
  };

  const handleStartCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        isId
          ? 'Kamera tidak didukung pada browser/iframe ini. Gunakan unggah file video lokal.'
          : 'Camera capture is unavailable in this browser/iframe. Please upload a local video file.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: true,
      });
      mediaStreamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (cameraVideoRef.current) {
          cameraVideoRef.current.srcObject = stream;
          void cameraVideoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      setCameraError(
        isId
          ? 'Izin kamera ditolak atau tidak tersedia. Pilih file video dari galeri Anda.'
          : 'Camera permission denied or unavailable. Choose a video file from your gallery.'
      );
    }
  };

  const handleToggleRecording = () => {
    const stream = mediaStreamRef.current;
    if (!stream) return;

    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }

    if (typeof MediaRecorder === 'undefined') {
      setCameraError(
        isId
          ? 'Perekaman langsung tidak didukung perangkat ini. Silakan unggah file video.'
          : 'Direct recording is not supported on this device. Please upload a video file.'
      );
      return;
    }

    const chunks: BlobPart[] = [];
    const recorder = new MediaRecorder(stream);
    mediaRecorderRef.current = recorder;
    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/mp4' });
      const recordedUrl = URL.createObjectURL(blob);
      setVideoBlob(blob);
      setVideoUrl(recordedUrl);
      setVideoSourceName(isId ? 'Rekaman Kamera SLive Studio' : 'SLive Studio Camera Clip');
      setVideoFileSize(`${(blob.size / (1024 * 1024)).toFixed(1)} MB`);
      captureVideoPoster(recordedUrl);
      stopCameraStream();
    };
    recorder.start();
    setIsRecording(true);
  };

  const appendHashtag = (tag: string) => {
    setNarrative((prev) => {
      if (prev.includes(tag)) return prev;
      return prev.trim() ? `${prev.trim()} ${tag}` : tag;
    });
  };

  const handleProceedToDetails = () => {
    stopCameraStream();
    if (studioTab === 'photo' && !title.trim() && productName.trim()) {
      setTitle(productName.trim());
    }
    setStep('details');
  };

  const handlePublishFinal = async () => {
    const effectiveTitle =
      title.trim() ||
      productName.trim() ||
      selectedLinkedProduct?.name ||
      'Produk UMKM Kepri Unggulan';
    setPublishing(true);
    try {
      await onPublishPost({
        name:
          linkedProductId !== '__new__' && selectedLinkedProduct
            ? selectedLinkedProduct.name
            : productName.trim() || effectiveTitle,
        category,
        priceIdr: Number(priceIdr) || 35000,
        stock: Number(stock) || 25,
        halalId: halalId.trim() || undefined,
        pirtNumber: pirtNumber.trim() || undefined,
        imageUrl: coverImage || photos[0] || PHOTO_PRESETS[0].url,
        videoTitle: effectiveTitle,
        videoUrl: studioTab === 'video' ? videoUrl : VIDEO_PRESETS[0].url,
        videoBlob: studioTab === 'video' ? videoBlob : null,
        location: `${location}, Kepri`,
        caption: narrative.trim() || undefined,
        smessagingHandle: resolvedHandle,
        linkedProductId: linkedProductId !== '__new__' ? linkedProductId : undefined,
      });
      sliveDataService.clearStudioDraft();
      setSavedDraftAvailable(null);
      setTitle('');
      setNarrative('');
      setProductName('');
      setVideoBlob(null);
      setVideoFileSize(null);
      setStep('media');
      onClose();
    } finally {
      setPublishing(false);
    }
  };

  const handlePublishLiveNow = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenTitle =
      liveTitle.trim() ||
      (isId
        ? `Live UMKM ${location}: Promo Spesial Hari Ini`
        : `Kepri MSME Live from ${location}: Today's Special`);
    setPublishing(true);
    try {
      if (liveDataSaver !== dataSaverMode) {
        onToggleDataSaver();
      }
      await onPublishLive({
        title: chosenTitle,
        pinnedProductId: liveProductId || products[0]?.id || '',
        location: `${liveLocation}, Kepri`,
        category: liveCategory,
        dataSaverRecommended: liveDataSaver,
      });
      sliveDataService.clearStudioDraft();
      onClose();
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#090E17] lg:bg-black/80 lg:backdrop-blur-sm flex items-center justify-center lg:p-6 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="SLive Studio"
    >
      <div className="w-full h-[100dvh] lg:h-[90dvh] lg:max-w-3xl bg-[#090E17] lg:rounded-3xl lg:border lg:border-white/10 shadow-2xl flex flex-col overflow-hidden">
        {/* TOP HEADER */}
        <header className="shrink-0 pt-[env(safe-area-inset-top,0px)] px-4 sm:px-5 py-3 border-b border-white/[0.08] bg-[#090E17] flex items-center justify-between gap-2">
          {step === 'details' && studioTab !== 'live' ? (
            <>
              <button
                type="button"
                onClick={() => setStep('media')}
                className="min-h-[40px] px-2.5 rounded-xl bg-[#111827] border border-white/10 text-slate-200 hover:text-white inline-flex items-center gap-1.5 text-xs font-semibold shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>{isId ? 'Kembali' : 'Back'}</span>
              </button>

              <div className="min-w-0 text-center">
                <h2 className="text-sm sm:text-base font-bold text-white truncate">
                  {isId ? 'Detail Tayangan' : 'Post Details'}
                </h2>
                <p className="text-[11px] text-[#10B981] font-medium truncate">SLive Studio</p>
              </div>

              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="min-h-[40px] px-3 rounded-xl bg-[#111827] border border-[#10B981]/40 text-[#10B981] hover:bg-[#10B981]/10 inline-flex items-center gap-1.5 text-xs font-semibold shrink-0"
              >
                <Eye className="w-4 h-4" />
                <span>{isId ? 'Pratinjau' : 'Preview'}</span>
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#10B981]/15 border border-[#10B981]/35 flex items-center justify-center text-[#10B981] shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-bold text-white truncate">
                    SLive Studio
                  </h2>
                  <p className="text-[11px] text-slate-400 truncate">
                    {isId
                      ? 'Studio Konten & Siaran UMKM Kepulauan Riau'
                      : 'Riau Islands MSME Content & Live Studio'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  stopCameraStream();
                  onClose();
                }}
                aria-label={isId ? 'Tutup SLive Studio' : 'Close SLive Studio'}
                className="min-h-[40px] min-w-[40px] rounded-xl bg-[#111827] border border-white/10 text-slate-300 hover:text-white flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </>
          )}
        </header>

        {/* 3 STUDIO TABS BAR (Visible in Step 1 or Live Tab) */}
        {(step === 'media' || studioTab === 'live') && (
          <div className="shrink-0 px-4 sm:px-5 pt-3 pb-2 border-b border-white/[0.06] bg-[#090E17]">
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#111827] p-1 border border-white/[0.08]">
              <button
                type="button"
                onClick={() => {
                  stopCameraStream();
                  setStudioTab('video');
                  setStep('media');
                }}
                className={`min-h-[42px] px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  studioTab === 'video'
                    ? 'bg-[#10B981] text-[#051314] font-bold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Film className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{isId ? 'Video Produk' : 'Product Video'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stopCameraStream();
                  setStudioTab('photo');
                  setStep('media');
                }}
                className={`min-h-[42px] px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  studioTab === 'photo'
                    ? 'bg-[#10B981] text-[#051314] font-bold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{isId ? 'Foto & Etalase' : 'Photo & Catalog'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stopCameraStream();
                  setStudioTab('live');
                  setStep('media');
                }}
                className={`min-h-[42px] px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  studioTab === 'live'
                    ? 'bg-[#10B981] text-[#051314] font-bold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Radio className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{isId ? 'Siaran Live' : 'Live Stream'}</span>
              </button>
            </div>
          </div>
        )}

        {/* SCROLLABLE BODY */}
        <div className="flex-1 min-h-0 overflow-y-auto android-scroll overscroll-y-contain px-4 sm:px-5 py-4 space-y-4">
          {/* Saved Draft Banner */}
          {savedDraftAvailable && (
            <div className="rounded-2xl bg-[#111827] border border-[#10B981]/35 p-3.5 flex flex-wrap items-center justify-between gap-2.5">
              <div className="min-w-0">
                <p className="text-xs font-bold text-white">
                  {isId ? 'Ada Draf Studio Tersimpan' : 'Saved Studio Draft Found'}
                </p>
                <p className="text-[11px] text-slate-400 truncate">
                  {savedDraftAvailable.title ||
                    savedDraftAvailable.liveTitle ||
                    (isId ? 'Lanjutkan draf terakhir Anda' : 'Resume your previous draft')}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleLoadDraft}
                  className="min-h-[34px] px-3 rounded-lg bg-[#10B981] text-[#051314] text-xs font-bold"
                >
                  {isId ? 'Muat Draf' : 'Load Draft'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sliveDataService.clearStudioDraft();
                    setSavedDraftAvailable(null);
                  }}
                  aria-label={isId ? 'Hapus draf' : 'Delete draft'}
                  className="min-h-[34px] min-w-[34px] rounded-lg bg-white/[0.06] text-slate-300 hover:text-rose-400 flex items-center justify-center"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {draftNotice && (
            <div
              role="status"
              className="rounded-xl bg-[#10B981]/15 border border-[#10B981]/40 px-3.5 py-2.5 text-xs font-semibold text-[#10B981] flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{draftNotice}</span>
            </div>
          )}

          {/* TAB 1 STEP 1: VIDEO PRODUK */}
          {studioTab === 'video' && step === 'media' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)] gap-4 items-start">
                {/* 9:16 Video / Camera Preview */}
                <div className="mx-auto w-full max-w-[220px] aspect-[9/16] rounded-2xl overflow-hidden bg-[#111827] border border-white/10 relative shadow-lg">
                  {cameraActive ? (
                    <video
                      ref={cameraVideoRef}
                      playsInline
                      muted
                      autoPlay
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <video
                      key={videoUrl}
                      src={videoUrl}
                      poster={coverImage}
                      playsInline
                      muted
                      loop
                      autoPlay
                      controls
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/65 border border-white/15 text-[10px] font-semibold text-white">
                    {cameraActive
                      ? isRecording
                        ? 'REC ●'
                        : isId
                          ? 'Kamera Aktif'
                          : 'Camera Ready'
                      : '9:16 · 5–30s'}
                  </div>
                </div>

                {/* Upload & Camera Controls */}
                <div className="space-y-3 min-w-0">
                  <div className="rounded-2xl bg-[#111827] border border-white/[0.08] p-4 space-y-3">
                    <h3 className="text-sm font-bold text-white">
                      {isId
                        ? '1. Pilih atau Rekam Video Produk UMKM'
                        : '1. Select or Record Product Video'}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {isId
                        ? 'Fokus tunjukkan produk, kemasan, atau proses pembuatan (5–30 detik). Tanpa filter ramai—jernih agar pembeli yakin.'
                        : 'Focus clearly on your product, packaging, or craft process (5–30s) so buyers can inspect quality cleanly.'}
                    </p>

                    <input
                      ref={videoInputRef}
                      type="file"
                      accept="video/*,video/mp4,video/quicktime,video/webm"
                      onChange={handleVideoFileChange}
                      className="hidden"
                    />

                    {videoFileSize && (
                      <div className="rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-[#10B981] font-semibold truncate">
                          {videoSourceName}
                        </span>
                        <span className="text-slate-300 tabular-nums shrink-0">
                          {videoFileSize} · IndexedDB Ready
                        </span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => videoInputRef.current?.click()}
                        className="min-h-[44px] px-3.5 rounded-xl bg-[#10B981]/15 border border-[#10B981]/45 hover:bg-[#10B981]/25 text-[#10B981] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
                      >
                        <Upload className="w-4 h-4 shrink-0" />
                        <span>{isId ? 'Pilih Video Galeri' : 'Upload Local Video'}</span>
                      </button>

                      {!cameraActive ? (
                        <button
                          type="button"
                          onClick={() => void handleStartCamera()}
                          className="min-h-[44px] px-3.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/10 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                        >
                          <Camera className="w-4 h-4 shrink-0" />
                          <span>{isId ? 'Rekam Kamera' : 'Record Camera'}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleToggleRecording}
                          className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                            isRecording
                              ? 'bg-rose-600 text-white'
                              : 'bg-teal-400 text-[#051314]'
                          }`}
                        >
                          <Video className="w-4 h-4 shrink-0" />
                          <span>
                            {isRecording
                              ? isId
                                ? 'Selesai Rekam'
                                : 'Stop Recording'
                              : isId
                                ? 'Mulai Rekam'
                                : 'Start Recording'}
                          </span>
                        </button>
                      )}
                    </div>

                    {cameraError && (
                      <p className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-400/25 rounded-xl px-3 py-2">
                        {cameraError}
                      </p>
                    )}

                    <div className="pt-2 border-t border-white/[0.06] space-y-2">
                      <p className="text-[11px] font-medium text-slate-400">
                        {isId ? 'Atau gunakan klip contoh siap demo:' : 'Or use a quick demo clip:'}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {VIDEO_PRESETS.map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => {
                              stopCameraStream();
                              setVideoBlob(null);
                              setVideoFileSize(null);
                              setVideoUrl(preset.url);
                              setCoverImage(preset.cover);
                              setVideoSourceName(preset.label);
                            }}
                            className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors ${
                              videoSourceName === preset.label
                                ? 'bg-[#10B981]/15 border-[#10B981] text-[#10B981]'
                                : 'bg-[#090E17] border-white/10 text-slate-300 hover:border-white/25'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#111827] border border-white/[0.08] p-4 space-y-3">
                    <label className="block text-xs font-semibold text-slate-200">
                      {isId ? 'Tautkan ke Produk Etalase' : 'Link to Showcase Product'}
                    </label>
                    <select
                      value={linkedProductId}
                      onChange={(e) => setLinkedProductId(e.target.value)}
                      className="w-full min-h-[42px] rounded-xl bg-[#090E17] border border-white/10 px-3 text-xs text-white focus:outline-none focus:border-[#10B981]"
                    >
                      <option value="__new__">
                        {isId
                          ? '+ Buat Produk Etalase Baru Bersama Video Ini'
                          : '+ Create New Showcase Product with Video'}
                      </option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {lang === 'en' ? p.nameEn : p.name} ({formatCurrency(p.price, currency)})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2 STEP 1: FOTO & ETALASE */}
          {studioTab === 'photo' && step === 'media' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#111827] border border-white/[0.08] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-white">
                    {isId ? 'Unggah Hingga 3 Foto Produk (Rasio 1:1)' : 'Upload up to 3 Product Photos (1:1)'}
                  </h3>
                  <span className="text-xs font-semibold text-[#10B981] tabular-nums">
                    {photos.length}/3
                  </span>
                </div>

                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoFileChange}
                  className="hidden"
                />

                <div className="grid grid-cols-3 gap-3">
                  {photos.map((photoUrl, idx) => (
                    <div
                      key={`${photoUrl}-${idx}`}
                      className={`relative aspect-square rounded-xl overflow-hidden bg-[#090E17] border ${
                        coverImage === photoUrl
                          ? 'border-[#10B981] ring-1 ring-[#10B981]/40'
                          : 'border-white/10'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setCoverImage(photoUrl)}
                        className="w-full h-full block"
                      >
                        <SafeImage
                          src={photoUrl}
                          alt={`Foto produk ${idx + 1}`}
                          fallbackLabel="UMKM"
                          className="w-full h-full object-cover"
                        />
                      </button>
                      {coverImage === photoUrl && (
                        <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#10B981] text-[#051314] text-[10px] font-bold">
                          {isId ? 'Sampul' : 'Cover'}
                        </span>
                      )}
                      {photos.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(photoUrl)}
                          aria-label={isId ? 'Hapus foto' : 'Remove photo'}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-rose-600"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}

                  {photos.length < 3 && (
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="aspect-square rounded-xl border-2 border-dashed border-white/15 hover:border-[#10B981]/60 bg-[#090E17] flex flex-col items-center justify-center gap-1.5 text-slate-300 hover:text-[#10B981] transition-colors"
                    >
                      <Plus className="w-6 h-6" />
                      <span className="text-[11px] font-medium">
                        {isId ? 'Tambah Foto' : 'Add Photo'}
                      </span>
                    </button>
                  )}
                </div>

                {/* Preset photos & manual URL */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {PHOTO_PRESETS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => {
                        setPhotos((prev) =>
                          [...prev.filter((p) => p !== preset.url), preset.url].slice(0, 3)
                        );
                        setCoverImage(preset.url);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#090E17] border border-white/10 hover:border-[#10B981]/50 text-[11px] text-slate-300"
                    >
                      + {preset.label}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="url"
                    value={photoUrlInput}
                    onChange={(e) => setPhotoUrlInput(e.target.value)}
                    placeholder={isId ? 'Atau tempel URL foto produk...' : 'Or paste product image URL...'}
                    className="flex-1 min-w-0 min-h-[40px] rounded-xl bg-[#090E17] border border-white/10 px-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#10B981]"
                  />
                  <button
                    type="button"
                    onClick={handleAddPhotoUrl}
                    className="min-h-[40px] px-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-xs font-semibold text-white shrink-0"
                  >
                    {isId ? 'Pakai URL' : 'Add URL'}
                  </button>
                </div>
              </div>

              {/* Product Details in Tab 2 */}
              <div className="rounded-2xl bg-[#111827] border border-white/[0.08] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    {isId ? 'Nama Produk UMKM' : 'MSME Product Name'}
                  </label>
                  <input
                    type="text"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="Contoh: Keripik Pisang Kepok VINANA 250g"
                    className="w-full min-h-[42px] rounded-xl bg-[#090E17] border border-white/10 px-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#10B981]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    {isId ? 'Harga (Rp / IDR)' : 'Price (IDR)'}
                  </label>
                  <input
                    type="number"
                    min={1000}
                    step={500}
                    value={priceIdr}
                    onChange={(e) => setPriceIdr(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl bg-[#090E17] border border-white/10 px-3 text-sm text-white tabular-nums focus:outline-none focus:border-[#10B981]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    {isId ? 'Stok Tersedia' : 'Available Stock'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl bg-[#090E17] border border-white/10 px-3 text-sm text-white tabular-nums focus:outline-none focus:border-[#10B981]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    {isId ? 'Nomor Halal Indonesia' : 'Halal Indonesia ID'}
                  </label>
                  <input
                    type="text"
                    value={halalId}
                    onChange={(e) => setHalalId(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl bg-[#090E17] border border-white/10 px-3 text-xs text-white focus:outline-none focus:border-[#10B981]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    {isId ? 'Nomor P-IRT Resmi' : 'Official P-IRT Number'}
                  </label>
                  <input
                    type="text"
                    value={pirtNumber}
                    onChange={(e) => setPirtNumber(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl bg-[#090E17] border border-white/10 px-3 text-xs text-white focus:outline-none focus:border-[#10B981]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: DETAIL TAYANGAN (Shared for Video Produk & Foto & Etalase) */}
          {step === 'details' && studioTab !== 'live' && (
            <div className="space-y-4">
              {/* Media Card: Thumbnail Sampul + Box '+' */}
              <div className="rounded-2xl bg-[#111827] border border-white/[0.08] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-200">
                    {isId ? 'Sampul & Media Produk' : 'Cover & Product Media'}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {studioTab === 'video' ? videoSourceName : `${photos.length} foto`}
                  </span>
                </div>

                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCoverFileChange}
                  className="hidden"
                />

                <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
                  {/* Cover Thumbnail ("Sampul") */}
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    className="relative w-24 h-28 rounded-xl overflow-hidden bg-[#090E17] border-2 border-[#10B981] shrink-0 group"
                  >
                    <SafeImage
                      src={coverImage}
                      alt="Sampul"
                      fallbackLabel="SL"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-[#10B981] text-[#051314] text-[10px] font-bold py-0.5 text-center">
                      {isId ? 'Sampul' : 'Cover'}
                    </span>
                  </button>

                  {photos
                    .filter((p) => p !== coverImage)
                    .map((extraUrl, idx) => (
                      <button
                        key={`${extraUrl}-${idx}`}
                        type="button"
                        onClick={() => setCoverImage(extraUrl)}
                        className="relative w-24 h-28 rounded-xl overflow-hidden bg-[#090E17] border border-white/15 hover:border-[#10B981]/60 shrink-0"
                      >
                        <SafeImage
                          src={extraUrl}
                          alt={`Foto ${idx + 2}`}
                          fallbackLabel="SL"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}

                  {/* '+' Box to add/swap cover */}
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    aria-label={isId ? 'Ganti sampul atau tambah foto' : 'Change cover or add photo'}
                    className="w-24 h-28 rounded-xl border-2 border-dashed border-white/15 hover:border-[#10B981] bg-[#090E17] flex flex-col items-center justify-center gap-1 text-slate-400 hover:text-[#10B981] shrink-0 transition-colors"
                  >
                    <Plus className="w-6 h-6" />
                    <span className="text-[11px] font-medium">
                      {isId ? 'Ganti/Tambah' : 'Add/Swap'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Judul Menarik & Narasi + Quick Hashtags */}
              <div className="rounded-2xl bg-[#111827] border border-white/[0.08] p-4 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                    {isId ? 'Judul Menarik' : 'Catchy Title'}
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={
                      isId
                        ? 'Contoh: Promo Keripik Pisang Renyah Tanjungpinang!'
                        : 'e.g., Crispy Tanjungpinang Banana Chips Fresh Batch!'
                    }
                    className="w-full min-h-[42px] rounded-xl bg-[#090E17] border border-white/10 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#10B981]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                    {isId ? 'Narasi / Deskripsi Produk' : 'Product Narrative / Description'}
                  </label>
                  <textarea
                    rows={3}
                    value={narrative}
                    onChange={(e) => setNarrative(e.target.value)}
                    placeholder={
                      isId
                        ? 'Ceritakan keunggulan rasa, bahan lokal Kepri, dan kesiapan pengiriman...'
                        : 'Describe taste, local Kepri ingredients, and shipping availability...'
                    }
                    className="w-full rounded-xl bg-[#090E17] border border-white/10 p-3 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#10B981]"
                  />

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 mr-1">
                      <Hash className="w-3 h-3" />
                      {isId ? 'Tagar cepat:' : 'Quick tags:'}
                    </span>
                    {QUICK_HASHTAGS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => appendHashtag(tag)}
                        className="px-2.5 py-1 rounded-lg bg-[#090E17] border border-white/10 hover:border-[#10B981]/50 text-[11px] font-medium text-[#10B981]"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Kategori & Lokasi Kota/Kabupaten Kepri (Horizontal Chips) */}
              <div className="rounded-2xl bg-[#111827] border border-white/[0.08] p-4 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                    {isId ? 'Kategori Produk UMKM' : 'MSME Product Category'}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {PRODUCT_CATEGORIES.filter(
                      (c): c is Exclude<ProductCategory, 'Semua'> => c !== 'Semua'
                    ).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`min-h-[36px] px-3 rounded-xl text-xs font-medium border transition-colors ${
                          category === cat
                            ? 'bg-[#10B981] text-[#051314] border-[#10B981] font-bold'
                            : 'bg-[#090E17] text-slate-300 border-white/10 hover:border-white/25'
                        }`}
                      >
                        {catLabels[cat]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 mb-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>{isId ? 'Lokasi Kota / Kabupaten Kepri' : 'Kepri City / Regency'}</span>
                  </label>
                  <div className="w-full overflow-x-auto no-scrollbar pb-1">
                    <div className="flex items-center gap-2 w-max">
                      {KEPRI_CITIES.map((city) => (
                        <button
                          key={city}
                          type="button"
                          onClick={() => setLocation(city)}
                          className={`min-h-[36px] px-3 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors ${
                            location === city
                              ? 'bg-[#10B981]/20 text-[#10B981] border-[#10B981] font-bold'
                              : 'bg-[#090E17] text-slate-300 border-white/10 hover:border-white/25'
                          }`}
                        >
                          {city}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Tautkan Produk Etalase & Handle SMessaging */}
              <div className="rounded-2xl bg-[#111827] border border-white/[0.08] p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-[#10B981]" />
                  <h3 className="text-xs sm:text-sm font-bold text-white">
                    {isId ? 'Tautkan Produk Etalase & SMessaging' : 'Link Showcase Product & SMessaging'}
                  </h3>
                </div>

                <select
                  value={linkedProductId}
                  onChange={(e) => setLinkedProductId(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl bg-[#090E17] border border-white/10 px-3 text-xs text-white focus:outline-none focus:border-[#10B981]"
                >
                  <option value="__new__">
                    {isId ? '+ Buat Produk Etalase Baru' : '+ Create New Showcase Product'}
                  </option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {lang === 'en' ? p.nameEn : p.name} · {formatCurrency(p.price, currency)}
                    </option>
                  ))}
                </select>

                {linkedProductId === '__new__' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                    <div className="sm:col-span-3">
                      <label className="block text-[11px] text-slate-400 mb-1">
                        {isId ? 'Nama Produk di Etalase' : 'Product Name in Showcase'}
                      </label>
                      <input
                        type="text"
                        value={productName}
                        onChange={(e) => setProductName(e.target.value)}
                        placeholder={title || 'Contoh: VINANA Chips Original 250g'}
                        className="w-full min-h-[40px] rounded-xl bg-[#090E17] border border-white/10 px-3 text-xs text-white focus:outline-none focus:border-[#10B981]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">
                        {isId ? 'Harga (Rp)' : 'Price (IDR)'}
                      </label>
                      <input
                        type="number"
                        min={1000}
                        step={500}
                        value={priceIdr}
                        onChange={(e) => setPriceIdr(e.target.value)}
                        className="w-full min-h-[40px] rounded-xl bg-[#090E17] border border-white/10 px-3 text-xs text-white tabular-nums focus:outline-none focus:border-[#10B981]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">
                        {isId ? 'Stok' : 'Stock'}
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                        className="w-full min-h-[40px] rounded-xl bg-[#090E17] border border-white/10 px-3 text-xs text-white tabular-nums focus:outline-none focus:border-[#10B981]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">
                        {isId ? 'Halal / P-IRT' : 'Halal / P-IRT'}
                      </label>
                      <div className="min-h-[40px] rounded-xl bg-[#090E17] border border-white/10 px-2.5 flex items-center gap-1.5 text-[11px] text-[#10B981] truncate">
                        <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{halalId || pirtNumber || 'Opsional'}</span>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    {isId ? 'Handle SMessaging Tujuan Pesanan' : 'Target SMessaging Order Handle'}
                  </label>
                  <input
                    type="text"
                    value={smessagingHandle}
                    onChange={(e) => setSmessagingHandle(e.target.value)}
                    placeholder="vinanachips.tpi"
                    className="w-full min-h-[40px] rounded-xl bg-[#090E17] border border-white/10 px-3 text-xs text-white focus:outline-none focus:border-[#10B981]"
                  />
                  <p className="mt-1.5 text-[11px] text-slate-400 break-all">
                    {isId ? 'Tautan otomatis pembeli: ' : 'Auto buyer checkout link: '}
                    <span className="text-[#10B981]">{smessagingPreviewUrl}</span>
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SIARAN LIVE */}
          {studioTab === 'live' && (
            <form id="slive-live-form" onSubmit={(e) => void handlePublishLiveNow(e)} className="space-y-4">
              <div className="rounded-2xl bg-[#111827] border border-white/[0.08] p-4 space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-600 text-white text-[11px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    LIVE STUDIO
                  </span>
                  <p className="text-xs text-slate-300">
                    {isId
                      ? 'Persiapan siaran langsung UMKM bersih tanpa filter ramai'
                      : 'Clean MSME live broadcast setup without filter clutter'}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                    {isId ? 'Judul Siaran Langsung' : 'Live Broadcast Title'}
                  </label>
                  <input
                    type="text"
                    required
                    value={liveTitle}
                    onChange={(e) => setLiveTitle(e.target.value)}
                    placeholder={
                      isId
                        ? 'Contoh: Goreng Dadakan Keripik Pisang VINANA + Bonus Ongkir Kepri!'
                        : 'e.g., Fresh Batch VINANA Banana Chips + Kepri Free Shipping Promo!'
                    }
                    className="w-full min-h-[44px] rounded-xl bg-[#090E17] border border-white/10 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#10B981]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                      {isId ? 'Produk Tersemat di Live' : 'Pinned Product in Live'}
                    </label>
                    <select
                      value={liveProductId}
                      onChange={(e) => setLiveProductId(e.target.value)}
                      className="w-full min-h-[42px] rounded-xl bg-[#090E17] border border-white/10 px-3 text-xs text-white focus:outline-none focus:border-[#10B981]"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {lang === 'en' ? p.nameEn : p.name} · {formatCurrency(p.price, currency)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                      {isId ? 'Kategori Siaran' : 'Broadcast Category'}
                    </label>
                    <select
                      value={liveCategory}
                      onChange={(e) =>
                        setLiveCategory(e.target.value as Exclude<ProductCategory, 'Semua'>)
                      }
                      className="w-full min-h-[42px] rounded-xl bg-[#090E17] border border-white/10 px-3 text-xs text-white focus:outline-none focus:border-[#10B981]"
                    >
                      {PRODUCT_CATEGORIES.filter(
                        (c): c is Exclude<ProductCategory, 'Semua'> => c !== 'Semua'
                      ).map((cat) => (
                        <option key={cat} value={cat}>
                          {catLabels[cat]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                    {isId ? 'Lokasi Siaran Kepri' : 'Kepri Broadcast Location'}
                  </label>
                  <div className="w-full overflow-x-auto no-scrollbar pb-1">
                    <div className="flex items-center gap-2 w-max">
                      {KEPRI_CITIES.map((city) => (
                        <button
                          key={city}
                          type="button"
                          onClick={() => setLiveLocation(city)}
                          className={`min-h-[36px] px-3 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors ${
                            liveLocation === city
                              ? 'bg-[#10B981]/20 text-[#10B981] border-[#10B981] font-bold'
                              : 'bg-[#090E17] text-slate-300 border-white/10 hover:border-white/25'
                          }`}
                        >
                          {city}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Mode Hemat Kuota Switch */}
                <div className="rounded-xl bg-[#090E17] border border-white/10 p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <SignalLow className="w-4 h-4 text-[#06B6D4] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white">
                        {isId ? 'Mode Hemat Kuota (360p Adaptif)' : 'Data Saver Mode (360p Adaptive)'}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {isId
                          ? 'Stabil untuk jaringan pulau seperti Lingga, Natuna, dan Anambas'
                          : 'Optimized stability for island networks like Lingga, Natuna & Anambas'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={liveDataSaver}
                    onClick={() => setLiveDataSaver((v) => !v)}
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                      liveDataSaver ? 'bg-[#10B981]' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                        liveDataSaver ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* STICKY BOTTOM BAR */}
        <footer className="shrink-0 px-4 sm:px-5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] border-t border-white/[0.08] bg-[#090E17]/95 flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleSaveDraft}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#111827] hover:bg-white/[0.08] border border-white/10 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
          >
            <Save className="w-4 h-4 text-slate-300 shrink-0" />
            <span>{isId ? 'Simpan Draf' : 'Save Draft'}</span>
          </button>

          {studioTab === 'live' ? (
            <button
              type="submit"
              form="slive-live-form"
              disabled={publishing}
              className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#10B981] hover:bg-[#34D399] disabled:opacity-60 text-[#051314] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Radio className="w-4 h-4 shrink-0" />
              <span>
                {publishing
                  ? isId
                    ? 'Memulai Siaran...'
                    : 'Starting Live...'
                  : isId
                    ? 'Mulai Siaran Live'
                    : 'Start Live Broadcast'}
              </span>
            </button>
          ) : step === 'media' ? (
            <button
              type="button"
              onClick={handleProceedToDetails}
              className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#10B981] hover:bg-[#34D399] text-[#051314] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>{isId ? 'Lanjut: Detail Tayangan' : 'Next: Post Details'}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={publishing}
              onClick={() => void handlePublishFinal()}
              className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#10B981] hover:bg-[#34D399] disabled:opacity-60 text-[#051314] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {publishing
                  ? isId
                    ? 'Menerbitkan...'
                    : 'Publishing...'
                  : isId
                    ? 'Tayangkan ke SLive'
                    : 'Publish to SLive'}
              </span>
            </button>
          )}
        </footer>
      </div>

      {/* PREVIEW SIMULATION OVERLAY (VideoCard 9:16 + Etalase Card before publishing) */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={isId ? 'Pratinjau Tayangan SLive' : 'SLive Post Preview'}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-[#090E17] border border-white/15 p-4 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#10B981]">
                {isId ? 'Pratinjau Kartu For You 9:16' : '9:16 For You Card Preview'}
              </span>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="w-8 h-8 rounded-lg bg-[#111827] text-slate-300 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative aspect-[9/15] w-full rounded-2xl overflow-hidden bg-[#05080F] border border-white/10">
              {studioTab === 'video' ? (
                <video
                  src={videoUrl}
                  poster={coverImage}
                  playsInline
                  muted
                  loop
                  autoPlay
                  className="w-full h-full object-cover"
                />
              ) : (
                <SafeImage
                  src={coverImage}
                  alt={title || 'Preview'}
                  fallbackLabel="SL"
                  className="w-full h-full object-cover"
                />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/30" />

              <div className="absolute bottom-3 left-3 right-3 space-y-2">
                <div className="flex items-center gap-2">
                  <SafeImage
                    src={user?.avatar}
                    alt={user?.name || 'UMKM'}
                    fallbackLabel={user?.name || 'UM'}
                    fallbackVariant="avatar"
                    className="w-8 h-8 rounded-full object-cover border border-[#10B981]"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 text-xs font-bold text-white">
                      <span className="truncate">{user?.name || 'UMKM Mitra SLive Kepri'}</span>
                      <BadgeCheck className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                    </div>
                    <p className="text-[10px] text-slate-300 truncate">{location}, Kepri</p>
                  </div>
                </div>

                <p className="text-xs font-semibold text-white line-clamp-2">
                  {title || productName || (isId ? 'Judul Tayangan UMKM Anda' : 'Your MSME Post Title')}
                </p>
                {narrative && (
                  <p className="text-[11px] text-slate-300 line-clamp-2">{narrative}</p>
                )}

                <div className="inline-flex items-center gap-2 rounded-full bg-black/70 border border-white/15 px-2.5 py-1.5 max-w-full">
                  <MessageCircle className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                  <span className="text-[11px] font-medium text-white truncate">
                    {selectedLinkedProduct
                      ? selectedLinkedProduct.name
                      : productName.trim() || title.trim() || 'Produk Etalase'}
                  </span>
                  <span className="text-[11px] font-bold text-[#10B981] tabular-nums shrink-0">
                    {formatCurrency(
                      selectedLinkedProduct
                        ? selectedLinkedProduct.price
                        : Number(priceIdr) || 35000,
                      currency
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
