# SuvamGPT — Complete Setup Guide

This guide walks you through every service you need to sign up for and configure.

---

## 📋 Prerequisites

- **Node.js 20+** — installed
- **Git** — installed
- A **Vercel** account (free) — for deployment

---

## 1. 🗄️ Database — Neon (Serverless Postgres)

[Sign up for Neon Free Tier](https://console.neon.tech/signup)

1. Click the link above and create an account (GitHub signup works)
2. Create a new project (name it `suvamgpt`)
3. Go to **Connection Details** → copy the **connection string** (starts with `postgres://`)
4. Paste it as `DATABASE_URL` in `.env`

**After signing up, run:**
```bash
# Apply migrations
npx prisma migrate dev --name init

# Seed with demo data
npx prisma db seed
```

---

## 2. 🤖 AI Provider API Keys

### OpenAI (GPT-4o, DALL-E, embeddings)
[Get OpenAI API Key](https://platform.openai.com/api-keys)

1. Sign up / log in → **API Keys** → **Create new secret key**
2. Copy the key → paste as `OPENAI_API_KEY` in `.env`

### Google Gemini
[Get Gemini API Key](https://aistudio.google.com/app/apikey)

1. Sign up → **Get API Key** → **Create API Key**
2. Copy → paste as `GEMINI_API_KEY` in `.env`

### Anthropic Claude
[Get Anthropic API Key](https://console.anthropic.com/settings/keys)

1. Sign up → **API Keys** → **Create Key**
2. Copy → paste as `ANTHROPIC_API_KEY` in `.env`

### DeepSeek
[Get DeepSeek API Key](https://platform.deepseek.com/api_keys)

1. Sign up → **API Keys** → **Create API Key**
2. Copy → paste as `DEEPSEEK_API_KEY` in `.env`

### Groq (Llama/Mixtral — ultra fast)
[Get Groq API Key](https://console.groq.com/keys)

1. Sign up → **API Keys** → **Create API Key**
2. Copy → paste as `GROQ_API_KEY` in `.env`

### Mistral
[Get Mistral API Key](https://console.mistral.ai/api-keys/)

1. Sign up → **API Keys** → **Create API Key**
2. Copy → paste as `MISTRAL_API_KEY` in `.env`

---

## 3. 🔐 OAuth Providers (Optional)

### Google OAuth
[Google Cloud Console](https://console.cloud.google.com/apis/credentials)

1. Create a project → **OAuth consent screen** → **Credentials** → **Create OAuth 2.0 Client ID**
2. Add redirect URI: `http://localhost:3000/api/auth/callback/google`
3. Copy `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to `.env`

### GitHub OAuth
[GitHub OAuth Apps](https://github.com/settings/developers)

1. **New OAuth App** → fill in details
2. Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
3. Copy `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` to `.env`

---

## 4. 🚀 Deploy to Vercel

[Deploy to Vercel](https://vercel.com/new)

1. Click the link above and **Import** your Git repository
2. Vercel auto-detects Next.js — keep default settings
3. Add all environment variables from `.env` in the Vercel dashboard
4. Click **Deploy**

Your app will be live at `https://your-project.vercel.app`

---

## 5. ▶️ Running Locally

```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Apply database migrations
npx prisma migrate dev --name init

# Seed demo data
npx prisma db seed

# Start dev server
npm run dev
```

### Demo Accounts (after seeding)
| Role  | Email                 | Password  |
|-------|----------------------|-----------|
| Admin | admin@suvamgpt.com   | admin123! |
| Demo  | demo@suvamgpt.com    | demo123!  |

---

## 6. 🧪 Running Tests

```bash
# Unit & integration tests
npm test

# E2E tests (requires dev server running)
npx playwright test --project=chromium

# Production build
npm run build
```

---

## 7. 🔧 Optional Services

These can be configured later — the app works without them:

| Service       | Purpose                    | Signup Link |
|--------------|----------------------------|-------------|
| Pinecone     | Vector embeddings (RAG)    | [Sign up](https://www.pinecone.io/) |
| Upstash Redis| Caching & rate limiting    | [Sign up](https://upstash.com/) |
| AWS S3       | File storage               | [Sign up](https://aws.amazon.com/s3/) |
| Stripe       | Payments & billing         | [Sign up](https://stripe.com/) |
| PostHog      | Analytics                  | [Sign up](https://posthog.com/) |
| Sentry       | Error monitoring           | [Sign up](https://sentry.io/) |

---

## Quick `.env` Reference

```env
# Required
DATABASE_URL=postgresql://...
NEXTAUTH_SECRET=<generate with: openssl rand -base64 32>
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000

# AI Providers (add as many as you want)
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=...
ANTHROPIC_API_KEY=sk-ant-...
DEEPSEEK_API_KEY=...
GROQ_API_KEY=gsk_...
MISTRAL_API_KEY=...

# OAuth (optional)
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
```
