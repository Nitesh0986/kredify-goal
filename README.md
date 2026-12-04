# GSA Certify – Google Student Ambassador Certificate Generator

A fast, zero-login, mobile-responsive React + Tailwind CSS web app built with Google Material Design styling for generating and verifying Google Student Ambassador certificates.

## Features
- **3 Pre-Loaded November Event Templates** (easy to swap in `src/utils/certificateConfig.js` and `public/templates/`):
  1. Product Understanding (Participation Only)
  2. Game On: Imagine the Impossible (Participation)
  3. Game On: Imagine the Impossible – Top Game Creator (Winner)
- **Live HTML5 Canvas Preview** with automatic Title Case formatting and smart font auto-scaling for long names.
- **Typed Handwritten Signature** rendered with *Great Vibes*, *Alex Brush*, or *Dancing Script* Google Fonts.
- **Instant Downloads**: High-res PNG and print-ready PDF (`jsPDF`) named `[Participant_Name]_GSA_Certificate.pdf`.
- **QR Verification & LinkedIn Integration**: Scannable QR code + `GSA-2026-XXXX` ID, verification modal (`/?verify=...`), one-click **Add to LinkedIn**, and **Copy LinkedIn Post**.
- **Global Counter (Firebase Firestore + `localStorage` fallback)**: Configure `src/config/firebaseConfig.js` with your Firebase credentials for real-time global stats across devices.

## Run Locally
```bash
npm install
npm run dev
```

## Build for Static Hosting (Vercel / Netlify / GitHub Pages)
```bash
npm run build
```
Deploy the `dist/` folder directly so anyone on mobile or desktop can open it instantly.
