# BookMyConsultation – Database Schema

Database: **MongoDB** (`bookmyconsultation`), accessed through **Mongoose** models in `models/`.
Every document has an auto-generated `_id` (ObjectId) which the API returns as the string field `id`.

## Schema (collection-name(field: type, ...))

```
users(id: String, firstName: String, lastName: String, dob: Date, mobile: String, emailId: String,
      password: String, salt: String, role: String, createDate: Date)

doctors(id: String, firstName: String, lastName: String, name: String, specialization: String, dob: Date,
        totalYearsOfExp: Number, mobile: String, emailId: String,
        address: { addressLine1: String, addressLine2: String, city: String, state: String, pincode: String },
        ratings: Number, totalRatings: Number, availability: Boolean, createDate: Date)

appointments(id: String, doctorId: String, doctorName: String, userId: String, userName: String,
             userEmailId: String, appointmentDate: Date, timeSlot: String, status: String,
             symptoms: String, priorMedicalHistory: String, createdDate: Date)

ratings(id: String, appointmentId: String, doctorId: String, userId: String, rating: Number,
        comments: String, createdDate: Date)

addresses(id: String, userId: String, addressLine1: String, addressLine2: String, city: String,
          state: String, pincode: String, createdDate: Date)
```

## Field rules and validation

### users
| Field | Type | Rules |
|---|---|---|
| firstName, lastName | String | required |
| dob | Date | optional, must be in the past |
| mobile | String | required, exactly 10 digits |
| emailId | String | required, **unique**, valid e-mail format, stored lower-case |
| password | String | required, bcrypt hash (never returned by the API) |
| salt | String | bcrypt salt used for the hash (never returned by the API) |
| role | String | `USER` (default) or `ADMIN` |
| createDate | Date | defaults to now |

### doctors
| Field | Type | Rules |
|---|---|---|
| firstName, lastName | String | required |
| name | String | full name, set automatically by a pre-save hook |
| specialization | String | one of `CARDIOLOGIST, GENERAL_PHYSICIAN, DENTIST, PULMONOLOGIST, ENT, GASTRO`; defaults to `GENERAL_PHYSICIAN` |
| totalYearsOfExp | Number | ≥ 0 |
| mobile | String | 10 digits |
| emailId | String | valid e-mail |
| address.pincode | String | 6 digits |
| ratings | Number | average rating 0–5, recalculated whenever a rating is submitted |
| totalRatings | Number | number of ratings received |
| availability | Boolean | default `true`; unavailable doctors cannot be booked |

### appointments
| Field | Type | Rules |
|---|---|---|
| doctorId | ObjectId → doctors | required, doctor must exist |
| userId | ObjectId → users | required, user must exist |
| appointmentDate | Date | required, today or a future date |
| timeSlot | String | one of the hourly slots `09AM-10AM` … `08PM-09PM` |
| status | String | `CONFIRMED` (default), `CANCELLED`, `COMPLETED` |
| symptoms, priorMedicalHistory | String | optional |

A doctor **and** a patient can only have one non-cancelled appointment per date + time slot
(otherwise `SlotUnavailableException`).

### ratings
| Field | Type | Rules |
|---|---|---|
| appointmentId | ObjectId → appointments | required, **unique** (one rating per appointment) |
| doctorId | ObjectId → doctors | required |
| userId | ObjectId → users | required |
| rating | Number | required, whole number 1–5 |
| comments | String | optional |

### addresses
| Field | Type | Rules |
|---|---|---|
| userId | ObjectId → users | required, must reference an existing user |
| addressLine1, city, state | String | required |
| pincode | String | required, exactly 6 digits |

## Relationships

```
users 1 ──── * appointments * ──── 1 doctors
users 1 ──── * addresses
appointments 1 ──── 0..1 ratings * ──── 1 doctors
```

## Indexes
- `users.emailId` – unique
- `ratings.appointmentId` – unique
- `appointments { doctorId, appointmentDate, timeSlot }` and `{ userId, appointmentDate }`
- `doctors { specialization, ratings }`
- `addresses.userId`, `ratings.doctorId`
