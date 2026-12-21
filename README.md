# WebChat

A full-stack, real-time one-to-one chat application. WebChat provides cookie-based authentication, live presence, instant message delivery, image sharing, profile pictures, sound controls, and a responsive interface for desktop and mobile.

**Live demo:** [webchat.tharanan.dev](https://webchat.tharanan.dev/)

## Preview

![WebChat sign-in screen](docs/login.png)

## Demo accounts

Use two separate browser sessions (for example, a normal and an incognito window) to test real-time messaging.

| Account | Username | Password |
| --- | --- | --- |
| Test Account 1 | `test1` | `1234Abcd` |
| Test Account 2 | `test2` | `1234Abcd` |

## Features

- JWT authentication stored in an HTTP-only cookie
- Account registration, with an environment-controlled registration switch
- Login rate limiting and temporary account lockout after repeated failed password attempts
- Real-time one-to-one messages and online presence through Socket.IO
- Contacts and chat-history views
- Optimistic message sending for a responsive chat experience
- Text messages up to 2,000 characters and JPEG, PNG, or WebP message images up to 15 MB
- Cloudinary-backed profile pictures and message-image uploads
- Optional typing and notification sounds, persisted in the browser
- Responsive two-pane desktop layout and mobile conversation navigation
- Welcome-email jobs processed asynchronously with BullMQ, Redis, and Resend

## Tech stack

| Layer | Technology |
| --- | --- |
| Client | React 19, Vite, React Router, Zustand, Axios |
| UI | Tailwind CSS, DaisyUI, Lucide React, React Hot Toast |
| Real-time | Socket.IO client and server |
| API | Node.js, Express 5 |
| Data | MongoDB with Mongoose |
| Authentication | JSON Web Tokens, HTTP-only cookies, bcryptjs |
| Media | Cloudinary |
| Background jobs | BullMQ, Redis, Resend |

## Architecture

```text
┌───────────────────────────────────┐
│ React + Vite client                │
│ Zustand · Axios · Socket.IO client │
└───────────────┬───────────────────┘
                │ HTTPS / REST + Socket.IO
                ▼
┌───────────────────────────────────┐
│ Express + Socket.IO server         │
│ Auth · validation · rate limiting  │
└───────┬───────────────┬───────────┘
        │               │
        ▼               ▼
┌───────────────┐ ┌──────────────────┐
│ MongoDB       │ │ Cloudinary        │
│ users/messages│ │ profile/message   │
└───────────────┘ │ images            │
                  └──────────────────┘
        │
        ▼
┌──────────────────────────────┐
│ Redis + BullMQ → Resend      │
│ asynchronous welcome emails  │
└──────────────────────────────┘
```

## Message workflow

```text
1. User signs in → API sets an HTTP-only JWT cookie.
2. Client restores the session and opens an authenticated Socket.IO connection.
3. User selects a contact → client requests the existing conversation.
4. User sends a message → it appears immediately as an optimistic message.
5. API validates input, uploads an optional image, and saves the message in MongoDB.
6. Server returns the saved message and emits `newMessage` to an online recipient.
7. Recipient appends the message in real time and, if enabled, plays a notification sound.
```

## Project structure

```text
.
├── frontend/                 # React single-page application
│   ├── src/components/       # Chat, contacts, profile, and UI components
│   ├── src/pages/            # Login, registration, and chat pages
│   ├── src/store/            # Zustand authentication and chat state
│   └── src/lib/axios.js      # API base URL and Axios configuration
├── backend/                  # Express API and Socket.IO service
│   └── src/
│       ├── Controller/       # Authentication and message handlers
│       ├── Model/            # User and message schemas
│       ├── Route/            # REST routes
│       ├── middleware/       # Auth, socket auth, rate limiting, registration guard
│       ├── queues/           # BullMQ welcome-email queue/worker
│       └── utils/            # Environment, DB, Socket.IO, Cloudinary helpers
└── docs/                     # README images
```

## Run locally

### Prerequisites

- Node.js 20 or later
- MongoDB (local instance or Atlas connection string)
- Redis instance (required by the welcome-email worker)
- A Cloudinary account for image uploads
- A Resend API key and verified sender for welcome emails

### 1. Configure the backend

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Update `backend/.env` with values appropriate for your local environment. Do not commit this file.

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/webchat
CLIENT_URL=http://localhost:5173
ALLOW_REGISTRATION=true

JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
COOKIE_EXPIRES_DAYS=7

MAX_ATTEMPTS=5
LOCK_TIME_HOURS=5
RATE_LIMIT_TIME_MINUTES=1
NUM_OF_REQUESTS=10
BLOCK_TIME_MINUTES=2

REDIS_URL=redis://127.0.0.1:6379
RESEND_API_KEY=your-resend-api-key
EMAIL_FROM=you@example.com
EMAIL_FROM_NAME=WebChat

CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

Start the API, Socket.IO server, and email worker:

```powershell
npm run dev
```

The backend listens on `http://localhost:5000` by default.

### 2. Start the frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

During development, the client calls `http://localhost:5000/api` automatically. For a separately deployed frontend, set `VITE_BACKEND_URL` to the backend origin (without `/api`) in the frontend deployment environment.

## API overview

All protected routes require the JWT cookie established during login.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/auth/registration-status` | Check whether registration is enabled |
| `POST` | `/api/auth/register` | Create an account |
| `POST` | `/api/auth/login` | Sign in and set the JWT cookie |
| `POST` | `/api/auth/logout` | Clear the session cookie |
| `GET` | `/api/auth/check` | Restore the current session |
| `PUT` | `/api/auth/update-profile` | Upload or replace a profile image |
| `GET` | `/api/messages/contacts` | List other users |
| `GET` | `/api/messages/chats` | List users with message history |
| `GET` | `/api/messages/:id` | Retrieve a conversation |
| `POST` | `/api/messages/send/:id` | Send a text and/or image message |

## Available scripts

| Directory | Command | Description |
| --- | --- | --- |
| `frontend` | `npm run dev` | Start the Vite development server |
| `frontend` | `npm run build` | Build the production client |
| `frontend` | `npm run lint` | Lint the frontend |
| `frontend` | `npm run preview` | Preview the built frontend |
| `backend` | `npm run dev` | Start the API with Nodemon |
| `backend` | `npm start` | Start the API with Node.js |

## Security notes

- Keep `JWT_SECRET`, Cloudinary credentials, Resend credentials, and database/Redis URLs only in environment variables.
- Use HTTPS in production: the production cookie is marked `Secure` and uses `SameSite=None` for a cross-origin frontend/backend setup.
- The demo accounts are public test credentials; do not reuse their passwords for real accounts.

## Verification

The frontend was verified with:

```powershell
cd frontend
npm run build
npm run lint
```
