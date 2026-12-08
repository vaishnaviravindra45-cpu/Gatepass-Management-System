# GatePass – Visitor Management System

A full-stack campus visitor-management demo built with React, Vite, Node.js, Express, and MongoDB.

## Features

- Admin/Staff account registration and login
- JWT-based authentication
- Visitor registration and visitor records
- Edit and delete visitor records
- Visitor check-in and check-out
- Search/filter visitor records
- CSV export
- MongoDB persistence

> **Demo security warning:** The current registration screen allows a user to choose the Admin or Staff role. Do not use this setup for a real institution or real personal data. Before production use, restrict Admin account creation and review authorization, validation, privacy, and security controls.

## Project structure

```text
GatePass_Full/
├── src/                    # React frontend source
│   ├── App.jsx
│   ├── api.js
│   ├── main.jsx
│   └── style.css
├── server/                 # Express backend
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .env.example            # Frontend environment template
├── .gitignore
├── index.html
├── package.json
└── vite.config.js
```

## Requirements

- Node.js 18 or newer (use a current LTS release)
- MongoDB Community Server running locally, or a MongoDB Atlas cluster
- npm

## Run locally

### 1. Configure and start the backend

Open a terminal in the project root and run:

```bash
cd server
npm install
```

Copy `server/.env.example` to `server/.env` and set your own values:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/gatepass
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

For MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string. Keep `server/.env` private; never commit it to GitHub.

Start the backend:

```bash
npm run dev
```

Backend health check: <http://localhost:5000/api/health>

Expected response:

```json
{"status":"ok","service":"GatePass API"}
```

### 2. Configure and start the frontend

Open a second terminal in the project root (not inside `server`) and run:

```bash
npm install
```

Copy the root `.env.example` to `.env`:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL printed by Vite (commonly <http://localhost:5173>). If Vite selects another port because 5173 is busy, use the URL printed in the terminal and update the backend `CLIENT_URL` to that frontend origin.

## GitHub: what to commit

Upload/commit the project folders and source/configuration files, including both `package.json` files, `package-lock.json` files if generated, `.gitignore`, and the `.env.example` templates.

Do **not** upload:

- `.env` or `server/.env`
- `node_modules/` or `server/node_modules/`
- `dist/`
- database credentials, JWT secrets, or other private keys

The `.gitignore` files exclude the main local environment files and generated dependency/build folders. Check `git status` before pushing to ensure no secrets are staged.

## Deployment overview

### MongoDB Atlas

1. Create an Atlas cluster and a database user.
2. Configure Atlas network access to allow connections from your backend host. Prefer restricting access where possible.
3. Copy the Atlas connection string and set it as `MONGO_URI` in the backend hosting provider. Do not put this value in frontend variables or GitHub.

### Backend (Render or another Node.js host)

Deploy the `server` directory as a Node web service:

- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`

Set these backend environment variables in the hosting dashboard:

- `MONGO_URI`: your Atlas connection string
- `JWT_SECRET`: a long, random secret
- `CLIENT_URL`: your deployed frontend origin (for example, `https://your-app.vercel.app`)

The server reads the hosting provider's `PORT` environment variable automatically, with `5000` as a local fallback.

After deployment, test `https://YOUR-BACKEND-HOST/api/health`.

### Frontend (Vercel or another static/Vite host)

Deploy the repository's frontend root:

- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`

Set this frontend environment variable in the hosting dashboard:

- `VITE_API_URL`: your deployed backend base URL, without an API route suffix (for example, `https://your-backend.onrender.com`)

Redeploy the frontend after setting/changing the environment variable. Also ensure the backend's `CLIENT_URL` exactly matches the deployed frontend origin.

## API endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/profile`
- `GET /api/visitors`
- `POST /api/visitors`
- `GET /api/visitors/:id`
- `PUT /api/visitors/:id`
- `DELETE /api/visitors/:id`
- `PATCH /api/visitors/:id/checkin`
- `PATCH /api/visitors/:id/checkout`

## Testing checklist

- Register a test account and log in.
- Try invalid and missing form values.
- Create a visitor and confirm it appears in the visitor list.
- Confirm the visitor document appears in MongoDB.
- Test search/filter, edit, delete, check-in, check-out, and CSV export.
- Test an incorrect password and unauthenticated access to protected routes.
- Repeat the tests against the deployed frontend, backend, and Atlas database.

## Notes

This repository is a student/demo starter. Review the code and test all flows before presenting or deploying it. Do not enter real visitor personal information into a public demo.
