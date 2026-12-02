# স্বরূপ (Swarup): Bangla Personality Test

A Bangla 16-type personality test with a paid premium report (bKash / Nagad / Rocket) and an admin dashboard.
It runs entirely on Cloudflare's free tier: **Cloudflare Pages** for the site, **Pages Functions** for the API and **D1** for the database.

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Vite, React Router
- **Backend:** Cloudflare Pages Functions (`/functions`) and a D1 (SQLite) database
- **Payments:** manual Send Money with TrxID verification (works today), plus an optional bKash Tokenized Checkout API that unlocks reports automatically

---

## Deploy in about 10 minutes

### 1. Push to GitHub
Upload this folder to a new GitHub repository. `node_modules`, `dist` and `.dev.vars` are already in `.gitignore`.

### 2. Create the D1 database
Cloudflare dashboard → **Storage & Databases → D1 → Create** → name it `swarup-db`.
You don't need to run any SQL, because the tables are created automatically on the first request. `schema.sql` is included if you prefer to create them yourself.

### 3. Create the Pages project
Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git** → pick your repo.

| Setting | Value |
|---|---|
| Framework preset | `None` (or Vite) |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | *(leave empty)* |

Node 22 is selected automatically through `.node-version`.

### 4. Add the database binding *(required)*
Pages project → **Settings → Bindings → Add → D1 database**
- Variable name: **`DB`** (exactly this)
- Database: `swarup-db`

### 5. Add environment variables *(required)*
Pages project → **Settings → Variables and Secrets** (choose *Encrypt* for the secrets):

| Name | Value |
|---|---|
| `ADMIN_PASSWORD` | a strong password for `/admin` |
| `SESSION_SECRET` | any long random string |

### 6. Redeploy
Go to **Deployments → Retry deployment**. Bindings and variables only take effect on a new deployment.

### 7. Set up payments
Open `https://your-site.pages.dev/admin`, log in, go to **সেটিংস** (Settings) and enter:
- the price (default ৳100)
- your bKash / Nagad / Rocket numbers, and whether each one is a Personal, Merchant or Agent account
- which methods are turned on

---

## How payments work

### Manual (works immediately, no merchant account)
1. The user clicks **পূর্ণ রিপোর্ট খুলুন** (Unlock full report), sends money to your number, and enters their sender number and TrxID.
2. The payment shows up in **Admin → পেমেন্ট** (Payments) as pending, and the sidebar badge shows the count.
3. Check the TrxID, number and amount in your bKash or Nagad app, then click **অনুমোদন দিন** (Approve). The user's report unlocks right away, and their result page checks for updates every 15 seconds.
4. **বাতিল করুন** (Reject) takes an optional reason that the user will see.

Fraud guards: each TrxID can only be used once, only one pending payment is allowed per result, and phone numbers and TrxIDs are format-checked. Bangla digits are accepted.

### bKash automatic (optional)
If you have a **bKash merchant account** with Tokenized Checkout access, add these environment variables:

| Name | Value |
|---|---|
| `BKASH_MODE` | `sandbox` or `production` |
| `BKASH_APP_KEY` | from bKash |
| `BKASH_APP_SECRET` | from bKash |
| `BKASH_USERNAME` | from bKash |
| `BKASH_PASSWORD` | from bKash |

Redeploy, then turn on **স্বয়ংক্রিয় বিকাশ পেমেন্ট** (Automatic bKash payment) in Admin → Settings. Users will then see a **বিকাশ দিয়ে সরাসরি পেমেন্ট করুন** (Pay directly with bKash) button. They pay on bKash's own page and the report unlocks automatically through `/api/bkash/callback`. Manual methods stay available alongside it.

---

## Admin dashboard (`/admin`)
- **সারসংক্ষেপ** (Overview): tests today and in total, revenue, premium conversion rate, pending payments, a 14-day tests chart, a 14-day revenue chart, and the type distribution
- **পেমেন্ট** (Payments): pending, approved and rejected payments, search by TrxID, phone number or result code, approve or reject, and undo a wrong approval
- **ফলাফল** (Results): search every result, grant or revoke premium manually (for refunds and support), delete a result
- **সেটিংস** (Settings): price, payment numbers and account types, bKash API switch, a note on the payment page, CSV export

---

## How the test works
- 60 original Bangla statements, 12 per dimension, worded half toward each end of the scale to cancel out the habit of agreeing with everything (`shared/questions.ts`)
- 7-point scale scored −3 to +3, which gives a 50–100% score for each dimension (`shared/scoring.ts`)
- 5 dimensions: Mind (E/I), Energy (N/S), Nature (T/F), Tactics (J/P), Identity (A/T), giving codes like `INFP-T`
- 4 groups (চিন্তক, আদর্শবাদী, অভিভাবক, কর্মবীর) and 4 strategies, which combine Mind with Identity
- Scoring is recomputed on the server, so answers can't be tampered with in the browser
- **Premium report content lives only on the server** (`functions/_lib/premium/`) and is sent only once a result is unlocked, so it can't be read in the browser before payment. The report changes with the user's percentages (slight, moderate or strong lean on each dimension).

---

## Local development
```bash
npm install
npm run preview        # builds, then runs the site + API + local D1 at http://localhost:8788
```
`.dev.vars` holds the local admin password (`admin123`). Change it, and never commit it.

For hot-reload while editing the UI, run `npm run preview` in one terminal and `npm run dev` in another. Vite proxies `/api` to port 8788.

## Project map
```
shared/            questions, scoring, 16 type profiles, brand settings (used by both sides)
src/pages/         Home, Test, Result, Unlock (checkout), Types, TypeDetail, Theory, MyResults
src/admin/         Admin dashboard
src/components/    Emblem (generated kantha-stitch type emblems), TraitBars, PremiumReport
functions/api/     results, payments, settings, stats, bkash/*, admin/*
functions/_lib/    DB schema, auth, bKash client, premium report content
```

To rename the brand, edit `shared/site.ts`, the `<title>` in `index.html`, and `public/favicon.svg`.
new update