# L&F frontend + backend integration

This package contains **replacement frontend source files** for the Next.js project you uploaded, plus a new Express/MySQL backend. It is an integration patch, not a complete copy of your original Next.js project: your ZIP did not contain `package.json`, `app/globals.css`, `next.config.*`, or `tsconfig.json`, so keep those original files unchanged.

## What is connected

- Home page: loads the three newest active reports from MySQL; search sends the keyword to `/items?q=...`.
- Browse Items: loads active reports and filters by keyword, category, and LOST/FOUND type.
- Report Item: submits LOST and FOUND reports to MySQL.
- My Reports: retrieves reports created from the same browser's anonymous owner token and lets that browser mark its own report as resolved.
- Public report cards never show owner tokens or contact information.

## Part A — Put the files in the right places

1. Make a backup copy of your existing project.
2. Extract this ZIP.
3. Open your original Next.js project in VS Code.
4. Copy the contents of `lf-frontend/` into the matching locations in your original project. Allow the listed source files to be replaced:
   - `app/page.tsx`
   - `app/items/page.tsx`
   - `app/report/page.tsx`
   - `app/my-items/page.tsx`
   - `components/ItemCard.tsx`
   - `lib/api.ts`
   - `lib/types.ts`
   - `lib/owner.ts` (new file)
5. Keep your original `app/layout.tsx`, `components/Navbar.tsx`, `components/Footer.tsx`, `app/globals.css`, `package.json`, and all other project configuration. The existing Navbar and Footer already link to the correct Next.js routes.
6. In the Next.js project root, create `.env.local` with:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```

7. Restart Next.js after creating/changing `.env.local`.

## Part B — Create the MySQL database

1. Open MySQL Workbench and connect to your local MySQL Server.
2. Open `lf-backend/database/schema.sql` from the extracted ZIP.
3. Copy its SQL into a Workbench query tab and execute it.
4. If you already created `lost_found_db.reports` using the earlier tutorial, do **not** run the CREATE TABLE statement again to alter it. Check whether `owner_token_hash` exists:

   ```sql
   USE lost_found_db;
   SHOW COLUMNS FROM reports;
   ```

   If `owner_token_hash` is missing, run these two statements once:

   ```sql
   ALTER TABLE reports ADD COLUMN owner_token_hash CHAR(64) NULL;
   CREATE INDEX idx_reports_owner ON reports (owner_token_hash);
   ```

   If the column or index already exists, do not add it again.
5. Verify the table:

   ```sql
   SELECT * FROM lost_found_db.reports;
   ```

## Part C — Configure and start the backend

1. Copy the extracted `lf-backend` folder to a convenient location. You can keep it beside your Next.js project.
2. Open the `lf-backend` folder in a VS Code terminal.
3. Install packages:

   ```bash
   npm install
   ```

4. Copy `.env.example` to a new file named `.env` in `lf-backend`.
5. Edit `.env` and replace `PUT_YOUR_MYSQL_PASSWORD_HERE` with the password for your local MySQL `root` account (or use a dedicated MySQL user). Keep `.env` private; never commit it to GitHub.
6. Check `DB_NAME=lost_found_db` and `DB_PORT=3306`. If your MySQL server uses a different port, enter that port.
7. Keep `FRONTEND_ORIGIN=http://localhost:3000` for local Next.js development. Add any other local origin you actually use, separated by commas.
8. Start the backend:

   ```bash
   npm run dev
   ```

9. Keep this terminal open. You should see:

   ```text
   MySQL Database Connected Successfully!
   L&F backend listening at http://localhost:5000
   ```

10. Test the health endpoint in your browser: `http://localhost:5000/api/health`. It should return `api: "ok"` and `database: "connected"`.

## Part D — Start the Next.js frontend

1. Open a second VS Code terminal in your original Next.js project root (the folder containing its `package.json`).
2. Install the original frontend dependencies if you have not already:

   ```bash
   npm install
   ```

3. Start Next.js:

   ```bash
   npm run dev
   ```

4. Open `http://localhost:3000`.
5. Keep both terminal windows running: one for Express and one for Next.js.

## Part E — Test the full application

1. Open `/report?type=LOST`, submit a test lost item, and confirm the success message.
2. Open `/report?type=FOUND`, submit a test found item.
3. Open `/items`; both active reports should appear. Try the keyword search and category/type filters.
4. Return to `/`; the three newest active reports should appear in Recent Listings.
5. Open `/my-items` in the same browser; the two reports you created should appear. Mark one as resolved.
6. Refresh `/items`; the resolved report should no longer appear in public active listings.
7. In MySQL Workbench, run:

   ```sql
   SELECT id, report_type, item_name, category, location, item_date,
          status, created_at
   FROM lost_found_db.reports
   ORDER BY created_at DESC;
   ```

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check API and MySQL connection |
| POST | `/api/reports` | Create a LOST or FOUND report |
| GET | `/api/reports` | Get active public reports; supports `search`, `type`, `category`, `limit` |
| GET | `/api/reports/mine` | Get reports belonging to this anonymous browser token |
| PATCH | `/api/reports/:id/resolve` | Mark your own report as resolved |

The frontend sends a random 256-bit anonymous token in the `x-owner-token` header. The backend stores only its SHA-256 hash in MySQL. The token stays in that browser's local storage, so clearing browser storage or switching browsers/devices means My Reports will not find the old reports. This is a simple anonymous prototype ownership mechanism, not a substitute for full account authentication and account recovery in a production system.

## Important: local development versus your existing Vercel URL

Your uploaded HTML showed that the frontend has also been deployed to Vercel. A frontend running at `localhost:3000` can call a backend running at `localhost:5000` on the same computer. But a Vercel-hosted frontend cannot use your personal computer's `localhost` as its backend, and a hosted backend cannot directly reach a MySQL server that exists only on your laptop.

For deployment, host the Express backend and MySQL database on services reachable from the internet, configure the backend's `FRONTEND_ORIGIN` with your exact Vercel origin, and set the Vercel environment variable `NEXT_PUBLIC_API_URL` to the hosted backend URL ending in `/api`. Do not expose your MySQL port publicly or put database credentials in frontend environment variables.

## Troubleshooting

- **ECONNREFUSED / database disconnected:** Start MySQL Server and verify `.env` host, port, username and password.
- **Failed to fetch:** Confirm Express is running on port 5000 and `NEXT_PUBLIC_API_URL` is correct; restart Next.js after changing `.env.local`.
- **CORS blocked:** Add the exact frontend origin (including protocol and port) to `FRONTEND_ORIGIN`, then restart Express.
- **Unknown column `owner_token_hash`:** Run the one-time ALTER TABLE migration in Part B.
- **My Reports is empty on another browser:** Expected with this anonymous browser token design; it is stored per browser.
- **Old reports do not appear in My Reports:** Reports created before the owner-token feature have no owner association. New reports will be associated with the browser that created them.
