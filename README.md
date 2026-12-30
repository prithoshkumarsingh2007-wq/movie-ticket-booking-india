# 🎬 CineBook India — Online Movie Ticket Booking System

A complete online movie ticket booking system for **every location in India** — choose from 76 cities across all states & UTs, pick a movie, theatre, date and showtime, select your seats, and get an instant ticket with a QR-style code.

> **Demo project:** theatres, movies and payments are simulated for learning. No real tickets are sold and no real money is charged.

## ✨ Features

- **Login first (v2)** — opening the site shows a Sign in / Create account screen before anything else; see [Login & Accounts](#-login--accounts) below
- **All-India location selector** — searchable list of 76 cities grouped by state/UT (Madurai, Chennai, Bengaluru, Hyderabad, Mumbai, Delhi, Kolkata, Pune, Kochi and many more)
- **12 movies** in Tamil, Hindi, Telugu, Malayalam, Kannada & English with ratings, duration, genre and language filter + search
- **Theatres & showtimes** — PVR, INOX, Cinepolis and local theatres generated for the selected city, next 7 days, 5 showtimes a day
- **Seat selection** — screen layout, rows A–J, Silver / Gold / Platinum pricing, booked seats, up to 10 seats per booking
- **Price breakup** — ticket subtotal + convenience fee + GST
- **Booking flow** — name / phone / email validation, demo payment (UPI / Card / NetBanking), instant confirmation
- **Digital ticket** — booking ID + QR-style code with movie, theatre, date, time, seats and total
- **My Bookings** — saved in `localStorage`, view tickets, cancel booking (seats are released)
- **Offers section**, mobile-first responsive design, no external dependencies (Google Fonts with system fallback)

## 🔐 Login & Accounts

- **Login first:** with no active session, the site opens on the CineBook India login screen — **Sign in** / **Create account** tabs, name (when creating), email or username, password with Show/Hide, and **Remember me**.
- **Sessions:** Remember me keeps you signed in for **30 days**; without it, the session lasts **12 hours**. **Log out** is in the header, next to your name greeting.
- **Password safety:** passwords are never stored in plain text — only a per-account salted SHA-256 hash (`SHA-256(salt + password)`, via Web Crypto) is saved.
- **Per-account privacy:** bookings and your selected city are stored per account, so **My Bookings** only ever shows your own tickets. The booking form is prefilled with your account name and email.
- **Migration:** the first account created on a device inherits any bookings/city saved before login existed, and the old shared copies are then cleared — nothing is lost, and later accounts start fresh.
- **Honest note:** accounts are saved **on this device/browser only** (`localStorage`) — there is no server sync yet, so signing in on another phone/browser will not show the same account or bookings.

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, Vanilla JavaScript (single file, `localStorage`) |
| Backend | Node.js (plain `http`, zero dependencies) |
| Hosting (free) | Vercel (frontend) + Render (backend) |

## 📁 Project Structure

```
movie-ticket-booking-india/
├── frontend/
│   ├── index.html      # Complete booking app (single file)
│   └── vercel.json     # Vercel routing
├── backend/
│   ├── server.js       # REST API (no dependencies)
│   └── package.json
├── render.yaml         # Render free-tier blueprint
├── .gitignore
└── README.md
```

## ▶️ Run Locally

**Frontend** — just open the file, or serve it:

```bash
cd frontend
python3 -m http.server 5500
# open http://localhost:5500
```

**Backend:**

```bash
cd backend
node server.js
# API at http://localhost:3000
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Service health check |
| GET | `/api/cities` | All 76 cities with states |
| GET | `/api/movies` | Movie list (`?language=Tamil` to filter) |
| GET | `/api/shows?city=Madurai&movie=m1` | Theatres & showtimes for a city/movie |
| POST | `/api/bookings` | Create a booking (validated, returns booking ID) |
| GET | `/api/bookings/:id` | Fetch a booking by ID |

Example booking request:

```bash
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{"name":"Prithosh Kumar","phone":"9876543210","email":"prithosh@example.com","city":"Madurai","movie":"Veera: The Last Warrior","theatre":"PVR Cinemas, Madurai Central Mall","date":"Thu, 1 Jan","time":"07:30 PM","seats":["F5","F6"],"total":499}'
```

## 🚀 Deploy Free (Vercel + Render)

1. Push this repo to GitHub.
2. **Frontend:** [vercel.com](https://vercel.com) → Add New Project → import the repo → set **Root Directory** to `frontend` → Deploy. You get a free `*.vercel.app` link.
3. **Backend:** [render.com](https://render.com) → New → Blueprint → connect the repo (it reads `render.yaml`) → Deploy on the **Free** plan. Health check: `/health`.

No billing or payment method is needed for either free tier.

## 📝 Notes

- Accounts, sessions and bookings are stored in the browser (`localStorage`/`sessionStorage`) in the frontend, isolated per account and in memory in the backend demo API — restarting the backend clears its bookings.
- Seat availability is generated deterministically per show, plus real user bookings/cancellations on the same device.
- Payment is a **mock checkout** for demonstration only.

Made with ❤️ in India by **Prithosh**.
