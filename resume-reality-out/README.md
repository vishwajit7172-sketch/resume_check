# Resume Reality Check

> "Think your resume is strong? Let's check."

Full-stack Next.js app with Claude AI scoring, brutal feedback, and Razorpay paywall.

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and fill in:

| Variable | Where to get it |
|---|---|
| `ANTHROPIC_API_KEY` | [console.anthropic.com](https://console.anthropic.com) |
| `RAZORPAY_KEY_ID` | [dashboard.razorpay.com](https://dashboard.razorpay.com) → Settings → API Keys |
| `RAZORPAY_KEY_SECRET` | Same as above |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Same as Key ID |

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploy to Vercel

```bash
# Install Vercel CLI if not already
npm i -g vercel

# Deploy
vercel

# Add env variables to Vercel dashboard or via CLI
vercel env add ANTHROPIC_API_KEY
vercel env add RAZORPAY_KEY_ID
vercel env add RAZORPAY_KEY_SECRET
vercel env add NEXT_PUBLIC_RAZORPAY_KEY_ID
```

---

## Architecture

```
src/
  app/
    page.tsx              # All 10 screens (client component)
    page.module.css       # All styles
    layout.tsx            # Root layout + metadata
    globals.css           # Global theme variables
    api/
      analyze/route.ts    # POST /api/analyze → Claude AI scoring
      create-order/route.ts  # POST /api/create-order → Razorpay
  lib/
    types.ts              # Shared TypeScript types
    fallback.ts           # Rule-based fallback if API fails
```

## App Flow

```
Landing → Role Selection → Loading (Claude API call) →
Score → Breakdown → Feedback → Gap → Action Plan →
Paywall (Razorpay) → Final
```

## Razorpay Notes

- Uses test keys in development → switch to live keys for production
- Amount is in paise: 19900 = ₹199
- Payment handler in `PaywallScreen` → redirects to Final screen on success
- To verify payments server-side, add webhook handling at `/api/razorpay-webhook`

---

## Monetization

- Free: Score + 3 feedback points + action plan (teaser)
- Paid (₹199): Full detailed report, roadmap, resume rewrite
- Viral loop: Share score → drives organic traffic
