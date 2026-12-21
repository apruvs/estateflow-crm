# PropLedger CRM

A modern, production-ready Real Estate Broker & Property Lead CRM. Built with Next.js, React 19, TypeScript, and Tailwind CSS.

## Features
- Property inventory management
- Buyer/Tenant mandates & reverse auto-matching
- Site-visit logistics & scheduling
- Multi-party brokerage accounting (PropLedger)
- Commission pipeline & payout exports
- Operations workspace: matching, scoring, lifecycle, negotiation desk, brokerage ledger, finance/exports
- All data is in-memory (mock) and/or localStorage—no backend or real API keys required

## Setup
1. **Install dependencies:**
   ```sh
   npm install
   ```
2. **Run in development:**
   ```sh
   npm run dev
   ```
3. **Production build:**
   ```sh
   npm run build && npm start
   ```
4. **Lint & typecheck:**
   ```sh
   npm run lint
   # (typecheck runs automatically on build)
   ```

## Security & Data
- No secrets, API keys, or credentials are present in this repo.
- All data is mock/in-memory or stored in browser localStorage.
- Safe for public GitHub release.

---

© 2026 PropLedger CRM. MIT License.