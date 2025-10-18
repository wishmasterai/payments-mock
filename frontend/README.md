# Payments Mock - Frontend

React + TypeScript + Vite application for managing payments and payouts.

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Setup environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` if needed:

```env
# Backend port (default 4000)
VITE_BACKEND_PORT=4000
```

### 3. Start dev server

```bash
npm run dev
```

The application will be available at: **http://localhost:5173**

## Available Commands

- `npm run dev` - start dev server with hot reload
- `npm run build` - build for production
- `npm run preview` - preview production build
- `npm run lint` - lint code with ESLint

## Project Structure

```
src/
├── api.ts              # API client for backend requests
├── types.ts            # TypeScript types
├── context/            # React contexts
├── pages/              # Application pages
│   ├── ConfigPage.tsx      # Fee configuration (A, B, D)
│   ├── MerchantsPage.tsx   # Merchants management
│   ├── PaymentsPage.tsx    # Payments management
│   └── PayoutsPage.tsx     # Payouts management
└── App.tsx             # Main component with routing
```

## Requirements

- Node.js 18+
- Running backend on port 4000 (or other port specified in `.env`)

## Configuration

The application uses Vite proxy to forward `/api/*` requests to the backend server. Backend port is configured via `VITE_BACKEND_PORT` environment variable in `.env` file.
