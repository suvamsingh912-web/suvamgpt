# Deployment Guide

## Prerequisites

- A PostgreSQL database (Railway, Supabase, Neon, AWS RDS, or local)
- Upstash Redis instance (or any Redis-compatible service)
- API keys for at least one AI provider
- An S3-compatible storage bucket (AWS S3, Cloudflare R2, MinIO, etc.)
- Stripe account (for billing)
- Sentry DSN (for error tracking)
- PostHog project (for analytics)

## Quick Deploy to Vercel

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/suvamgpt.git
git push -u origin main
```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New" → "Project"
   - Import your GitHub repository
   - Framework preset: Next.js
   - Root directory: `.`

3. **Environment Variables**
   Add all variables from `.env.example` in Vercel's dashboard

4. **Database Migration**
```bash
npx prisma migrate deploy
```

## Docker Deployment

### Prerequisites
- Docker & Docker Compose installed
- Domain name pointing to your server

### Steps

1. **Clone on server**
```bash
git clone https://github.com/yourusername/suvamgpt.git
cd suvamgpt
```

2. **Configure environment**
```bash
cp .env.example .env
nano .env  # Edit with your values
```

3. **Start services**
```bash
docker compose up -d
```

4. **Run migrations**
```bash
docker compose exec app npx prisma migrate deploy
```

5. **Seed database (optional)**
```bash
docker compose exec app npx prisma db seed
```

6. **Set up reverse proxy (Nginx)**
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
        proxy_buffering off;
    }
}
```

## Manual Server Deployment

### 1. Install Dependencies
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs postgresql redis-server
```

### 2. Build Application
```bash
npm ci
npm run build
```

### 3. Start with PM2
```bash
npm install -g pm2
pm2 start npm --name "suvamgpt" -- start
pm2 save
pm2 startup
```

## Database Migration Commands

```bash
# Create initial migration
npx prisma migrate dev --name init

# Apply migrations in production
npx prisma migrate deploy

# Generate Prisma client
npx prisma generate

# Seed demo data
npx prisma db seed
```

## Production Environment Checklist

- [ ] Strong NEXTAUTH_SECRET generated
- [ ] HTTPS enabled (Vercel/Cloudflare/LetsEncrypt)
- [ ] Database backups configured
- [ ] Rate limiting configured
- [ ] Monitoring (Sentry + PostHog) configured
- [ ] CDN for static assets
- [ ] Database connection pooling (pgBouncer for large scale)
- [ ] Redis for session caching enabled
- [ ] S3 bucket with proper CORS policy
- [ ] Stripe webhook endpoint configured
- [ ] Proper error pages configured
