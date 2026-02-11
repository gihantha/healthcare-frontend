# Government Hospital Management Frontend

React + TypeScript frontend for the QR-based government hospital management system, backed by the provided `swagger.json` API.

## Tech stack

- React 18, TypeScript, Vite
- React Router v6
- Axios
- Tailwind CSS
- React Hook Form + Zod
- React Query (configured, used where helpful)
- `react-qr-scanner` for QR workflows

## Getting started

1. Install dependencies:

```bash
npm install
```

2. Configure environment:

- Copy `.env.example` to `.env.local` and set:

```bash
VITE_API_BASE_URL=http://localhost:3000
```

3. Run the dev server:

```bash
npm run dev
```

4. Regenerate API types (if `swagger.json` changes):

```bash
npm run generate:api
```

## Main flows

- First-time setup: `GET /setup/check` then `POST /auth/create-user` (ADMIN only)
- Login: `POST /auth/login` with NIC + password, JWT stored in `localStorage`
- Nurse / Moderator:
  - Search / register patients: `/patient/search`, `/patient/register`
  - Create visit + QR: `/visit/create`
- Doctor:
  - Scan QR or paste token: `/doctor/visit/current`, `/doctor/history`
  - Add diagnosis + prescriptions: `/doctor/add-record`
- Pharmacy:
  - Scan QR or use prescription ID: `/pharmacy/prescription/qr`, `/pharmacy/prescription/{id}`
  - Issue medicines & close visit: `/pharmacy/prescription/qr/issue` or `/pharmacy/prescription/{id}/issue`
- Admin:
  - Create users: `/auth/create-user`
  - View audit logs: `/audit/logs`

