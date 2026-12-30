# Haven & Oak

## Run locally

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

The React app runs on Vite and the Express API runs on port 4000. Product, newsletter, consultation, and order data are stored in `data/store.json` during local development.

## Payments

Cash on delivery is available without extra setup. Secure card checkout uses Stripe Checkout and stays disabled until a Stripe secret key is configured in `.env`:

```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
APP_URL=http://localhost:5173
ADMIN_ACCESS_KEY=replace-with-a-long-private-random-key
```

Use Stripe test keys while developing. To receive payment status updates locally, forward Stripe events to `http://localhost:4000/api/stripe/webhook`. The app verifies Stripe webhook signatures before updating an order. Never put the secret key in frontend code or commit `.env`.

## Order dashboard

Set a private `ADMIN_ACCESS_KEY` in `.env`, open `/admin/orders`, and enter that same key. The dashboard lists order time, customer contact, delivery address, items, payment type, and payment status. Order data stays behind the server-side admin-key check.

## Contact form email

The contact form stores every inquiry in `data/store.json` and, when SMTP is configured, emails it to `CONTACT_TO_EMAIL`.

For Gmail:

1. Enable 2-Step Verification on the Gmail account.
2. Open Google Account → Security → App passwords.
3. Create an app password for Mail.
4. Set `SMTP_USER=tarunrana01214@gmail.com`, `SMTP_PASS=<16-character-app-password>`, `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`, and `CONTACT_TO_EMAIL=tarunrana01214@gmail.com` in `.env`.
5. Restart `npm run dev`.

Never commit the app password or paste it into chat.

Haven & Oak staff can update each order's fulfillment status from Confirmed to Processing, Dispatched, Delivered, or Cancelled. Customers can use `/track-order` with their order reference and checkout email to view the current fulfillment stage, payment state, delivery estimate, and order items.
