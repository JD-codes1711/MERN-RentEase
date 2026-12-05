# MERN RentEase

MERN RentEase is a full-stack property rental and management platform designed to simplify property discovery, listing, tenant-owner interaction, and rental management through a unified digital ecosystem.

The repository contains a React client and a Node.js/Express API backed by MongoDB. The project is under active development; the current UI includes tenant and landlord workflows, while some planned workflows are not yet represented by backend API routes.

## Repository layout

```text
client/                       React + Vite frontend
  public/                     Static assets, including the hero video
  src/api/                    Frontend API clients
  src/components/              Shared UI components
  src/pages/                   Tenant and landlord screens
server/RentEase/               Express backend
  src/controllers/             Request handlers
  src/db/                      MongoDB connection
  src/middleware/              Authentication and validation middleware
  src/models/                  Mongoose models
  src/routes/                  Authentication and property routes
  src/services/                ImageKit storage service
```

## Stack

- **Frontend:** React, Vite, React Router, Axios, Bootstrap
- **Backend:** Node.js, Express, Mongoose, MongoDB, JWT, ImageKit

## Run locally

Use a supported Node.js release and MongoDB database. Open two terminals from the repository root.

### 1. Start the backend

Create `server/RentEase/.env` with your own values:

```dotenv
PORT=3000
DB_URI=your_mongodb_connection_string
JWT_SECRET=use_a_long_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=your_imagekit_url_endpoint
```

Then install dependencies and start the API:

```bash
cd server/RentEase
npm ci
npm run dev
```

The API listens on port `3000` by default. Its health endpoint is `http://localhost:3000/api/health`.

### 2. Start the frontend

```bash
cd client
npm ci
npm run dev
```

Vite prints the local development URL when it starts (typically `http://localhost:5173`). The client uses `http://localhost:3000/api` by default. To use a different API base URL, create `client/.env.local` and set:

```dotenv
VITE_API_URL=http://localhost:3000/api
```

Keep real credentials in local environment files. The repository `.gitignore` excludes `.env` files, dependencies, and generated build output. Do not commit secrets.

## Current API routes

All routes use the `/api` prefix.

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Check whether the API is running |
| `POST` | `/register` | Register a user |
| `POST` | `/login` | Sign in |
| `POST` | `/logout` | Sign out |
| `GET` | `/me` | Get the signed-in user |
| `GET` | `/properties` | List properties |
| `GET` | `/properties/mine` | List the signed-in owner's properties |
| `GET` | `/properties/:id` | Get a property |
| `POST` | `/properties` | Create a property (owner; accepts up to 10 images) |
| `PUT` | `/properties/:id` | Update a property (owner) |
| `DELETE` | `/properties/:id` | Delete a property (owner) |

Registration, login, and logout are public routes. Authentication is required for session lookup and property operations. Image uploads use ImageKit and require the ImageKit environment variables above.

## Development status

The client has tenant and landlord screens for property browsing and details, property management, profiles, booking requests, and maintenance. The current backend routes cover authentication and property operations; booking and maintenance API workflows are not present in the current route modules. Treat those areas as in progress rather than completed features.

The frontend provides these scripts from the `client/` directory:

- `npm run dev` — start the Vite development server
- `npm run build` — create a production build
- `npm run lint` — run ESLint
- `npm run preview` — preview a production build

The backend provides `npm run dev` to start with Nodemon. Its current `test` script is a placeholder and does not run a test suite.