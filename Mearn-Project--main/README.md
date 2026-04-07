# Resume Refiner (MERN Monorepo)

A full-stack app that improves resume text using AI suggestions.

## Tech Stack

- Frontend: React + Vite + TypeScript
- Backend: Node.js + Express + TypeScript
- Workspace tooling: npm workspaces

## Project Structure

- `client/` - React frontend
- `server/` - Express API

## Prerequisites

- Node.js 18+
- npm 9+

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables:

```bash
cp server/.env.example server/.env
```

Then update `server/.env` with your own API key values.

## Run Locally

Start frontend and backend together from the project root:

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8787`
- Health check: `http://localhost:8787/api/health`

## Available Scripts (Root)

- `npm run dev` - Run client and server in development mode
- `npm run build` - Build client and server
- `npm run start` - Start the built backend (`server/dist/index.js`)

## Backend Environment Variables

In `server/.env`:

- `GEMINI_API_KEY` - Your Gemini API key (required)
- `GEMINI_MODEL` - Model name (default: `gemini-2.5-flash`)
- `PORT` - API port (default: `8787`)

## Main API Endpoint

- `POST /api/improve-resume`

Request body:

```json
{
  "resumeText": "Your resume text here"
}
```
