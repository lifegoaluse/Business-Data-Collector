# Setup Guide

## Prerequisites
- **Node.js** 20+
- **npm** 10+

## Local Development
1. Move or open the standalone `business-data-collector` folder anywhere (e.g. `C:\Users\Siddhant Naik\Downloads\business-data-collector`).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open:
   - **Admin Dashboard**: http://localhost:5173/admin/dashboard
   - **Public Engineering Form**: http://localhost:5173/f/engineering-company-profile

## Connecting Supabase (Free Cross-Device Sync)
1. Create a free project at [Supabase](https://supabase.com).
2. Run [`supabase_schema.sql`](./supabase_schema.sql) in **Supabase Dashboard → SQL Editor → New Query**.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env`.
