# Krikbuzz Live 🏏

A real-time cricket scores dashboard built with **Next.js**, **React**, **Express**, **Socket.IO**, and the **CricketData.org API**.

Krikbuzz Live brings live match information, upcoming fixtures, recent results, and live-style commentary together in a dark-themed dashboard.

## Features

- **Live Matches** – view current match scores, overs, and match status.
- **Upcoming Matches** – browse scheduled fixtures and match dates.
- **Recent Results** – view completed matches, scores, and result summaries.
- **Live Commentary** – display ball-by-ball style updates through Socket.IO.
- **Backend API** – Express endpoints for health checks and cricket data.
- **Automatic refresh** – the dashboard periodically refreshes cricket match data.

> Cricket data availability and update frequency depend on the CricketData.org API plan and the provider's response. Socket.IO commentary currently includes a simulated demo feed; it should not be treated as official ball-by-ball commentary.

## Tech Stack

**Frontend**
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Socket.IO Client

**Backend**
- Node.js
- Express 5
- TypeScript
- Socket.IO
- CricketData.org API

## Project Structure

```text
krikbuzz-live/
├── backend/
│   ├── src/
│   │   └── server.ts
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   └── app/
│   │       ├── page.tsx
│   │       ├── layout.tsx
│   │       └── globals.css
│   ├── package.json
│   └── ...
├── .gitignore
├── package.json
└── package-lock.json
```

## Prerequisites

- Node.js (LTS recommended)
- npm
- A CricketData.org API key for API-backed cricket data

## Getting Started

Clone the repository:

```bash
git clone https://github.com/YEAGERIST20/krikbuzz-live.git
cd krikbuzz-live
```

### 1. Configure the backend

Install backend dependencies:

```bash
cd backend
npm install
```

Create a file named `.env` inside the `backend` directory:

```env
PORT=5000
FRONTEND_URL=http://localhost:3000
CRICKET_API_KEY=your_cricketdata_api_key
```

Replace `your_cricketdata_api_key` with your own API key. Keep this value private. **Do not commit or share your `.env` file.**

Start the backend development server:

```bash
npm run dev
```

The backend runs at `http://localhost:5000`.

Health check: `http://localhost:5000/api/health`

### 2. Start the frontend

Open a second terminal at the project root and run:

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Backend Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check backend availability |
| GET | `/api/cricket/test` | Test the CricketData.org current matches endpoint |
| GET | `/api/cricket/live-test` | Retrieve live cricket score data |

## Available Scripts

Run these commands from the relevant folder.

**Backend (`backend/`)**

| Command | Description |
| --- | --- |
| `npm run dev` | Start the backend in development mode |
| `npm run build` | Compile TypeScript |
| `npm start` | Run the compiled backend |

**Frontend (`frontend/`)**

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the frontend for production |
| `npm start` | Start the production server |
| `npm run lint` | Run ESLint |

## Environment Variables

| Variable | Description | Local value |
| --- | --- | --- |
| `PORT` | Backend server port | `5000` |
| `FRONTEND_URL` | Allowed frontend origin for CORS and Socket.IO | `http://localhost:3000` |
| `CRICKET_API_KEY` | Private CricketData.org API key | Set your own key |

Never put API keys in frontend code or commit them to Git.

## Notes

- The frontend's local API requests expect the backend at `http://localhost:5000`.
- The backend includes a simulated Socket.IO score/commentary feed for demonstration. It is separate from the CricketData.org match data.
- For public deployment, deploy the frontend and backend, configure the production frontend origin in `FRONTEND_URL`, and update the frontend API URL to point to the deployed backend. Configure secrets through the hosting provider's environment-variable settings.

## Repository

[https://github.com/YEAGERIST20/krikbuzz-live](https://github.com/YEAGERIST20/krikbuzz-live)
