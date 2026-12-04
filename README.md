# GSA Certify – Google Student Ambassador Certificate Generator

A clean, fast, mobile-responsive **React + Vite + Tailwind CSS** web application built with colorful Google Material Design styling (`#4285F4`, `#EA4335`, `#FBBC05`, `#34A853`) and a clickable **Dark / White Mode** toggle for generating official Google Student Ambassador certificates in both **Individual** and **Bulk (ZIP)** modes.

---

## Features

- **3 Pre-Loaded Official Certificate Templates** (configured in `src/utils/certificateConfig.js` and `public/templates/`):
  1. **November Task 3: Product Understanding** *(Certificate of Participation – Participation Only)*
  2. **November Task 1: Game On Gemini** *(Certificate of Participation)*
  3. **November Task 1: Top Game Creator** *(Winner)*
- **Individual & Bulk Generation Modes**:
  - **Individual Mode**: Real-time HTML5 Canvas preview with Title Case auto-formatting, smart font auto-scaling for long names, and instant **PDF** (`[Participant_Name]_GSA_Certificate.pdf`) or **PNG** download.
  - **Bulk Mode (ZIP)**: Upload `.csv`, `.xlsx`, or `.xls` files (with Sample CSV download) or paste participant names line-by-line, apply a shared Issue Date & Ambassador Signature, and export all certificates in one click as **Bulk PDFs (ZIP)** or **Bulk PNGs (ZIP)**.
- **Typed Handwritten Signatures**: Renders the Ambassador Signature in realistic cursive Google Fonts (*Great Vibes*, *Alex Brush*, *Dancing Script*) alongside `GoogleSans-Bold` certificate typography.
- **Google Material UI & Dark/White Mode**: Responsive across mobile, tablet, and desktop with a persistent Dark/White Mode toggle.
- **Real-Time Global Counters**: Displays **Total Visits** and **Certificates Generated** using **Firebase Firestore** (via `VITE_FIREBASE_*` environment variables) with automatic `localStorage` fallback.

---

## Tech Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS v4, Lucide React
- **Certificate Rendering & Export**: HTML5 Canvas, `jsPDF`, `JSZip`, `PapaParse`, `SheetJS (xlsx)`
- **Global Analytics**: Firebase Firestore

---

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5174` in your browser.

---

## Deploy on Vercel with Global Live Counters

1. Import **`Nitesh0986/kredify-goal`** on [Vercel](https://vercel.com/new) (Framework Preset: **Vite**, Output Directory: `dist`).
2. Create a Firebase project and enable **Cloud Firestore** with these rules:
   ```text
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /gsa_certify/stats {
         allow read, write: if true;
       }
       match /gsa_certify_records/{id} {
         allow read, create: if true;
       }
     }
   }
   ```
3. Add the following **Environment Variables** in Vercel (`Settings → Environment Variables`) from your Firebase Web App config (see `.env.example`):
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
4. Click **Deploy** (or **Redeploy** after adding variables).

---

## Author

Built with ❤️ by **Nitesh Barnwal**, Google Student Ambassador  
- **LinkedIn**: [nitesh-barnwal-0777b4314](https://www.linkedin.com/in/nitesh-barnwal-0777b4314)
- **GitHub**: [Nitesh0986](https://github.com/Nitesh0986)
