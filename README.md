# Crumb Ledger

A mobile-friendly MERN application for a small cake and brownie business. It includes a React interface (Create React App; no Vite), an Express API, and MongoDB storage.

## What is included

- **Dashboard:** daily/monthly sales, received income, monthly expenses, estimated net profit, outstanding balances, recent orders, customer count, low-stock alerts, and a six-month sales chart.
- **Products & inventory:** cakes, brownies, and other products; selling price, production cost, quantity, low-stock threshold, availability, expiry date, and manual stock adjustments.
- **Orders:** multiple products, discount, paid amount, payment method, delivery status, invoice number, inventory deduction, and printable invoices (use the browser's **Save as PDF** option).
- **Customers:** contact details, order history, total purchases, and outstanding balances.
- **Expenses:** categorized expense tracking for ingredients, packaging, transport, and more.
- **Reports:** date-filtered sales, expense, profit, and inventory reports; downloadable Excel workbook and complete JSON data backup.
- **Access protection:** owner login, hashed password, expiring JWTs, request validation, CORS restriction, security headers, and login rate limiting.
- **Signup:** create an account directly at `/signup`; the login page intentionally has no signup link. New accounts are signed in after creation.

The interface uses a light-green three-color bakery palette: pale green, sage, and deep forest green, supported by soft neutral backgrounds.

## Frontend structure

The React app is organized by responsibility:

```text
frontend/src/
  components/       Shared UI components and their CSS
  lib/              API client, formatting helpers, and data hook
  pages/            Login, dashboard, products, orders, customers, expenses, and reports
                    Each page has its own CSS file
  styles/           Shared base, app layout, and responsive styles
  App.js            Authentication and page navigation
  index.js          React entry point
```

The Express API follows the same separation:

```text
backend/src/
  models/           One Mongoose schema per collection
  controllers/      Request handling and business logic by domain
  routes/           Express routers mapped to those controllers
  middleware/       Authentication and centralized error handling
  utils/            Shared validation and async route helpers
  app.js            Express configuration and route mounting
  server.js         MongoDB connection and HTTP startup
```

## Requirements

- Node.js 20.19 or newer
- MongoDB Community Server running locally, or a MongoDB connection string

## Setup

1. Copy `backend/.env.example` to `backend/.env`.
2. Set `MONGODB_URI`, a random `JWT_SECRET` of at least 24 characters, and the owner name, email, and password. Use a password with at least 12 characters.

   On Windows PowerShell, create a random secret with:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

   Put the printed value after `JWT_SECRET=` in `backend/.env`. Do not use the example placeholder in production.
3. Install dependencies from the repository root:

   ```sh
   npm run install:all
   ```

4. Create or update the owner login:

   ```sh
   npm run seed
   ```

5. Start the API and React development server:

   ```sh
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) and sign in using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `backend/.env`.
   To create an account from the app, visit [http://localhost:3000/signup](http://localhost:3000/signup).

The API listens on port `5000` by default; CRA proxies `/api` requests to it. Express trusts loopback proxies by default for local development. In production, set `TRUST_PROXY` to the exact trusted proxy IP/subnet, or the number of proxy hops (for example `1` when there is exactly one proxy); do not set it to `true`. Set `CLIENT_ORIGIN` to the frontend origin if it differs from `http://localhost:3000`.

Signup is public by design, and all signed-in accounts currently access the same bakery records. Restrict access to the application if you do not want others creating accounts.

## Online hosting (Render)

The included [`render.yaml`](./render.yaml) deploys the frontend and API together as one web service. The default `starter` plan keeps the service running; free web services may sleep when idle and are not suitable when the app must be available anytime.

1. Push this project to a GitHub or GitLab repository and create a MongoDB database on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. In Atlas, create a database user, allow network access from Render's outbound IPs, and copy the database connection string. If you must allow `0.0.0.0/0`, understand that it opens network access broadly and protect the database with a strong unique password.
3. In Render, create a Blueprint from the repository. Set the prompted `MONGODB_URI` to the Atlas connection string. Render generates `JWT_SECRET` automatically.
4. Wait for the deployment to finish, then open its `onrender.com` URL and create the owner account at `/signup`. Keep that URL private and use a strong unique password.

The Node service builds and serves both the React app and `/api`; no separate static-site host or CORS configuration is needed. Render redeploys when changes are pushed to the connected branch. Back up the MongoDB database regularly; the app's JSON export is available after signing in.

**Access note:** signup is public, and every account can access the same bakery records. Anyone who can reach the app can create an account. Do not expose real business data publicly until you have restricted access or changed the signup/access model.

For other hosts, build the frontend with `npm run build --prefix frontend`, run `npm start --prefix backend` with `NODE_ENV=production`, `MONGODB_URI`, and a random `JWT_SECRET` of at least 24 characters, and expose port `PORT` (default `5000`). The service also needs `TRUST_PROXY` set to the number of trusted proxy hops, typically `1`.

## Notes

- Sales use the product price and production cost at the time of sale. Net profit is calculated as sales revenue minus estimated product costs and recorded expenses for the selected period.
- Sale creation decrements stock and restores it if saving the sale fails. For concurrent high-volume sales or multi-instance deployments, use a MongoDB replica set and database transactions.
- Invoice printing opens the system print dialog; select **Save as PDF** for a PDF invoice.
- Excel exports include a summary, sales, product-wise and customer-wise breakdowns, expenses with totals, and current inventory. The JSON backup includes products, customers, sales, and expenses.
