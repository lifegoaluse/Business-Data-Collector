# Setup Guide

## Prerequisites
- Node.js 20+
- npm 10+
- Firebase CLI (`npm install -g firebase-tools`) for Firebase Hosting, Firestore, Storage, and Emulators.

## Local Development
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env`.
3. By default, `VITE_DEMO_MODE=true` enables the local demonstration workspace with persistent `localStorage`.
4. To connect a dedicated Firebase project, set `VITE_DEMO_MODE=false` and fill in your `VITE_FIREBASE_*` keys.
5. Start the dev server: `npm run dev`
