# EventHive – Event & Ticket Booking Platform API

A modular backend REST API built with **Node.js**, **Express 5**, **TypeScript (strict mode)**, and **PostgreSQL (`pg.Pool`)** for managing community events, ticket reservations with seat-count inventory, and role-based access control.

## Links
- **Live Deployment:** `https://eventhive-api-one.vercel.app` *(update after deploying)*
- **Technical Interview Video:** `https://drive.google.com/file/d/1Uk1wpO2-fDyg463e8nfzyvmTUdBkdKXI/view?usp=sharing` *(update after uploading)*

## Tech Stack
- **Runtime:** Node.js (LTS)
- **Framework:** Express 5.x
- **Language:** TypeScript (`strict: true`)
- **Database:** PostgreSQL (`pg` native driver, parameterized raw SQL queries, no ORM)
- **Auth & Security:** `jsonwebtoken`, `bcryptjs`, `cors`

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/tawsifast/eventhive.git
   cd eventhive-api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your values:
   ```env
   PORT=5000
   DATABASE_URL=postgresql://username:password@localhost:5432/eventhive
   JWT_SECRET=your_jwt_secret_key
   JWT_EXPIRES_IN=7d
   ```

4. **Run the server**
   - Development:
     ```bash
     npm run dev
     ```
   - Production build & start:
     ```bash
     npm run build
     npm start
     ```

## API Endpoints

All protected routes accept either `Authorization: Bearer <JWT_TOKEN>` or `Authorization: <JWT_TOKEN>`.

### Authentication (`/api/v1/auth`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/signup` | Public | Register a new `attendee` (default) or `organizer` |
| `POST` | `/api/v1/auth/login` | Public | Log in and receive JWT token + user details |

### Events (`/api/v1/events`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/events` | `organizer` | Create a new event (`available_seats = total_seats`) |
| `GET` | `/api/v1/events` | Public | List all events (supports optional `?search=` query) |
| `GET` | `/api/v1/events/:id` | Public | Get single event details with organizer info |
| `PATCH` | `/api/v1/events/:id` | `organizer` (owner) | Update event fields & recalculate `available_seats` |
| `DELETE` | `/api/v1/events/:id` | `organizer` (owner) | Delete event (blocked if confirmed bookings exist) |

### Bookings (`/api/v1/bookings`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/bookings` | `attendee` / `organizer` | Book tickets (transactional seat check & price calculation) |
| `GET` | `/api/v1/bookings` | `attendee` / `organizer` | Get authenticated user's booking history |
| `PATCH` | `/api/v1/bookings/:id/cancel` | `attendee` / `organizer` (owner) | Cancel booking and restore available seats |
