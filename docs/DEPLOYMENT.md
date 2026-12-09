# Deployment Guide

## Option 1: Render (Recommended — Free Tier)
1. Push `business-data-collector` to GitHub.
2. In [Render Dashboard](https://dashboard.render.com), create a **Web Service** (or **Static Site**):
   - **Build Command**: `npm install && npm run build`
   - **Start Command** (Web Service): `npx vite preview --host 0.0.0.0 --port $PORT`
   - **Publish Directory** (Static Site): `dist`
3. Add Environment Variables in Render:
   - `VITE_DEMO_MODE=false`
   - `VITE_SUPABASE_URL=<your-supabase-url>`
   - `VITE_SUPABASE_ANON_KEY=<your-supabase-anon-key>`

## Option 2: Firebase Hosting
1. Create a **separate, dedicated Firebase project** (do not reuse any existing production CMS database).
2. Enable **Firebase Authentication**, **Cloud Firestore**, **Firebase Storage**, and **Firebase Hosting**.
3. Deploy rules and hosting:
   ```bash
   npx firebase deploy --only firestore:rules,firestore:indexes,storage
   npm run build
   npx firebase deploy --only hosting
   ```
