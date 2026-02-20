# 🩺 MediMyst — Full Stack Medicine Recommendation System

Converted from Next.js → React (Vite) by Claude.

## Project Structure

```
medimyst/
├── public/
│   └── medicalrecords.csv      ← your CSV data file (served statically)
├── src/
│   ├── main.tsx                ← app entry point (replaces Next.js _app)
│   ├── App.tsx                 ← root component
│   ├── MedicineRecommender.tsx ← main page (converted from page.tsx)
│   └── index.css               ← global styles + animations
├── index.html                  ← HTML shell (replaces Next.js _document)
├── vite.config.ts              ← replaces next.config.js
├── tsconfig.json
└── package.json
```

## What Changed (Next.js → React/Vite)

| Next.js | React + Vite |
|---------|-------------|
| `"use client"` directive | Removed — not needed |
| `pages/page.tsx` | `src/MedicineRecommender.tsx` |
| `pages/_app.tsx` | `src/main.tsx` + `src/App.tsx` |
| `pages/_document.tsx` | `index.html` |
| `next.config.js` | `vite.config.ts` |
| `/public/` static files | `/public/` — same convention ✅ |
| Injecting CSS via `useEffect` | Moved to `src/index.css` |
| `next/link`, `next/image` | Standard HTML / `<img>` tags |

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Start development server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173)

### 3. Build for production
```bash
npm run build
npm run preview
```

## Notes

- The `medicalrecords.csv` file must stay in the `/public/` folder so it can be fetched at `/medicalrecords.csv` at runtime — same as in Next.js.
- Tailwind CSS is loaded via CDN in `index.html`. For production, install Tailwind as a PostCSS plugin instead.
- The Anthropic API is called directly from the browser. For production, move API calls to a backend server to protect your API key.
