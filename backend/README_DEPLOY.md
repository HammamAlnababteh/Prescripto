# Backend deployment notes (prescipto)

This document explains how to run and deploy the backend safely.

Required environment variables
- MONGODB_URI - MongoDB connection string (without database name). Example: mongodb://user:pass@host:27017
- JWT_SECRET - strong secret for signing JWTs
- ADMIN_EMAIL, ADMIN_PASSWORD - admin credential used by the admin login endpoint
- CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET - if you use Cloudinary
- RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET - if you use Razorpay payments
- ADMIN_TOKEN_EXPIRES_IN - optional (e.g. "8h"). Defaults to 8h
- ALLOWED_ORIGINS - optional comma-separated list of allowed origins for CORS (e.g. http://example.com)
- PORT - optional (defaults to 4000)

Quick start (development)
1. Copy `.env.example` to `.env` and fill values.
2. Install dependencies:
   npm install
3. Start in dev mode (requires nodemon):
   npm run server

Production notes
- Use a process manager like PM2, systemd unit, or container orchestration to run `npm start`.
- Ensure `JWT_SECRET` and other secrets are stored in a secure vault or environment (do NOT commit them).
- Prefer restricting CORS via `ALLOWED_ORIGINS` to only your frontend origins.
- For stronger booking consistency, run MongoDB as a replica set and consider using transactions for multi-document writes.
- Configure HTTPS and put the backend behind a reverse proxy (NGINX) to terminate TLS.

Health checks
- The backend exposes `/health` which returns a small JSON with status and uptime. Use this for liveness/readiness probes.

Database
- The app currently connects to `${MONGODB_URI}/prescripto`.
- Indexes: consider adding indexes on `appointment.userId`, `appointment.docId`, and date fields if you expect large volumes.

Security checklist before deployment
- Ensure JWT_SECRET is long and random.
- Set `ALLOWED_ORIGINS` to your frontend domains.
- Add rate limiting to auth endpoints to limit brute-force attempts.
- Enable logging and monitoring (winston, sentry) for production.

If you want, I can add a small `Dockerfile` and `docker-compose.yml` to help containerize the backend and run it with a MongoDB instance in development.