# EventEase – Event Ticket Booking System

A full-stack web application that allows users to browse upcoming events, book tickets, and manage their bookings. Administrators can create and manage events.

## 1. Technology Stack

### Frontend
- React.js
- Vite
- CSS

### Backend
- Node.js
- Express.js
- Prisma ORM
- PostgreSQL
- JWT Authentication
- bcryptjs for password hashing

### Testing
- Jest
- Supertest

## 2. Features

### User Features
- User registration and login.
- Secure password hashing.
- JWT-based authentication.
- View upcoming events.
- Search events by name.
- Book event tickets.
- View personal bookings.
- Cancel bookings.

### Administrator Features
- Admin role-based access.
- Create new events.
- Manage event information.

### Booking Features
- Ticket quantity selection.
- Automatic total price calculation.
- Booking status tracking.
- Seat availability management.
- Seat restoration after cancellation.

## 3. Project Structure

```text
event-ticket-booking/
│
├── backend/
│   ├── prisma/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   └── package.json
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── prompts/
├── screenshots/
├── .gitignore
└── README.md
```

## 4. Installation and Setup

### Prerequisites
- Node.js
- PostgreSQL
- Git

### Clone the Repository

```bash
git clone https://github.com/ujjwal31012003-coder/event-ticket-booking.git
cd event-ticket-booking
```

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/event_ticket_booking?schema=public"
JWT_SECRET="YOUR_SECRET_KEY"
JWT_EXPIRES_IN=1d
PORT=5000
```

Replace the database credentials and secret with your own values.

Run database migrations:

```bash
npx prisma migrate dev
```

Start the backend:

```bash
npm start
```

Backend runs at:

`http://localhost:5000`

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at the URL displayed by Vite, usually:

`http://localhost:5173`

## 5. API Endpoints

Base URL: `http://localhost:5000/api`

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Login a user |

### Events

| Method | Endpoint | Description |
|---|---|---|
| GET | `/events` | View events |
| GET | `/events/search` | Search events |
| POST | `/events` | Create an event (Admin) |
| PUT | `/events/:id` | Update an event (Admin) |
| DELETE | `/events/:id` | Delete an event (Admin) |
| POST | `/events/:id/add-seats` | Add event seats (Admin) |

### Bookings

| Method | Endpoint | Description |
|---|---|---|
| POST | `/events/:id/book` | Book tickets |
| GET | `/bookings/me` | View personal bookings |
| POST | `/bookings/:id/cancel` | Cancel a booking |

Protected endpoints require a valid JWT token in the Authorization header:

```text
Authorization: Bearer YOUR_TOKEN
```

## 6. Database

The application uses PostgreSQL with Prisma ORM.

Main database models:

- User
- Event
- Booking

The database stores user information, event details, ticket availability, and booking records.

## 7. Running Tests

From the backend directory:

```bash
npm test
```

The backend tests use Jest and Supertest.

## 8. Screenshots

Application screenshots are available in the `screenshots/` directory.

## 9. My AI Usage

I used ChatGPT as an AI assistance tool during development.

AI assistance was used for:
- Understanding backend and frontend implementation.
- Debugging errors during development.
- Understanding authentication and JWT implementation.
- Assistance with database integration.
- Improving code structure and resolving API issues.
- Understanding Git and GitHub submission steps.

I reviewed, tested, and adapted the generated suggestions while developing the application.

The complete AI conversation history is included in the `prompts/` directory, as required by the assessment.

## 10. Author

Ujjwal Singh

GitHub: https://github.com/ujjwal31012003-coder