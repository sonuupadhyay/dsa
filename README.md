# NSC — Multi-Lender DSA Customer Platform

**Company:** Namah Siddham Corporation Private Limited (Bhopal, Madhya Pradesh, India)  
**Stack:** MERN + TypeScript (`server/`: Express + Mongoose + Zod + JWT/Refresh Rotation; `client/`: React + Vite + Tailwind + TanStack Query + Zustand + RHF + Zod)

## Current Status
- **Phase 1 Complete:** Project Architecture, Core Mongoose Models (11 collections), Customer Registration, Password & OTP Authentication, Rotating HttpOnly Refresh Sessions with Reuse Detection, Active Device Management, Login History, Profile Management (Personal, Employment, Financial + Weighted Completion %), and Consent Audit Management.
- **Upcoming:** Phase 2 (Public Website + Dynamic Loan Products & Legal Pages), Phases 3–9.

## Quick Setup (Hindi / Hinglish)

1. **MongoDB chalu hona chahiye** (local `mongodb://127.0.0.1:27017`).
2. **Backend chalane ke liye:**
   ```powershell
   cd d:\projectdsa\server
   npm install
   npm run dev
   ```
   Backend `http://localhost:5000` par chalega.  
   Health check: `http://localhost:5000/api/health`  
   OpenAPI JSON: `http://localhost:5000/api/docs.json`
3. **Frontend chalane ke liye (dusre terminal mein):**
   ```powershell
   cd d:\projectdsa\client
   npm install
   npm run dev
   ```
   Frontend `http://localhost:5173` par khulega.
4. **Tests chalane ke liye:**
   ```powershell
   cd d:\projectdsa\server
   npm test
   ```
5. **Production build verify karne ke liye:**
   ```powershell
   cd d:\projectdsa\server; npm run build
   cd d:\projectdsa\client; npm run build
   ```

## OTP Notes
- Development mein `.env.development` ke andar `OTP_PROVIDER=local_log` set hai — OTP backend terminal console par print hota hai (`[NSC DEV OTP]`). Yeh mode production mein **automatically blocked** hai.
- Production ke liye `OTP_PROVIDER=smtp` (Email) ya `OTP_PROVIDER=webhook` (SMS gateway) configure karna zaroori hai.
