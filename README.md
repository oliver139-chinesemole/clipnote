# ClipNote 🎬

A mobile-first PWA for recording, reviewing, and annotating video clips.
Use it for **form checks** (coaching, technique review) and **field data capture**
(inspections, notes, on-site evidence).

**Works entirely in the browser. No app store. Just send the URL.**

---

## Features

| Feature | Details |
|---|---|
| Live camera preview | Full-screen, front/rear toggle |
| Recording | `MediaRecorder` — auto codec detection (MP4 → WebM) |
| Slow-motion playback | 1× / ½× / ¼× speed + frame-by-frame buttons |
| Scrubbing | Drag scrubber to any moment in the clip |
| Annotations | Label, category, free-text notes saved with each clip |
| Local library | IndexedDB — clips survive page refresh |
| Download | One-tap save to camera roll / Files |
| iOS fallback | Native `<input capture>` when MediaRecorder unavailable in installed PWA |
| PWA install | "Add to Home Screen" — launches full-screen, works offline |
| Permission UX | Pre-prompt + clear denied/no-camera/unsupported error states |

---

## Tech decisions

**Codec choice** — `src/lib/codec.ts` tries in order:
1. `video/mp4;codecs=h264,aac` (native on iOS 14.3+, Chrome Android — best for sharing)
2. `video/webm;codecs=vp9,opus` (Chrome/Firefox fallback)
3. `video/webm` (broadest fallback)

**Local storage** — Blobs + metadata go into IndexedDB via `idb`. `localStorage` is unsuitable for large binary data.

**iOS fallback** — `shouldUseIOSFallback()` in `App.tsx` detects `window.navigator.standalone === true` (installed PWA) or missing `MediaRecorder` and falls back to `<input type="file" accept="video/*" capture="environment">`, which hands off to the native Camera app — always reliable on iPhone.

**HTTPS** — Camera APIs require a secure context. `localhost` is treated as secure by browsers, so local dev works without a certificate. For testing on a phone, deploy to Vercel and use the HTTPS URL.

---

## Local development

```bash
git clone <your-repo-url>
cd clipnote
npm install
npm run dev
```

Open **http://localhost:5173**. Camera preview works on localhost without HTTPS.

For phone testing on the same Wi-Fi, use `npm run dev -- --host` and visit the IP shown — but note camera will need HTTPS. The deployed Vercel URL is easier for phone testing.

---

## Build

```bash
npm run build    # outputs to dist/
npm run preview  # preview the production build
```

---

## Deploy to Vercel (free, recommended)

1. Push the repo to GitHub:
   ```bash
   git init && git add . && git commit -m "init clipnote"
   # create repo on github.com, then:
   git remote add origin https://github.com/YOUR_USER/clipnote.git
   git push -u origin main
   ```

2. Go to [vercel.com](https://vercel.com) → **New Project** → import your repo.
   - Framework: **Vite** (auto-detected)
   - Build command: `npm run build`
   - Output directory: `dist`
   - Click **Deploy**

3. Vercel gives you a URL like `https://clipnote-xyz.vercel.app`.
   Send that URL to testers — it works on iOS Safari and Android Chrome.
   Every push to `main` auto-redeploys.

---

## Wire up video upload (optional)

Open `src/lib/upload.ts` and implement `uploadVideo()`.
It is already called in `SaveScreen.tsx` after the clip is saved locally.

---

## Project structure

```
clipnote/
├── public/icons/               # PWA icons (SVG)
├── src/
│   ├── components/
│   │   ├── PrePermissionScreen.tsx   # Intro — explain why camera is needed
│   │   ├── ErrorScreen.tsx           # denied / no-camera / unsupported
│   │   ├── IOSFallback.tsx           # native file-capture for iOS installed PWA
│   │   ├── CameraScreen.tsx          # live preview + record controls
│   │   ├── PlaybackScreen.tsx        # review clip, slow-mo, keep/discard
│   │   ├── SaveScreen.tsx            # label + category + notes
│   │   ├── LibraryScreen.tsx         # clip list + search + delete
│   │   └── ClipDetailScreen.tsx      # saved clip playback + annotations
│   ├── hooks/
│   │   ├── useCamera.ts      # getUserMedia, flip, stream
│   │   ├── useRecorder.ts    # MediaRecorder, elapsed timer
│   │   └── useClipStore.ts   # IndexedDB helpers
│   ├── lib/
│   │   ├── db.ts        # IndexedDB schema + CRUD
│   │   ├── codec.ts     # MIME type detection
│   │   └── upload.ts    # uploadVideo() stub
│   ├── types.ts          # AppScreen union, ClipRecord, Category
│   ├── App.tsx           # Screen state machine
│   ├── main.tsx
│   └── index.css
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

---

## Acceptance checklist

- [x] Live camera preview on iOS Safari and Android Chrome
- [x] Records clip, plays it back with slow-mo scrubber, saves/downloads it
- [x] Front/back camera toggle
- [x] Denying permission shows a clear message with retry
- [x] iOS fallback (`<input capture>`) for installed PWA
- [x] Installs to home screen and launches full-screen
- [x] README covers local run and Vercel deployment
