# SLive — Video Pendek, Live Streaming & Etalase UMKM Kepri (v1.0.0)

**SLive** ([live.smessaging.web.id](https://live.smessaging.web.id)) is the **Platform Resmi PT Media Samudera Kepri (SLive v1.0.0)** — a commercial short-video, live-streaming, and MSME (*UMKM*) live-commerce platform headquartered in Tanjungpinang, Kepulauan Riau, Indonesia (registered **PSE Lingkup Privat** / **KBLI 58290**).

Built to empower regional MSMEs across the Riau Islands (*Kepri*) and cross-border markets (Indonesia–Singapore–Malaysia), SLive combines engaging short-form product videos and live selling with instant 1-tap buyer-to-seller chat conversion.

## Ecosystem Synergy (Independent Business Units)
While operating with separate unit accounting and project governance, SLive integrates seamlessly with the broader PT Media Samudera Kepri digital ecosystem:
1. **Media & Audience Reach**: [Samudera Kepri](https://samuderakepri.co.id) — Regional digital news portal driving organic audience discovery.
2. **Real-Time Messaging**: [SMessaging](https://smessaging.web.id) ([Web App](https://app.smessaging.web.id) · Android `com.samuderakepri.messaging`) — Direct buyer-seller communication & B2B/Instansi coordination.
3. **Live Video & MSME Commerce**: [SLive](https://live.smessaging.web.id) (Android `com.samuderakepri.slive`) — Short-video feed, live commerce rooms, and verified MSME product showcase.

## Key Capabilities & Highlights
- **Platform-Adaptive UX (Desktop Web vs. Mobile / Android APK)**:
  - **Desktop Web**: Left-sidebar navigation with multi-column *For You* video grid, *Live UMKM* card grid, 4-column *Etalase Produk*, and interactive Theater Modal players.
  - **Mobile & Android APK**: Clean minimal header, full-screen 9:16 `scroll-snap` vertical video feed, interactive Bottom Sheets for comments & product details, and ergonomic 4-tab bottom navigation (*For You*, *Live*, *Etalase*, *Pengaturan*).
- **1-Tap Deep-Link Commerce to SMessaging**: Product cards pass pre-filled `?to=&text=&source=slive` parameters directly to `https://app.smessaging.web.id/` so buyers land straight in the seller's chat with their order message ready to send.
- **Verified Pilot MSME**: Live integration of **VINANA Chips** (Ibu Lisma Martina, Kampung Bugis, Tanjungpinang — Halal Indonesia `ID21110021064571224`, P-IRT `2.14.21.72.01.0659-26` & `2.14.21.72.02.0659-26`).
- **Cross-Border & Global Ready**: Dual language (**ID | EN**), multi-currency display (**IDR / SGD / MYR / USD**), **Mode Hemat Kuota** (Data Saver), and verified legal/export-readiness trust badges.
- **MSME Onboarding, Analytics & Compliance**: Self-service Auth/Profile, product/video submission form, 7-day MSME performance analytics dashboard, plus public `/privacy`, `/delete-account`, and `/app-ads.txt` endpoints.
- **Native Android & Monetization Ready**: Packaged via **Capacitor Android** (`com.samuderakepri.slive`) with **Google AdMob** support (`Native` feed slot & `Rewarded` MSME promotion).

## Tech Stack
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, PWA (`vite-plugin-pwa`)
- **Mobile Wrapper**: Capacitor Android (`com.samuderakepri.slive`)
- **Backend / Hosting**: Firebase Hosting (`slive-samuderakepri`) & Firebase Auth/Firestore-ready data service with safe local fallback

## Local Development & Build

```bash
# Install dependencies
npm install --legacy-peer-deps

# Run development server
npm run dev

# Build for production
npm run build

# Sync web assets to Android Capacitor project
npx cap sync android
