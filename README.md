# SafeHer — Women’s Safety SOS Web Application

SafeHer is a Java full-stack web application for sending SOS alerts to a user’s trusted emergency contacts. It combines a Spring Boot REST API, a Next.js frontend, and a Supabase-hosted PostgreSQL database. This is a student portfolio project and learning project.

## Features

- User registration, login, password recovery, and profile settings
- Emergency contact management
- SOS alert history with saved latitude and longitude
- SOS email notifications with a Google Maps location link
- Up to 10 camera photos attached to an SOS email
- Light and dark appearance modes
- Safety resources and quick links to emergency services

## Technology

| Layer | Technologies |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS |
| Backend | Java 21, Spring Boot 4, Spring MVC, Spring Data JPA, Spring Security, Bean Validation |
| Database | Supabase PostgreSQL, Flyway migrations |
| Email | Gmail API over HTTPS, Brevo API fallback, optional SMTP for local development |
| Build | npm and Maven |

## Repository layout

```text
backend/
├── pom.xml
└── src/main/
    ├── java/com/safeher/api/
    │   ├── alert/       SOS alert endpoints, persistence, and email notifications
    │   ├── config/      CORS, security, and API error handling
    │   ├── contact/     Emergency contact endpoints and persistence
    │   ├── mail/        Gmail API, Brevo, and SMTP mail delivery
    │   └── user/        Authentication, profile, and user persistence
    └── resources/
        ├── db/migration/ PostgreSQL schema migrations
        └── application.yml
src/
├── app/                 Next.js routes and global styles
├── components/          Page and reusable UI components
├── hooks/               Shared React hooks
└── lib/                 Frontend utilities
```

## Requirements

- Java 21 or newer
- Maven 3.6.3 or newer
- Node.js 20.9 or newer and npm
- A Supabase project

## Local setup

1. Clone the repository and create a local environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

   On macOS or Linux, use `cp .env.example .env`.

2. In Supabase, create a project and open **Project Settings → Database → Connection string**. Use the session pooler details and fill in `SUPABASE_DB_URL`, `SUPABASE_DB_USERNAME`, and `SUPABASE_DB_PASSWORD` in `.env`. The URL should be a JDBC URL, for example `jdbc:postgresql://<pooler-host>:5432/postgres?sslmode=require`.

3. Install frontend packages:

   ```bash
   npm install
   ```

4. Start the backend and frontend in separate terminals from the repository root:

   ```bash
   npm run backend:run
   ```

   ```bash
   npm run dev
   ```

5. Open <http://localhost:3000>. The Next.js `/api/*` rewrite forwards requests to `http://localhost:8080` by default. Set `BACKEND_API_URL` if the backend runs at a different address.

Flyway creates the application tables from the versioned SQL migration on backend startup. The Supabase database password, mail credentials, and API keys belong only in `.env` locally or in your hosting provider’s secret variables. Never commit a populated `.env` file.

## Environment variables

See [.env.example](.env.example) for placeholders and local defaults.

| Variable | Purpose |
| --- | --- |
| `SUPABASE_DB_URL` | Supabase PostgreSQL JDBC URL |
| `SUPABASE_DB_USERNAME` | Supabase database user |
| `SUPABASE_DB_PASSWORD` | Supabase database password |
| `BACKEND_API_URL` | Backend base URL used by the Next.js API rewrite |
| `FRONTEND_ORIGIN` | Allowed frontend origin for backend CORS |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Optional browser key for Google Maps features |
| `EMAIL_USER` | Sender mailbox; for Gmail API, this must be the authorized Gmail account |
| `GMAIL_CLIENT_ID` | Google OAuth client ID |
| `GMAIL_CLIENT_SECRET` | Google OAuth client secret |
| `GMAIL_REFRESH_TOKEN` | Refresh token authorized for the `gmail.send` scope |
| `BREVO_API_KEY` | Optional Brevo HTTPS API fallback |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_PASSWORD` | Optional SMTP configuration for local development or a host that permits SMTP |
| `EMAIL_SMTP_AUTH`, `EMAIL_SMTP_STARTTLS` | Optional SMTP connection settings |

When `EMAIL_USER` and all three `GMAIL_*` values are set, the backend sends through the Gmail API. If these values are incomplete, it can use the configured Brevo API or SMTP provider. A Gmail OAuth app in external **Testing** mode may have refresh tokens expire after seven days. Keep every credential private; only add production values to Railway’s backend service variables.

## Deployment overview

The repository contains both applications. Deploy the Spring Boot API as a Railway service and the Next.js frontend as a Vercel project.

### Railway backend

- Connect the GitHub repository and build from the repository root.
- Build command: `mvn -f backend/pom.xml -DskipTests package`
- Configure the Supabase, email, and `FRONTEND_ORIGIN` variables from the table above in the Railway backend service.
- Railway supplies `PORT`; Spring Boot is configured to use it.

### Vercel frontend

- Import the same GitHub repository as a Next.js project.
- Set `BACKEND_API_URL` to the public HTTPS URL of the Railway backend.
- Add `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` only if Google Maps features are required.

After configuring or changing environment variables, redeploy the relevant service. Do not place backend secrets in Vercel’s `NEXT_PUBLIC_*` variables or in source control.

## API overview

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/api/auth/signup` | Register a user and optional emergency contacts |
| `POST` | `/api/auth/login` | Sign in |
| `POST` | `/api/auth/forgot-password` | Request password reset |
| `POST` | `/api/auth/reset-password` | Reset a password |
| `GET`, `PATCH` | `/api/user/profile?id={userId}` | Read or update a profile |
| `GET`, `POST`, `PUT`, `DELETE` | `/api/emergency-contacts` | Manage emergency contacts |
| `POST` | `/api/sos/alert` | Save an SOS alert and notify contacts |
| `GET` | `/api/sos/alerts?userId={userId}` | List a user’s SOS history |
| `PUT` | `/api/sos/alerts/resolve?id={alertId}` | Resolve an alert |

## Useful commands

```bash
npm run dev             # Start the Next.js development server
npm run build           # Build the frontend
npm run lint            # Run ESLint
npm run backend:run      # Start Spring Boot through Maven
npm run backend:build    # Package the Spring Boot backend
```

## Project limitations

This project is intended for learning and demonstration. It is not a replacement for emergency services. The current authentication flow stores the signed-in user in browser storage, and the API does not yet enforce authenticated ownership on every operation. Add server-side authentication and authorization, validate ownership for every record, and review privacy and reliability requirements before real-world use. SMS delivery is not implemented. SOS photos are attached to notification emails but are not stored in the database; camera capture depends on browser support and user permission.
