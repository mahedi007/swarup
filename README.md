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

## What's free and what's paid
Like 16Personalities, the result page is **free**. It has 4 sections: Personality traits, Career path, Personal growth and Relationships. **One payment** (default ৳100, changeable in Admin → পেমেন্ট সেটিংস) unlocks:
- **6 locked deep-dives**, two each in Career, Growth and Relationships, plus an "inner world" profile
- **12 extra trait scores** (perfectionism, resilience, emotional intelligence, empathy, assertiveness, leadership, creativity, self-discipline, adaptability, risk-taking, optimism, sociability). These are worked out from the same 60 answers, and each one is compared with the **real average of everyone of that type** on your site (blended with a model estimate until there's enough data).
- **Relationship analysis**: pick a context (partner, friend, family, coworker), then choose the other person's type or enter their result code for an exact percentage-based comparison.
- **7 mini-tests**: work environment, leadership style, career values, conflict style, communication style, learning style and burnout risk
- **AI mentor**: chat in Bangla with answers based on the person's results (setup below)
- **Personal growth guide**: a printable, PDF-ready guide with growth practices, a 4-week plan and journaling prompts

All paid content is served by the server only after payment.

## AI mentor setup (optional, free)
Choose one:
- **Google Gemini (best Bangla):** get a free API key at https://aistudio.google.com, then add `GEMINI_API_KEY` under Cloudflare Pages → Settings → Variables and Secrets (Encrypt). Optionally set `GEMINI_MODEL` (default `gemini-2.5-flash`).
- **Cloudflare Workers AI:** go to Settings → Bindings → Add → Workers AI and name it `AI`. Optionally set `WORKERS_AI_MODEL` (default `@cf/google/gemma-3-12b-it`).

Redeploy afterwards. In Admin → পেমেন্ট সেটিংস you can switch the mentor on or off and set a daily question limit per user (default 20). Without a key, the mentor shows "not available" and nothing breaks.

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

## Editing content, brand and logo (`/admin` → কনটেন্ট ও ব্র্যান্ড)
No code needed. Everything below is saved in D1 and shows on the live site as soon as you save it:
- **ব্র্যান্ড ও লোগো** (Brand & logo): site name, English name, tagline and description (used for Google and Facebook previews), plus a logo upload (SVG is best; PNG/JPG/WEBP up to 300KB also work). The logo is also used as the browser-tab icon. You can choose whether to show the name next to the logo.
- **পাতার লেখা** (Page text): every heading, paragraph and button on every page, grouped by page (home, test, result, payment popup, types, theory, my results, footer).
- **১৬টি ধরন** (16 types): each type's name, tagline, description, strengths, weaknesses and careers.
- **পূর্ণ রিপোর্ট** (Full report): all premium chapters for each type, plus the paragraphs that change with each person's percentages. These are never sent to the browser before payment.
- **প্রশ্নাবলি** (Questions): reword any of the 60 statements. Change only the wording, not the meaning, or the scoring will be wrong.
- **মাত্রা, দল ও কৌশল** (Dimensions, groups & strategies): the names and descriptions of the 5 dimensions, the 4 groups (including their colours) and the 4 strategies.
- **বিখ্যাত ব্যক্তিত্ব** (Famous people): the carousel at the bottom of each type page. Edit names and roles, add or remove people, and optionally paste an image link (https://…) for each person. People without an image get a designed avatar.

Every section has an **আগের লেখায় ফেরান** (Restore original text) button that resets it to the built-in text.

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
shared/            questions, scoring, 16 type profiles, editable page copy (copy.ts), brand settings
src/pages/         Home, Test, Result, MiniTest, Guide, Unlock (checkout), Types, TypeDetail, Theory, MyResults
src/admin/         Admin dashboard
src/components/    Character (full-body vector characters), TraitBars, UnlockPanel, Modal, Wave, result/* (locked sections, extra traits, tools)
src/admin/         Admin dashboard + ContentEditor
functions/api/     results, payments, settings, stats, content, logo, premium/[id]/* (tools, relation, guide, mentor), bkash/*, admin/*
functions/_lib/    DB schema, auth, bKash client, premium content, mini-tests, extra-trait averages
```

To rename the brand, use Admin → কনটেন্ট ও ব্র্যান্ড (Content & brand). The defaults live in `shared/site.ts` and `shared/copy.ts`.

## মন্তব্য ও রেটিং

প্রতিটি ধরনের পাতা আর ফলাফল পাতার নিচে ব্যবহারকারীরা ১–৫ তারা রেটিং দিয়ে মতামত লিখতে পারেন। যিনি পরীক্ষা দিয়ে ফলাফল পাতা থেকে লিখেছেন, তাঁর নামের পাশে “পরীক্ষায় INFJ” ধরনের ব্যাজ দেখায়।

- অ্যাডমিন → **মন্তব্য**: প্রকাশ, লুকানো, মুছে ফেলা আর সবার জন্য দৃশ্যমান উত্তর দেওয়া যায়।
- অ্যাডমিন → **সেটিংস**: মন্তব্য পুরোপুরি বন্ধ রাখা, অথবা “প্রকাশের আগে অনুমোদন লাগবে” চালু করা যায়।
- স্প্যাম ঠেকাতে লুকানো হানিপট ঘর আছে, আর একই IP থেকে ১০ মিনিটে সর্বোচ্চ ৩টি মন্তব্য নেওয়া হয় (IP সংরক্ষণ হয় না, শুধু তার হ্যাশ)।

## বিখ্যাত ব্যক্তিত্বের স্লাইডার

ধরনের পাতা আর ফলাফল পাতার নিচে পুরো প্রস্থের একটি স্লাইডার থাকে। প্রত্যেক ব্যক্তির জন্য অ্যাডমিন → কনটেন্ট → বিখ্যাত ব্যক্তিত্ব থেকে নাম, পরিচয়, “কেন?” বোতামের লেখা আর ছবি বা ইলাস্ট্রেশনের লিংক দেওয়া যায়। ছবি না দিলে সাইটের নিজস্ব ধাঁচে আঁকা একটি মুখহীন অবয়ব দেখায় — এটা ইচ্ছাকৃত, যাতে বাস্তব মানুষের ভুল চেহারা না আঁকা হয়। নিজের আঁকা বা লাইসেন্স করা ইলাস্ট্রেশন (PNG/SVG, স্বচ্ছ পটভূমি) দিলে সবচেয়ে ভালো দেখায়।

## ভিজিটর হিসাব (অ্যাডমিন → ভিজিটর)

প্রতিটি পাতা খোলার হিসাব মোবাইল, ডেস্কটপ আর ট্যাবলেট আলাদা করে রাখা হয়: এই মুহূর্তে কতজন সাইটে আছেন, কোন পাতায় আছেন, আজ/৭/৩০/৯০ দিনের পেজ ভিউ আর আলাদা ভিজিটর, প্রতিদিনের চার্ট আর পাতাভিত্তিক তালিকা। বট, সার্চ ইঞ্জিন আর অ্যাডমিন পাতা গোনা হয় না। কোনো কুকি বা বাইরের অ্যানালিটিক্স লাগে না।

সেটিংস → “লাইভ দর্শক” চালু করলে ধরনের পাতা আর ফলাফল পাতার কোণে “এই পাতায় এখন X জন” দেখায়।

## নম্বর না দেখিয়ে পেমেন্ট (QR)

সেটিংসে প্রতিটি মাধ্যমের নিচে অ্যাপের “My QR” থেকে নেওয়া QR ছবি আপলোড করুন, তারপর “নম্বর লুকিয়ে শুধু QR দেখান” চালু করুন। তখন নম্বরটি ব্রাউজারে পাঠানোই হয় না; পেমেন্ট পাতায় শুধু QR আর “QR ছবি সেভ করুন” বোতাম থাকে, যাতে একই ফোন থেকে পেমেন্টকারীরা গ্যালারি থেকে QR স্ক্যান করতে পারেন।

## SupportKori ও ইমেইলে পেমেন্ট

সেটিংস → SupportKori-তে আপনার পাতার লিংক দিয়ে চালু করুন। ক্রেতা পেমেন্ট পাতায় “SupportKori” ট্যাব থেকে আপনার পাতায় গিয়ে পেমেন্ট করবেন, বার্তায় ফলাফল কোড লিখবেন, তারপর সাইটে নিজের নাম জমা দেবেন। SupportKori ড্যাশবোর্ডে নাম আর কোড মিলিয়ে অ্যাডমিন → পেমেন্ট থেকে অনুমোদন দিন।

সেটিংস → “ইমেইলে যোগাযোগ” চালু থাকলে পেমেন্ট পাতার নিচে একটি ইমেইল বোতাম দেখায় (ডিফল্ট ঠিকানা mahedi.pro@gmail.com), যাতে ফলাফল কোড নিজে থেকে বসানো থাকে।

## চরিত্রের ছবি বদলানো

অ্যাডমিন → কনটেন্ট ও ব্র্যান্ড → “চরিত্রের ছবি” থেকে যেকোনো ধরনের দাঁড়ানো চরিত্রের জায়গায় নিজের ইলাস্ট্রেশন (SVG/PNG, স্বচ্ছ পটভূমি, লম্বালম্বি, ৬৫০KB পর্যন্ত) দিতে পারেন। ফলাফল পাতা, ধরনের পাতা, সব ধরনের তালিকা আর প্রথম পাতায় সেটাই দেখাবে।

## শিশুদের পরীক্ষা (/kids)

প্রথম থেকে পঞ্চম শ্রেণির শিশুদের জন্য ২০টি দুই-উত্তরের প্রশ্ন। ফলাফলে শুধু শিশুর গুণ, শেখার ধরন, পছন্দের খেলা আর বাবা-মা ও শিক্ষকদের জন্য টিপস থাকে; কোনো পেমেন্ট বা সম্পর্কের অংশ নেই। শিশুর উত্তর বা ফলাফল সার্ভারে সংরক্ষণ হয় না। পাতার লেখা অ্যাডমিন → পাতার লেখা → “শিশুদের পরীক্ষা” থেকে বদলানো যায়; প্রশ্ন আর ধরনের বর্ণনা আছে `shared/kids.ts` ফাইলে।
