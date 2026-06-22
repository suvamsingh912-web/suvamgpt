# SuvamGPT - AI Chat Platform

A modern, production-ready AI SaaS platform built with Next.js 16, offering a ChatGPT-like experience with support for multiple AI models, file analysis, web search, image generation, and more.

## Features

- **Multi-Model Chat** - Switch between GPT-4o, Gemini 2.0, Claude Sonnet, DeepSeek, Groq, and Mistral with one click
- **Streaming Responses** - Real-time AI responses with streaming
- **File Analysis** - Upload and analyze PDFs, documents, spreadsheets, presentations, and images
- **Web Search** - Real-time internet search with source citations
- **Image Generation** - Generate images with DALL-E 3
- **Image Analysis** - Analyze images with Vision AI (GPT-4o)
- **Memory System** - Long-term memory that remembers user preferences and context
- **RAG System** - Upload custom documents to build a knowledge base with Pinecone vector search
- **Custom AI Agents** - Create tailored agents with custom system prompts, tools, and model settings
- **Conversation Management** - Organize chats with folders, pinning, sharing, and search
- **Authentication** - Email/password, Google OAuth, and GitHub OAuth
- **Admin Panel** - User management, analytics, revenue dashboard, AI usage monitoring
- **Billing & Subscriptions** - Stripe integration for Free/Pro/Enterprise plans
- **Dark Mode** - Beautiful dark UI with light mode support
- **Responsive** - Mobile, tablet, and desktop optimized
- **Animations** - Framer Motion, particle backgrounds, glassmorphism, parallax effects

## Tech Stack

### Frontend
- [Next.js 16](https://nextjs.org/) - React framework
- [React 19](https://react.dev/) - UI library
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [TailwindCSS 4](https://tailwindcss.com/) - Utility-first CSS
- [Framer Motion](https://www.framer.com/motion/) - Animations
- [ShadCN UI](https://ui.shadcn.com/) - UI components
- [Zustand](https://github.com/pmndrs/zustand) - State management
- [TanStack Query](https://tanstack.com/query) - Data fetching
- [React Markdown](https://github.com/remarkjs/react-markdown) - Markdown rendering
- [Lucide Icons](https://lucide.dev/) - Icons

### Backend
- Next.js API Routes - Serverless API
- [Prisma 7](https://www.prisma.io/) - ORM with PostgreSQL adapter
- [NextAuth v5](https://authjs.dev/) - Authentication
- [Upstash Redis](https://upstash.com/) - Caching & rate limiting

### AI Providers
- [OpenAI](https://openai.com/) - GPT-4o, GPT-4o Mini, DALL-E 3, Embeddings
- [Google Gemini](https://ai.google.dev/) - Gemini 2.0 Flash, Gemini 2.0 Pro
- [Anthropic Claude](https://www.anthropic.com/) - Claude Sonnet 4
- [DeepSeek](https://deepseek.com/) - DeepSeek V3, DeepSeek R1
- [Groq](https://groq.com/) - Mixtral 8x7B, Llama 3.3 70B
- [Mistral](https://mistral.ai/) - Mistral Large

### Infrastructure
- [PostgreSQL](https://www.postgresql.org/) - Database
- [Pinecone](https://www.pinecone.io/) - Vector database
- [AWS S3](https://aws.amazon.com/s3/) - File storage (compatible)
- [Docker](https://www.docker.com/) - Containerization
- [GitHub Actions](https://github.com/features/actions) - CI/CD
- [Sentry](https://sentry.io/) - Error monitoring
- [PostHog](https://posthog.com/) - Product analytics

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 16+
- Redis (Upstash or local)
- npm or pnpm

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd suvamgpt
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# Required for the app to run
DATABASE_URL="postgresql://postgres:password@localhost:5432/suvamgpt"
NEXTAUTH_SECRET="generate-a-random-secret-here"
NEXTAUTH_URL="http://localhost:3000"

# At least one AI provider API key
OPENAI_API_KEY="sk-..."

# Optional but recommended
GEMINI_API_KEY="..."
ANTHROPIC_API_KEY="..."
DEEPSEEK_API_KEY="..."
```

### 3. Database Setup

```bash
# Run migrations
npx prisma migrate dev --name init

# Seed with demo data
npx prisma db seed
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Demo Credentials

After seeding:
- **Admin:** admin@suvamgpt.com / admin123!
- **Demo:** demo@suvamgpt.com / demo123!

## Project Structure

```
suvamgpt/
├── prisma/
│   ├── schema.prisma          # Database schema
│   ├── config.ts              # Prisma 7 configuration
│   └── seed.ts                # Database seed script
├── src/
│   ├── app/
│   │   ├── page.tsx           # Landing page
│   │   ├── layout.tsx         # Root layout
│   │   ├── globals.css        # Global styles
│   │   ├── admin/             # Admin panel
│   │   ├── agents/            # Agent builder
│   │   ├── auth/              # Login & Signup
│   │   ├── billing/           # Billing & plans
│   │   ├── chat/              # Chat interface
│   │   ├── dashboard/         # User dashboard
│   │   ├── profile/           # User profile
│   │   ├── settings/          # User settings
│   │   └── api/               # API routes
│   │       ├── auth/          # Authentication
│   │       ├── chat/          # Chat with streaming
│   │       ├── files/         # File upload
│   │       ├── memory/        # Memory CRUD
│   │       ├── search/        # Web search
│   │       ├── images/        # Image generation
│   │       ├── agents/        # Agent CRUD
│   │       └── admin/         # Admin stats
│   ├── components/
│   │   ├── ui/                # UI primitives
│   │   ├── layout/            # Layout components
│   │   ├── chat/              # Chat components
│   │   └── landing/           # Landing page components
│   ├── lib/
│   │   ├── ai/                # AI provider integrations
│   │   │   └── providers/     # OpenAI, Gemini, Claude, etc.
│   │   ├── db.ts              # Prisma client
│   │   ├── auth.ts            # NextAuth config
│   │   ├── cache.ts           # Redis cache
│   │   ├── file-handler.ts    # S3 file operations
│   │   ├── memory.ts          # Long-term memory
│   │   ├── vector-store.ts    # Pinecone integration
│   │   ├── search.ts          # Web search
│   │   ├── rate-limiter.ts    # Rate limiting
│   │   └── utils.ts           # Utility functions
│   ├── store/                 # Zustand stores
│   ├── types/                 # TypeScript types
│   └── hooks/                 # React hooks
├── docker-compose.yml         # Docker setup
├── Dockerfile                 # Docker image
└── .github/workflows/         # CI/CD
```

## API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/auth/[...nextauth]` | GET, POST | Authentication |
| `/api/auth/signup` | POST | User registration |
| `/api/chat` | POST | Chat with streaming response |
| `/api/files/upload` | POST | File upload to S3 |
| `/api/memory` | GET, POST, DELETE | Memory CRUD |
| `/api/search` | POST | Web search |
| `/api/images/generate` | POST | AI image generation |
| `/api/agents` | GET, POST | Agent management |
| `/api/admin/stats` | GET | Admin dashboard stats |

## Deployment

### Docker

```bash
docker compose up -d
```

### Vercel

1. Push to GitHub
2. Import repository on Vercel
3. Set environment variables
4. Deploy

### Environment Variables

See `.env.example` for all required and optional configuration.

## License

Private - All rights reserved.
