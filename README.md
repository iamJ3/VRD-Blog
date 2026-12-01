# VRD Blog

A small microblogging app with a public feed, account registration and login, and short posts. Anyone can read the latest posts; signed-in users can publish posts and delete their own, while admins can delete any post.

## Requirements

- Node.js 20.19+ (or 22.12+)
- npm
- MongoDB, running locally or available through MongoDB Atlas

## Setup

1. Clone the repository and open a terminal in the project folder.
2. Configure the API environment:

   ```powershell
   Copy-Item server\.env.example server\.env
   ```

   Edit `server\.env` and set the values described below. Keep this file private; it contains secrets.

3. Install dependencies in each app:

   ```powershell
   cd server
   npm install
   cd ..\client
   npm install
   ```

4. Start the API and frontend in separate terminals, from the project folder:

   ```powershell
   cd server
   npm run dev
   ```

   ```powershell
   cd client
   npm run dev
   ```

5. Open the local URL printed by Vite (usually `http://localhost:5173`). The Vite development server forwards `/api` requests to the API on port `3000`.

## Environment variables

Set these in `server/.env`:

| Key | Required | Description |
| --- | --- | --- |
| `MONGO_URL` | Yes | MongoDB connection string, including the database name. |
| `JWT_SECRET` | Yes | A long, random secret used to sign login tokens. |
| `ADMIN_EMAIL` | No | Email address that receives the `admin` role when registering. Match the email used at registration. |
| `PORT` | No | API port; defaults to `3000`. |

For local MongoDB, a connection string can look like `mongodb://127.0.0.1:27017/vrd_blog`. For Atlas, use the connection string provided by your cluster. Generate a private JWT secret rather than using the placeholder in the example file.

There are no required frontend environment variables for local development.

## Available scripts

Run these commands from the relevant `client` or `server` directory:

| Directory | Command | Description |
| --- | --- | --- |
| `client` | `npm run dev` | Start the Vite development server. |
| `client` | `npm run build` | Build the frontend for production. |
| `client` | `npm run preview` | Preview the production build locally. |
| `client` | `npm run lint` | Lint the frontend. |
| `server` | `npm run dev` | Start the API with automatic restarts. |
| `server` | `npm start` | Start the API. |

## API overview

- `GET /api/posts` — list the latest 50 posts.
- `POST /api/auth/register` and `POST /api/auth/login` — create an account or sign in.
- `GET /api/auth/me` — get the current account (requires a bearer token).
- `POST /api/posts` — publish a post of up to 280 characters (requires a bearer token).
- `DELETE /api/posts/:id` — delete your post, or any post as an admin (requires a bearer token).
