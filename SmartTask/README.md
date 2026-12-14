# SmartTask – AI-Powered Student Task Manager

A beginner-friendly MERN mini-project:
- React + Vite frontend
- Node.js + Express REST API
- MongoDB Atlas + Mongoose
- JWT authentication + bcrypt password hashing
- Task CRUD, search, priority/status filters, dashboard stats
- Optional Gemini-powered daily study plan

## 1. Requirements
Install Node.js (LTS), VS Code, and Git. Create a free MongoDB Atlas database.

## 2. Backend setup
Open a terminal:
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and fill in your MongoDB URI and a long JWT secret.
```bash
npm run dev
```
Backend runs at http://localhost:5000

## 3. Frontend setup
Open a second terminal:
```bash
cd frontend
npm install
```
Copy `.env.example` to `.env`.
```bash
npm run dev
```
Open the URL shown by Vite (normally http://localhost:5173).

## 4. MongoDB Atlas
1. Create a free cluster and database user.
2. In Network Access, allow your development IP.
3. Copy the Node.js connection string.
4. Replace `<password>` with your database user's password.
5. Put it in `backend/.env` as `MONGO_URI`.

## 5. Optional Gemini AI
Add your Gemini API key to `backend/.env` as `GEMINI_API_KEY`.
Without a key, the app returns a simple rule-based study plan, so the project still works.

## 6. Test flow
1. Register an account.
2. Add a task with title, category, due date and priority.
3. Edit, complete, search and delete tasks.
4. Open the AI Study Plan section to generate a plan.

## API endpoints
- POST `/api/auth/register`
- POST `/api/auth/login`
- GET `/api/auth/me`
- GET `/api/tasks`
- POST `/api/tasks`
- PUT `/api/tasks/:id`
- DELETE `/api/tasks/:id`
- POST `/api/ai/study-plan`

All task routes require `Authorization: Bearer <token>`.

## Notes
This is an educational starter project. Before production use, add stronger validation,
rate limiting, HTTPS, secure deployment secrets, password reset, and automated tests.
Never commit `.env` files or API keys.
