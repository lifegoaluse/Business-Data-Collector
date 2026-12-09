# Business Data Collector

A standalone, production-ready web application for universal business data collection, intelligent form management, respondent portals, administrative review, JSON schema mapping, and multi-format exports (JSON, Excel, CSV, PDF, ZIP).

## Key Features
- **Administrator Workspace**: Collapsible, searchable sidebar with Dashboard, Companies & Clients, Forms, 3-Panel Visual Form Builder, 14+ Form Templates (including a complete 17-section Engineering & Manufacturing template), Collection Requests, Shared Links (WhatsApp, Email, QR Code), Submissions, Field-level Review & Approval, Correction Requests, Missing Information Engine, JSON Schema Mapping Engine, and Export Center.
- **Respondent Portal**: Mobile-first, multi-step form experience with auto-saving drafts, resume later, file uploads, and review & declaration.
- **Security & Isolation**: Workspace-isolated Firestore & Storage security rules, cryptographically random invitation tokens, formula-injection-safe spreadsheets, and ZIP path-traversal protection.

## Quick Start
```bash
npm install
cp .env.example .env
npm run dev
```

## Testing & Build
```bash
npm run test
npm run build
```
