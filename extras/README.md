# AMS Backend

Backend for the Ad Management System (AMS) built with Node.js, Express, and PostgreSQL (Prisma).

## Prerequisites

- Node.js (v14+ recommended)
- PostgreSQL

## Setup

1.  **Install Dependencies**:
    ```bash
    cd backend
    npm install
    ```

2.  **Database Setup**:
    - Ensure your PostgreSQL database is running.
    - Create a database named `ams` (or update `.env` with your database name).
    - If you have the `ams.sql` file, you can import it to your database, or rely on Prisma migration (step 4).

3.  **Environment Variables**:
    - Copy `.env.example` to `.env`:
        ```bash
        cp .env.example .env
        ```
    - Update `DATABASE_URL` in `.env` with your credentials:
        ```
        DATABASE_URL="postgresql://username:password@localhost:5432/ams?schema=public"
        ```

4.  **Prisma Setup**:
    - Generate Prisma client:
        ```bash
        npx prisma generate
        ```
    - (Optional) Push schema to DB if starting fresh:
        ```bash
        npx prisma db push
        ```

## Running the Server

- Development mode:
    ```bash
    npm run dev
    ```

## API Endpoints

- **Auth**: `/api/auth/register`, `/api/auth/login`, `/api/auth/profile`
- **Data**: `/api/cities`, `/api/locations`, `/api/hoardings`
- **Transactions**: `/api/bookings`, `/api/payments`, `/api/reviews`

## Project Structure

- `src/config`: Configuration (DB, env)
- `src/controllers`: Request handlers
- `src/routes`: API routes
- `src/services`: Business logic
- `src/models`: Prisma models (in `prisma/schema.prisma`)
- `src/middleware`: Auth and validation middleware
- `src/utils`: Helper functions
