# SlotSwapper

A peer-to-peer time-slot swapping application that allows users to mark busy calendar events as swappable, discover other users' available slots, and exchange them through a request/accept workflow.

## Overview & Design Choices

**Tech Stack:**
- **Backend**: Node.js (Express), Sequelize ORM, SQLite (for local setup), JWT authentication
- **Frontend**: React (Vite) with Material UI (MUI) for a clean and consistent interface

**Reasoning**: Lightweight SQLite simplifies local testing and review. MUI provides stable, responsive components without extra CSS tooling.

## Data Models

- **User** → `name`, `email`, `password_hash`
- **Event** → `title`, `startTime`, `endTime`, `status` (BUSY, SWAPPABLE, SWAP_PENDING), `userId`
- **SwapRequest** → `requesterId`, `responderId`, `mySlotId`, `theirSlotId`, `status` (PENDING, ACCEPTED, REJECTED)

## Project Structure

```
slotswapper/
├── README.md
├── backend/
│   ├── server.js
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── package.json
│   └── db.sqlite
└── frontend/
    ├── src/
    │   ├── api.js
    │   ├── auth/AuthContext.jsx
    │   ├── components/Layout.jsx
    │   └── pages/
    │       ├── Login.jsx
    │       ├── Signup.jsx
    │       ├── Dashboard.jsx
    │       ├── Marketplace.jsx
    │       └── Requests.jsx
    ├── package.json
    └── vite.config.js
```

## Local Setup (Step-by-Step)

### 1. Backend Setup
```bash
cd slotswapper/backend
npm install
npm run dev
```

### 2. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```

## API Endpoints

**Base URL** → `http://localhost:4000/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/signup` | Create user |
| POST | `/login` | Login |
| GET | `/events/me` | Get all user events |
| POST | `/events` | Create event |
| PUT | `/events/:id` | Update event |
| DELETE | `/events/:id` | Delete event |
| GET | `/swappable-slots` | View other users' swappable events |
| POST | `/swap-request` | Create swap request |
| GET | `/requests/me` | View requests |
| POST | `/swap-response/:id` | Respond to request |

## Assumptions

- Each event belongs to one user at a time
- Only one active swap request can involve a slot at once
- No recurring or overlapping validation enforced
- Notifications handled as static Requests page (no sockets)

## Challenges Faced

- Transaction management in SQLite
- Foreign key constraint handling
- UI framework migration from Chakra UI to MUI
- Time zone handling with `toLocaleString()`

## Commands Summary

### Backend
```bash
npm run dev  # Start API (nodemon)
```

### Frontend
```bash
npm run dev    # Start Vite dev server
npm run build  # Build production bundle
```
