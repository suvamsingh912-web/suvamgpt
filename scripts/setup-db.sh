#!/usr/bin/env bash
set -euo pipefail

# ─────────────────────────────────────────────────────────────
# SuvamGPT — Local PostgreSQL setup script
# ─────────────────────────────────────────────────────────────
# Prerequisites:
#   - PostgreSQL 16+ installed and running on localhost:5432
#   - Node.js 20+ and npm installed
#
# Usage:
#   chmod +x scripts/setup-db.sh
#   ./scripts/setup-db.sh
#
# Environment variables read from .env:
#   DATABASE_URL   (default: postgresql://postgres:password@localhost:5432/suvamgpt)
# ─────────────────────────────────────────────────────────────

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

info()  { echo -e "${CYAN}[INFO]${NC}  $1"; }
ok()    { echo -e "${GREEN}[OK]${NC}    $1"; }
warn()  { echo -e "${YELLOW}[WARN]${NC}  $1"; }
err()   { echo -e "${RED}[ERROR]${NC} $1"; }

# ── Check prerequisites ─────────────────────────────────────

info "Checking prerequisites..."

# Node.js
if ! command -v node &>/dev/null; then
  err "Node.js is not installed. Install it from https://nodejs.org"
  exit 1
fi

# npm
if ! command -v npm &>/dev/null; then
  err "npm is not installed."
  exit 1
fi

# psql
if ! command -v psql &>/dev/null; then
  warn "psql not found — checking for PostgreSQL availability via pg_isready..."
fi

if command -v pg_isready &>/dev/null; then
  if pg_isready -q 2>/dev/null; then
    ok "PostgreSQL is running"
  else
    err "PostgreSQL is installed but NOT running."
    echo ""
    echo "  Start it with one of:"
    echo "    sudo service postgresql start"
    echo "    sudo pg_ctlcluster 16 main start"
    echo "    brew services start postgresql@16"
    echo ""
    exit 1
  fi
else
  # Check common install paths
  if [ -f "/usr/lib/postgresql/16/bin/psql" ]; then
    warn "PostgreSQL is installed but pg_isready is not on PATH"
  elif [ -f "/Applications/Postgres.app/Contents/Versions/16/bin/psql" ]; then
    ok "PostgreSQL.app detected"
  else
    err "PostgreSQL does not appear to be installed."
    echo ""
    echo "  Install it:"
    echo "    macOS:  brew install postgresql@16"
    echo "    Ubuntu: sudo apt-get install postgresql postgresql-client"
    echo "    Windows: https://www.postgresql.org/download/windows/"
    echo ""
    exit 1
  fi
fi

# ── Load environment ────────────────────────────────────────

if [ -f .env ]; then
  set -a
  source .env
  set +a
  info "Loaded environment from .env"
else
  warn "No .env file found — using defaults"
fi

DATABASE_URL="${DATABASE_URL:-postgresql://postgres:password@localhost:5432/suvamgpt}"

# Extract db name from connection string
DB_NAME=$(echo "$DATABASE_URL" | sed -n 's|.*/\([^?]*\).*|\1|p')
DB_NAME="${DB_NAME:-suvamgpt}"

# ── Create database if it doesn't exist ─────────────────────

info "Ensuring database '${DB_NAME}' exists..."

# Try with default superuser first, then fallback to 'postgres'
CREATEDB_SQL="SELECT 1 FROM pg_database WHERE datname = '${DB_NAME}';"
DB_EXISTS=$(psql -U postgres -tAc "$CREATEDB_SQL" 2>/dev/null || echo "")

if [ "$DB_EXISTS" != "1" ]; then
  info "Creating database '${DB_NAME}'..."
  createdb -U postgres "${DB_NAME}" 2>/dev/null || {
    # Fallback: try without -U flag (some setups use peer auth)
    createdb "${DB_NAME}" 2>/dev/null || {
      err "Could not create database. Try running with a superuser:"
      echo "  sudo -u postgres createdb ${DB_NAME}"
      exit 1
    }
  }
  ok "Database '${DB_NAME}' created"
else
  ok "Database '${DB_NAME}' already exists"
fi

# ── Run Prisma migrations ───────────────────────────────────

info "Running Prisma migrations..."
if npx prisma migrate dev --name init 2>&1; then
  ok "Migrations applied successfully"
else
  warn "Migration failed — trying 'prisma db push' instead..."
  npx prisma db push 2>&1
  ok "Schema pushed to database"
fi

# ── Generate Prisma client ──────────────────────────────────

info "Generating Prisma client..."
npx prisma generate 2>&1
ok "Prisma client generated"

# ── Seed the database ───────────────────────────────────────

info "Seeding database with sample data..."
if npx prisma db seed 2>&1; then
  ok "Database seeded successfully"
else
  warn "Seeding failed — the database may be empty"
fi

# ── Done ────────────────────────────────────────────────────

echo ""
echo -e "${GREEN}═══════════════════════════════════════════════${NC}"
echo -e "${GREEN}  Database setup complete!${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════${NC}"
echo ""
echo "  Connection: ${DATABASE_URL}"
echo ""
echo "  Demo accounts:"
echo "    Admin:  admin@suvamgpt.com / admin123!"
echo "    Demo:   demo@suvamgpt.com  / demo123!"
echo ""
echo "  Start the dev server:"
echo "    npm run dev"
echo ""
