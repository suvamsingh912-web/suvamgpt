# Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Client Browser                    │
└────────────────────┬────────────────────────────────┘
                     │ HTTPS
┌────────────────────▼────────────────────────────────┐
│              Next.js 16 Application                  │
│                                                      │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐  │
│  │  Pages/Routes │  │  API Routes  │  │ Middleware │  │
│  │  (React 19)   │  │  (Node.js)   │  │  (Auth)    │  │
│  └──────┬───────┘  └──────┬───────┘  └───────────┘  │
│         │                 │                         │
│  ┌──────▼─────────────────▼──────────────────────┐  │
│  │             Server Components                  │  │
│  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐  │  │
│  │  │ Auth   │ │ AI     │ │ Cache  │ │ DB     │  │  │
│  │  │ (Auth) │ │ Router │ │(Redis) │ │(Prisma)│  │  │
│  │  └────────┘ └────────┘ └────────┘ └────────┘  │  │
│  └────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
         │                 │                 │
┌────────▼─────┐  ┌───────▼──────┐  ┌──────▼──────┐
│  PostgreSQL   │  │    Redis     │  │  S3 Bucket   │
│  (Database)   │  │   (Cache)    │  │  (Storage)   │
└───────────────┘  └──────────────┘  └─────────────┘
         │
┌────────▼──────────────────────────────────────────┐
│              AI Provider Layer                     │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐   │
│  │OpenAI│ │Gemini│ │Claude│ │Deep  │ │Groq │   │
│  │      │ │      │ │      │ │Seek  │ │     │   │
│  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘   │
│              ┌──────────┐                        │
│              │ Pinecone │                        │
│              │ (Vector) │                        │
│              └──────────┘                        │
└──────────────────────────────────────────────────┘
```

## Data Flow

### Chat Request Flow
```
1. User sends message → ChatInput component
2. → ChatPage sends POST /api/chat
3. → NextAuth verifies JWT session
4. → Rate limiter checks Redis
5. → Create conversation in PostgreSQL (if new)
6. → Save user message to DB
7. → AI Router selects provider based on model
8. → Provider API called with streaming
9. → Stream response back via SSE
10. → Save assistant message to DB
11. → Log usage to usage_metrics
```

### File Upload Flow
```
1. User selects file → ChatInput component
2. → POST /api/files/upload (multipart)
3. → Auth verification
4. → File validation (type, size)
5. → Upload to S3-compatible storage
6. → Parse file content (PDF, DOCX, etc.)
7. → Store file metadata in PostgreSQL
8. → Return file URL and metadata
```

### Memory & RAG Flow
```
1. Extract key-value pairs from messages
2. → Store in PostgreSQL memories table
3. → On new conversation, retrieve relevant memories
4. → Inject into system prompt as context
5. → For RAG: embed document → store in Pinecone
6. → Query Pinecone for relevant chunks
7. → Inject chunks into context
```

## Component Architecture

### State Management (Zustand)
```
chat-store: conversations, messages, model selection
ui-store: sidebar state, theme, command palette
```

### Data Fetching (TanStack Query)
```
- Conversations list
- Conversation messages
- User profile data
- Usage statistics
- Agent list
```

## Security Architecture

### Authentication Flow
```
1. User visits protected route
2. NextAuth middleware checks session
3. No session → redirect to /auth/login
4. Valid session → render protected content
5. API routes use auth() from NextAuth v5
6. JWT tokens validated on each request
```

### Rate Limiting
```
1. Per-IP: 30 requests/minute
2. Per-User: 30 requests/minute
3. Based on plan: Free=100/day, Pro=unlimited
4. Redis-based sliding window counter
```

### Input Validation
- All API inputs validated with Zod schemas
- XSS protection through React's built-in escaping
- SQL injection prevention via Prisma parameterized queries
- CSRF protection via NextAuth built-in
- File upload validation (type, size limits)
