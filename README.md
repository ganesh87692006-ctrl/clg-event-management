# College Event Management System (clg-event-management)

Full MERN-style project — HTML/CSS/JS frontend + Node.js/Express backend + MongoDB database.
No AI tool venaam, idha unga computer la run panna mudiyum, fully free.

## Features
- Student register/login, Admin register/login (JWT auth, password hashed with bcrypt)
- Admin: create, view, delete events
- Student: view all events, register/cancel registration, see "My Registrations"
- Admin: view list of students registered for each event
- Seats available count auto-updates on registration/cancellation

## Folder Structure
```
clg-event-management/
├── backend/          → Node.js + Express + MongoDB API
│   ├── models/        (User, Event, Registration)
│   ├── routes/         (auth, events, registrations)
│   ├── middleware/    (JWT auth check)
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/         → Plain HTML/CSS/JS (no framework, no build step)
    ├── index.html    (login/register)
    ├── dashboard.html (student view)
    ├── admin.html     (admin view)
    ├── css/style.css
    └── js/ (api.js, auth.js, dashboard.js, admin.js)
```

## Setup Steps

### 1. Install MongoDB
- Local: install MongoDB Community Server, run it (default: `mongodb://127.0.0.1:27017`)
- OR use free MongoDB Atlas cloud (atlas.mongodb.com) → create a free cluster → copy connection string

### 2. Backend Setup
```bash
cd backend
npm install
```
- Rename `.env.example` to `.env`
- Open `.env` and set your `MONGO_URI` and any random string for `JWT_SECRET`

Run the server:
```bash
npm start
```
Backend runs on **http://localhost:5000**

You should see: `MongoDB connected` and `Server running on http://localhost:5000`

### 3. Frontend Setup
No install needed — plain HTML/CSS/JS.
- Just open `frontend/index.html` directly in your browser
- OR (recommended) use VS Code's "Live Server" extension → right-click `index.html` → "Open with Live Server"

If your backend runs on a different port, update `API_BASE` in `frontend/js/api.js`.

### 4. Using the app
1. Register an account with role = "Admin" first → login → add some events
2. Register a second account with role = "Student" → login → see events → register for one
3. Go back to Admin panel → "View Registrations" on that event → see the student listed

## Notes for your project report / viva
- Frontend: HTML, CSS, Vanilla JavaScript (fetch API for HTTP calls)
- Backend: Node.js, Express.js (REST API)
- Database: MongoDB with Mongoose ODM
- Auth: JWT (JSON Web Token) + bcrypt password hashing
- Architecture: 3-tier (Presentation → Application/API → Database)

## Possible extensions (if you want to add more later)
- Event poster image upload
- Email notification on registration
- QR-code based attendance for events
- Certificate auto-generation for attended events
