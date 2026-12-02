# BookMyConsultation – Frontend ("Doctor Finder")

React 17 + Material-UI v4 single-page app for finding doctors and booking consultations.
It talks to the BookMyConsultation backend (`../backend`) through `/api/v1/...`.

## Features
- **Header** – purple bar, logo, LOGIN / LOGOUT button; LOGIN opens a react-modal with LOGIN and REGISTER tabs
- **Login** – e-mail + password, required-field and e-mail validation, JWT stored in `sessionStorage`
- **Register** – first/last name, e-mail, password, mobile; validation; "Registration Successful" and automatic login
- **Home** – DOCTORS and APPOINTMENT tabs
- **Doctor list** – speciality filter, name / speciality / star rating, BOOK APPOINTMENT and VIEW DETAILS
- **Book appointment** – doctor name, date picker (today by default), time slot (free slots from the API), medical history, symptoms
- **Doctor details** – experience, speciality, date of birth, city, e-mail, mobile, rating
- **Appointments** – "Login to see appointments" when logged out; list of appointments with RATE APPOINTMENT
- **Rate appointment** – comments + 1–5 stars ("Submit a rating" if no stars)

## Project setup steps
1. Install **Node.js 18+**.
2. Start the backend first (see `../backend/README.md`) – it must run on http://localhost:5000.
3. In this folder run:
   ```bash
   npm install
   npm start
   ```
4. Open http://localhost:3000.

Requests to `/api/...` are forwarded to the backend by `src/setupProxy.js`.
If your backend runs elsewhere, create `frontend/.env` with
`REACT_APP_API_URL=http://localhost:<port>` and restart `npm start`.

## Available scripts
| Command | Description |
|---|---|
| `npm start` | development server on http://localhost:3000 |
| `npm test` | runs the tests in `src/App.test.js` |
| `npm run build` | production build into `build/` |

## Folder structure
```
frontend/
├── build/                     # production build (npm run build)
├── public/
└── src/
    ├── assets/                # logo.jpeg and icons
    ├── common/
    │   ├── header/            # Header.js, Header.css
    │   ├── tabContainer/      # TabContainer.js
    │   ├── common.js          # shared modal styles + validation helpers
    │   └── common.css         # shared styles (purple card header, list paper, error text)
    ├── screens/
    │   ├── Controller.js      # routes + login state
    │   ├── home/              # Home.js, Home.css
    │   ├── login/             # Login.js
    │   ├── register/          # Register.js
    │   ├── doctorList/        # DoctorList.js, BookAppointment.js, DoctorDetails.js
    │   └── appointment/       # Appointment.js, RateAppointment.js
    ├── util/fetch.js          # GET / POST / PUT helpers with JWT header
    ├── setupProxy.js          # dev proxy /api -> backend
    ├── App.test.js
    ├── index.css
    └── index.js
```

## Backend endpoints used
| UI action | Endpoint |
|---|---|
| Login | `POST /api/v1/auth/login` |
| Logout | `POST /api/v1/auth/logout` |
| Register | `POST /api/v1/users/register` |
| Speciality list | `GET /api/v1/doctors/speciality` |
| Doctor list | `GET /api/v1/doctors?speciality=...` |
| Time slots | `GET /api/v1/doctors/:id/timeSlots?date=YYYY-MM-DD` |
| Book appointment | `POST /api/v1/appointments` |
| My appointments | `GET /api/v1/users/:id/appointments` |
| Rate appointment | `POST /api/v1/ratings` |
