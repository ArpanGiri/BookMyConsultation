# BookMyConsultation – Backend

RESTful API for booking consultations with medical specialists.
Built with **Node.js, Express, MongoDB (Mongoose), JWT, bcrypt and winston**.

## Features
- Admin can add / update / delete doctors and view all users
- Users can register, log in (JWT) and log out
- Users can browse doctors (filter by speciality, sorted by rating) and see free time slots
- Users can book, view and cancel appointments
- Users can rate an appointment (1–5); the doctor's average rating is recalculated
- Users can manage their addresses
- Centralised error handling with custom exceptions and consistent JSON errors
- Request and error logging to the console and `logs/`

## Setup

Prerequisites: **Node.js 18+**, **MongoDB** running locally (or a MongoDB Atlas URI).

```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm start                   # or: npm run dev  (auto-reload with nodemon)
```

The API starts on **http://localhost:5000**. Health check: `GET http://localhost:5000/api/test`.

With `AUTO_SEED=true` (default) the first start creates:
- an admin user – `admin@bookmyconsultation.com` / `Admin@123`
- 12 sample doctors across all specialities

Reset the database to the sample data at any time with `npm run seed -- --reset`.

### Environment variables (`.env`)
| Variable | Default | Description |
|---|---|---|
| PORT | 5000 | API port |
| MONGO_URI | mongodb://127.0.0.1:27017/bookmyconsultation | MongoDB connection string |
| JWT_SECRET | – | secret used to sign tokens (change it!) |
| JWT_EXPIRES_IN | 1h | token lifetime |
| LOG_LEVEL | info | winston log level |
| AUTO_SEED | true | seed admin + doctors when the DB is empty |
| ADMIN_EMAIL / ADMIN_PASSWORD | admin@bookmyconsultation.com / Admin@123 | seeded admin account |

## Project structure
```
backend/
├── server.js            # loads .env, connects to MongoDB, seeds, starts Express
├── app.js               # middleware, routes, error handler
├── config/              # db.js (Mongoose connection), jwt.js, logger.js (winston)
├── controllers/         # HTTP layer: address, appointment, doctor, rating, user
├── services/            # business logic
├── models/              # Mongoose schemas (data access layer)
├── routes/              # Express routers
├── middleware/          # authMiddleware, errorHandler, requestLogger
├── exceptions/          # InvalidInputException, SlotUnavailableException, ...
├── utils/               # hashUtil, tokenUtil, validationUtil, asyncHandler
├── scripts/seed.js      # sample data
└── docs/                # DATABASE_SCHEMA.md, Postman collection
```

## API reference
Base URL: `http://localhost:5000/api/v1`
Protected routes need the header `Authorization: Bearer <accessToken>`.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /users/register | public | Register a user |
| POST | /auth/login | public | Login (JSON `{emailId, password}` or Basic auth) → `accessToken` |
| POST | /auth/logout | user | Logout (token revoked) |
| GET | /users/profile | user | Logged-in user's profile |
| GET | /users | admin | All users |
| GET | /users/:id | self/admin | User by id |
| PUT | /users/:id | self/admin | Update name / mobile / dob |
| GET | /users/:id/appointments | self/admin | Appointments of a user |
| GET | /doctors?speciality=DENTIST | public | Doctors (optional filter), highest rated first |
| GET | /doctors/speciality | public | List of specialities |
| GET | /doctors/:id | public | Doctor details |
| GET | /doctors/:id/timeSlots?date=YYYY-MM-DD | public | Free slots for a date |
| POST | /doctors | admin | Add a doctor (speciality defaults to GENERAL_PHYSICIAN) |
| PUT | /doctors/:id | admin | Update a doctor |
| DELETE | /doctors/:id | admin | Delete a doctor |
| POST | /appointments | user | Book `{doctorId, appointmentDate, timeSlot, symptoms, priorMedicalHistory}` |
| GET | /appointments | user | My appointments (admin: all) |
| GET | /appointments/:id | owner/admin | Appointment details |
| PUT | /appointments/:id/cancel | owner/admin | Cancel |
| POST | /ratings | user | Rate `{appointmentId, rating (1-5), comments}` |
| GET | /ratings/doctor/:doctorId | public | Ratings of a doctor |
| GET | /ratings/me | user | My ratings |
| GET | /addresses | user | My addresses |
| POST | /addresses | user | Add `{addressLine1, addressLine2, city, state, pincode}` |
| PUT | /addresses/:id | owner/admin | Update |
| DELETE | /addresses/:id | owner/admin | Delete |

Import `docs/BookMyConsultation.postman_collection.json` into Postman to try every endpoint
(the login requests save the tokens into collection variables automatically).

## Error handling
All errors go through `middleware/errorHandler.js` and are returned as:
```json
{ "error": "SlotUnavailableException", "message": "Either the slot is already booked or not available", "statusCode": 400 }
```
| Exception | Status |
|---|---|
| InvalidInputException (also Mongoose validation / cast errors, bad JSON) | 400 |
| SlotUnavailableException | 400 |
| UnauthorizedException (missing / invalid / expired token, wrong password) | 401 |
| ForbiddenException | 403 |
| ResourceNotFoundException (also unknown routes) | 404 |
| ResourceAlreadyExistsException (also duplicate keys) | 409 |
| anything else → InternalServerError | 500 |

## Database schema
See [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md).
