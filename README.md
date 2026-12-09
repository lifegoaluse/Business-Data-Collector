# Business Data Collector

A standalone, production-ready web application for universal business data collection, intelligent form management, luxury mobile-first respondent portals, administrative review, JSON schema mapping, and multi-format exports (JSON, Excel, CSV, PDF, ZIP).

## Key Features
- **Administrator Workspace**: Collapsible, searchable sidebar with Dashboard (clickable KPI cards), Companies & Clients, Forms, 3-Panel Visual Form Builder, 14+ Form Templates (including a complete 17-section Engineering & Manufacturing template), Collection Requests, Shared Links (WhatsApp, Email, QR Code), Submissions, Field-level Review & Approval, Correction Requests, Missing Information Engine, JSON Schema Mapping Engine, and Export Center.
- **Luxury Mobile-First Respondent Portal**: Dark obsidian & champagne-gold industrial UI at `/f/:slug`, `/invite/:token`, and `/resume/:token` with compact mobile header, 3-dot answer-status menu, auto-saving drafts, file uploads, repeatable product/machinery entries, and Review & Submit.
- **Database & Hosting**: Works out-of-the-box in Demo Mode (`localStorage`), or syncs cross-device submissions to **Supabase** (`supabase_schema.sql`) or **Firebase** (`firestore.rules`, `storage.rules`).

## Standalone Folder
This folder (`business-data-collector`) is 100% independent of any parent project. You can move or copy it anywhere (for example, `C:\Users\Siddhant Naik\Downloads\business-data-collector`) and run:

```bash
npm install
npm run dev
```

## Supabase Setup (Free Cross-Device Sync)
1. Create a free project at [https://supabase.com](https://supabase.com).
2. Run [supabase_schema.sql](./supabase_schema.sql) in **Supabase Dashboard → SQL Editor → New Query**.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` or Render Environment.

## Render Deployment
- **Build Command**: `npm install && npm run build`
- **Start Command** (Web Service): `npx vite preview --host 0.0.0.0 --port $PORT`
- **Publish Directory** (Static Site): `dist`

## Documentation
- [Setup Guide](./docs/SETUP.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)
- [User Guide](./docs/USER_GUIDE.md)
- [API & CMS Integration](./docs/API_DOCUMENTATION.md)
- [Security Architecture](./docs/SECURITY.md)
- [Implementation Tracker](./docs/IMPLEMENTATION_TRACKER.md)

## Testing & Build
```bash
npm run test
npm run build
```
