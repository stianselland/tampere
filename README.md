# Hackathon Demo Project

This is a full-stack app template that I use to build my own apps.


## Tech Stack

- Frontend: [Next.js](https://nextjs.org/docs), [Tailwind](https://tailwindcss.com/docs/guides/nextjs), [Shadcn](https://ui.shadcn.com/docs/installation), [Framer Motion](https://www.framer.com/motion/introduction/)
- Backend: [PostgreSQL](https://www.postgresql.org/about/), [Supabase](https://supabase.com/), [Drizzle](https://orm.drizzle.team/docs/get-started-postgresql), [Server Actions](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations)
- Auth: [Clerk](https://clerk.com/)
- Payments: [Stripe](https://stripe.com/)

## Prerequisites

You will need accounts for the following services.

They all have free plans that you can use to get started.

- Create a [GitHub](https://github.com/) account
- Create a [Supabase](https://supabase.com/) account
- Create a [Clerk](https://clerk.com/) account
- Create a [Stripe](https://stripe.com/) account
- Create a [Vercel](https://vercel.com/) account

You will likely not need paid plans unless you are building a business.

## Environment Variables

```bash
# DB
DATABASE_URL=
# Access Supabase Studio here: http://127.0.0.1:54323/project/default

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/login # do not change
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/signup # do not change

# Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PAYMENT_LINK_YEARLY=
NEXT_PUBLIC_STRIPE_PAYMENT_LINK_MONTHLY=
```

## Initial Setup

1. Clone the repository
2. Copy `.env.example` to `.env.local` and fill in the environment variables from above
3. Run `npm install` to install dependencies
4. Push the database schema: `npx drizzle-kit push`
5. (Optional) Seed the database: `npx bun db/seed`

## Running the Application

You'll need three terminal windows to run the complete development environment:

### Terminal 1: Database (Supabase)
```bash
npx supabase start
```
This starts the local PostgreSQL database. First run may take a few minutes to download Docker images.

- Database UI available at: http://127.0.0.1:54323/project/default

### Terminal 2: Development Server
```bash
npm run dev
```
This starts the Next.js development server with Turbopack.

- Application available at: http://localhost:3000

### Terminal 3: Stripe Webhooks (Optional - only needed for payment testing)
```bash
# First install Stripe CLI if you haven't already
brew install stripe/stripe-cli/stripe  # macOS
# Or download from: https://stripe.com/docs/stripe-cli

# Login to Stripe
stripe login

# Forward webhooks to your local server
stripe listen --forward-to localhost:3000/api/stripe-webhook
```
This forwards Stripe webhook events to your local endpoint. Copy the webhook signing secret (starts with `whsec_`) and add it to your `.env.local` file as `STRIPE_WEBHOOK_SECRET`.

## Quick Start Summary

```bash
# Terminal 1
npx supabase start

# Terminal 2
npm run dev

# Terminal 3 (optional, for payments)
stripe listen --forward-to localhost:3000/api/stripe-webhook
```

## Admin Access

To enable admin features:

1. Sign up/login to create an account
2. Get your user ID from [Clerk Dashboard](https://dashboard.clerk.com)
3. Run: `npx tsx scripts/set-admin.ts user_YOUR_ID_HERE`
4. Refresh the app - you'll see "Admin Panel" in the sidebar
