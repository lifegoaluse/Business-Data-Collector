# Deployment Guide

1. Create a **separate, dedicated Firebase project** (do not reuse any existing production CMS database).
2. Enable **Firebase Authentication** (Email/Password), **Cloud Firestore**, **Firebase Storage**, and **Firebase Hosting**.
3. Deploy security rules and indexes:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```
4. Build the production bundle:
   ```bash
   npm run build
   ```
5. Deploy to Firebase Hosting:
   ```bash
   firebase deploy --only hosting
   ```
6. Note: Firebase Storage and Cloud Functions require the Blaze (pay-as-you-go) plan in production.
