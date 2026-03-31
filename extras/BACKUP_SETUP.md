# PostgreSQL Real-Time Backup System Setup Guide

## Overview
This backend includes a real-time, event-based PostgreSQL backup system that utilizes Prisma extensions to detect data changes on all tables. It debounces the events and triggers a `pg_dump`. 

In **development** (`NODE_ENV=development`), backups are saved to the `backend/backups` directory.
In **production** (`NODE_ENV=production`), backups are uploaded to Supabase Storage and then deleted locally.

---

## 1. Local Windows Setup (Localhost)

When running the application locally on Windows, the backup service relies on the native `pg_dump.exe` utility provided by PostgreSQL.

### Step-by-Step Instructions:
1. Locate your PostgreSQL installation directory (e.g., `C:\Program Files\PostgreSQL\16\bin\`).
2. Verify that `pg_dump.exe` exists in that directory.
3. Open your backend `.env` file.
4. Set the `PG_DUMP_PATH` variable to the absolute path of `pg_dump.exe`. Use double backslashes (`\\`) in the path string.
   ```env
   PG_DUMP_PATH="C:\\Program Files\\PostgreSQL\\16\\bin\\pg_dump.exe"
   ```
5. Ensure `NODE_ENV=development`.
6. Start the server with `npm run dev`.
7. The system will create a `backups/` folder inside the backend root and store up to 5 SQL files locally.

---

## 2. Vercel Production Setup

Since Vercel is serverless, the local filesystem is ephemeral. The backup system solves this by uploading directly to Supabase Storage in production.

### Step-by-Step Instructions:
1. Go to your **Supabase Dashboard**.
2. Create a new Storage Bucket named `backups`. Ensure it is private (not public to users).
3. Obtain your `SUPABASE_URL` and `SUPABASE_KEY` (Service role key or anon key depending on your bucket policies).
4. In your **Vercel Dashboard**, go to your Project Settings > Environment Variables.
5. Add the following environment variables:
   - `NODE_ENV`: `production`
   - `DATABASE_URL`: Your Supabase connection string.
   - `SUPABASE_URL`: Your Supabase project URL.
   - `SUPABASE_KEY`: Your Supabase key.
   - `SUPABASE_BUCKET`: `backups`
6. Re-deploy your application on Vercel. 
7. *Note*: In serverless environments, Vercel may not have the `pg_dump` binary globally. If Vercel lacks `pg_dump`, consider running an external cron service that triggers the API endpoint, or ensure your build setup includes postgres client tools. See the `Backup API` section.

---

## 3. Manual Backup API

If you need to manually force a backup immediately (bypassing the 2-minute debounce delay):

**Endpoint:** `POST /api/admin/backup-now`
**Headers:** Require Admin Bearer Token (`Authorization: Bearer <token>`)

This will run the backup in the background. Note: On Vercel, serverless function timeouts are typically 10 to 60 seconds depending on your tier. If your database is huge, this might require a Vercel Pro account for extended durations if `pg_dump` isn't fast enough.

---

## 4. Restoring a Backup

Backups are generated in "plain-text SQL format".

### To restore using `psql`:

1. Open your terminal or command prompt.
2. Run the following command:
   ```bash
   psql -U your_username -d your_database_name -f path/to/backup.sql
   ```
   *Example:*
   ```bash
   psql -U postgres -d my_db -f C:\projects\my_app\backend\backups\backup_2026-02-28_10-00-00.sql
   ```

Do not use `pg_restore` for plain-text (`-F p`) SQL dumps, `psql` is the appropriate tool. 
Since these backups DO NOT include `--clean` commands, you must restore them on an empty schema, OR use them to recover specific lost rows.
