# BookMyConsultation

A full-stack application that lets anyone consult a medical specialist: browse doctors by
speciality, book an appointment for a free time slot, and rate the consultation.
Built as the upGrad Full Stack capstone project (Backend + Frontend).

| Part | Stack | Folder |
|---|---|---|
| Backend | Node.js, Express, MongoDB / Mongoose, JWT, bcrypt, winston | [`backend/`](backend) |
| Frontend | React 17, Material-UI v4, react-modal, Material-UI pickers | [`frontend/`](frontend) |

## Quick start

Prerequisites: **Node.js 18+** and **MongoDB** (local service, Docker, or a free MongoDB Atlas cluster).

```bash
# 1. Backend  (http://localhost:5000)
cd backend
npm install
cp .env.example .env          # Windows: copy .env.example .env   (then edit MONGO_URI if needed)
npm start

# 2. Frontend (http://localhost:3000) – in a second terminal
cd frontend
npm install
npm start
```

On the first start the backend creates sample data:
- 12 doctors across all specialities
- an admin account: `admin@bookmyconsultation.com` / `Admin@123`

Register a normal user from the UI (LOGIN → REGISTER) to book appointments.

## What's inside
- **Backend** – controller / service / data-access layers, custom exceptions
  (`InvalidInputException`, `SlotUnavailableException`, ...) handled by a central error handler,
  JWT authentication with admin-only routes, request logging.
  See [backend/README.md](backend/README.md), the API table and
  [backend/docs/DATABASE_SCHEMA.md](backend/docs/DATABASE_SCHEMA.md).
- **Frontend** – header with login/register modal, doctor list with speciality filter,
  book-appointment / doctor-details / rate-appointment modals, and an appointments tab.
  See [frontend/README.md](frontend/README.md).
- **Postman collection** – [backend/docs/BookMyConsultation.postman_collection.json](backend/docs/BookMyConsultation.postman_collection.json)
- **Screenshots** – `submission/` contains `Answer.pdf` for the backend and frontend modules.

## Repository layout
```
BookMyConsultation/
├── backend/        Express API
├── frontend/       React app
├── submission/     Answer PDFs for upGrad
└── README.md
```
