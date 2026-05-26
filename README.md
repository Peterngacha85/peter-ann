# Ann & Peter Love Tracker

A MERN-style app with React frontend and Express backend for tracking relationship milestones and uploading memories online.

## Features

- React + Vite frontend under `client/`
- Express + MongoDB backend under `server/`
- Image uploads saved through Cloudinary
- Relationship milestone dates persisted in MongoDB
- Online gallery viewable by anyone with the link

## Local setup

1. Install dependencies from the root:

```bash
npm install
npm install --prefix client
npm install --prefix server
```

2. Configure `server/.env` with your MongoDB and Cloudinary values.

3. Run both frontend and backend together:

```bash
npm run dev
```

4. Open the frontend at `http://localhost:3000`.

## Notes

- The backend serves API routes on `http://localhost:4000`.
- The client proxies `/api` requests to the server via Vite.
- Do not commit `.env` since it contains sensitive credentials.

## Project layout

- `client/` — Vite React frontend
- `server/` — Express backend with MongoDB and Cloudinary support
- `.gitignore` — ignores `node_modules`, `.env`, and build folders
