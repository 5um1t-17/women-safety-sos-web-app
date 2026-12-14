# SafeHer — Women’s Safety SOS Platform

SafeHer is a full-stack portfolio project with a Java Spring Boot REST API, a Next.js web interface, and a Supabase PostgreSQL database. It supports account registration with immediate sign-in, login, editable profile settings, emergency contacts, location-tagged SOS alert history, and password reset flows. SOS emails include alert details, a Google Maps link, and camera photos captured when the user activates SOS.

## Tech stack

- **Backend:** Java 21, Spring Boot 4.2, Spring MVC, Spring Data JPA, Bean Validation
- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS
- **Database:** Supabase PostgreSQL with Flyway schema migrations
- **Build tools:** Maven for the backend, npm for the frontend

## Project structure

```text
backend/
  src/main/java/com/safeher/api/
    alert/       SOS alert controller, entity, repository
    config/      CORS, security and API error handling
    contact/     Emergency contact controller, entity, repository
    user/        Authentication, profiles and user entity
  src/main/resources/
    db/migration/  Versioned PostgreSQL migrations
    application.yml
src/
  app/           Next.js pages and styles
  components/    UI and application components
  hooks/         Shared React hooks
  lib/           Shared frontend utilities
```

## Requirements

- Java 21 or newer
- Maven 3.6.3 or newer
- Node.js 20.9 or newer and npm
- A Supabase project with a PostgreSQL database

## Configure Supabase

1. Create a Supabase project and open **Project Settings → Database → Connection string**.
2. Choose the session pooler connection and copy its host, database, username, and password into `.env` using the variables in `.env.example`.
3. Run the backend once. Flyway applies `backend/src/main/resources/db/migration/V1__create_safeher_tables.sql` to the connected database.
4. Choose an email provider and configure its environment variables in `.env`. Gmail API sending can use your Gmail address as the sender; Brevo works best with a verified custom-domain sender. Add the Google Maps API key if map tiles are needed.

Keep `.env` private. The example file contains placeholders only; never commit database passwords, API keys, or mail credentials.

## Run locally

Copy `.env.example` to `.env`, then open two terminals:

```bash
# Terminal 1: Java REST API
npm run backend:run

# Terminal 2: Next.js frontend
npm install
npm run dev
```

Open <http://localhost:3000>. Next.js forwards `/api/*` requests to the Java API at `http://localhost:8080` by default. Set `BACKEND_API_URL` when the API runs elsewhere.

For Railway Trial/Free/Hobby, use an HTTPS mail API because outbound SMTP is restricted. To send from a Gmail account, set `EMAIL_USER` to that Gmail address and provide `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, and `GMAIL_REFRESH_TOKEN` for a Google OAuth client authorized with the `gmail.send` scope. When these Gmail API values are present, the backend uses Gmail API first, so the message is sent by that Gmail mailbox. If Google Auth Platform is left in **Testing** for an external app, Google expires refresh tokens after seven days; publish the app or reauthorize when needed. Google may also show an unverified-app warning for a personal project. Keep these credentials private and configure them in Railway Variables, not in GitHub. Alternatively, Brevo can send through its HTTPS API with `BREVO_API_KEY` and a verified sender; Brevo recommends a custom domain for the From address, since Gmail addresses may be rewritten or filtered. An SMTP fallback remains available for local development or hosts that permit SMTP egress; configure `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASSWORD`, `EMAIL_SMTP_AUTH`, and `EMAIL_SMTP_STARTTLS`. Without a configured provider, SOS alerts are saved but email notifications are marked as not configured.

## API routes

- `POST /api/auth/signup` and `POST /api/auth/login`
- `POST /api/auth/forgot-password` and `POST /api/auth/reset-password`
- `GET /api/user/profile?id={userId}`
- `PATCH /api/user/profile?id={userId}` (requires the current password; may also change the password)
- `GET`, `POST`, `PUT`, `DELETE /api/emergency-contacts`
- `POST /api/sos/alert`
- `GET /api/sos/alerts?userId={userId}`
- `PUT /api/sos/alerts/resolve?id={alertId}`

## Build

```bash
npm run backend:build
npm run build
```

## Learning project notes

Passwords are stored as BCrypt hashes. The current UI keeps the signed-in user in browser storage, and the API currently permits unauthenticated requests for demonstration. Add server-side sessions or token authentication and verify record ownership before deploying this application for real users. SMS delivery is not implemented. When the user holds the SOS button, the browser attempts to capture 10 camera photos at 80 ms intervals and includes them with the SOS request; the backend attaches the photos to each configured emergency-contact email. Camera permission or capture failure does not block the SOS alert. The coordinates and alert history are persisted in Supabase; photos are attached to email but are not stored in the database.
