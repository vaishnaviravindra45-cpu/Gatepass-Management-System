# GatePass Full Stack

A React + Vite frontend and Node.js/Express/MongoDB backend for a demo visitor-management system.

## Requirements
- Node.js 18 or newer
- MongoDB Community Server locally OR a MongoDB Atlas cluster
- VS Code

## 1. Configure backend
Open a terminal in the project root:
```bash
cd server
npm install
```
Copy `server/.env.example` to `server/.env` and set:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/gatepass
JWT_SECRET=use_a_long_random_secret_here
CLIENT_URL=http://localhost:5173
```
For Atlas, replace MONGO_URI with your Atlas connection string.

Start backend:
```bash
npm run dev
```
Health check: http://localhost:5000/api/health

## 2. Configure frontend
Open a second terminal at the project root:
```bash
npm install
```
Copy `.env.example` to `.env`. Keep:
```env
VITE_API_URL=http://localhost:5000
```
Start frontend:
```bash
npm run dev
```
Open the Vite URL shown in the terminal, normally http://localhost:5173.

## 3. Use the app
- Open Register and create an Admin or Staff account.
- Sign in with that account.
- Register, edit, check-in, check-out, search, filter and export visitors.
- Visitor records and user accounts are stored in MongoDB.

## 4. Deployment overview
1. Create a MongoDB Atlas cluster and database user. Allow network access from your backend host (for a quick demo, `0.0.0.0/0` works but is broader than ideal; use secure credentials).
2. Push the project to GitHub. Never commit `.env` files.
3. Deploy the `server` directory as a Render Web Service:
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL)
4. Deploy the repository on Vercel:
   - Framework: Vite
   - Build: `npm run build`
   - Output: `dist`
   - Environment: `VITE_API_URL` = your Render service URL
5. Redeploy frontend after setting environment variables.

## Important security note
This is a learning/demo starter. Public self-registration currently lets a registrant choose Admin or Staff. Before real use, disable public Admin registration and create Admin accounts through a controlled process. Add stricter role permissions, validation, rate limiting, audit logging, and privacy controls before handling real visitor information. Do not use real sensitive personal data in a classroom demo.

## API routes
- POST `/api/auth/register`
- POST `/api/auth/login`
- GET `/api/auth/profile`
- GET/POST `/api/visitors`
- GET/PUT/DELETE `/api/visitors/:id`
- PATCH `/api/visitors/:id/checkin`
- PATCH `/api/visitors/:id/checkout`
