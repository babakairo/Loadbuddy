# Loadbuddy — Zimbabwe Logistics Marketplace

A production-ready logistics marketplace platform connecting shippers with transporters across Zimbabwe.

```
Load Owner (Shipper) → Posts Load → Transporters Bid → Shipper Accepts → Transport Happens
```

---

## Architecture

```
loadbuddy/
├── apps/
│   ├── api/           ← NestJS backend (TypeScript, Prisma, PostgreSQL)
│   └── web/           ← Next.js 14 frontend (App Router, Tailwind CSS)
├── docker-compose.yml ← Local dev environment
└── package.json       ← Workspace root
```

**Tech Stack:**
| Layer | Tech |
|-------|------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, React Query, Zustand |
| Backend | NestJS, TypeScript, Prisma ORM |
| Database | PostgreSQL 15 |
| Cache | Redis 7 |
| Auth | JWT (access 15m + refresh 7d, token rotation) |
| Container | Docker + Docker Compose |

---

## Quick Start

### Prerequisites
- Node.js 18+
- Docker + Docker Compose
- Yarn

### 1. Clone and install

```bash
git clone https://github.com/your-org/loadbuddy.git
cd loadbuddy
yarn install
```

### 2. Configure environment

```bash
# API
cp apps/api/.env.example apps/api/.env
# Edit with your secrets (JWT secrets MUST be changed for production)

# Web
cp apps/web/.env.local.example apps/web/.env.local
```

**Key environment variables (`apps/api/.env`):**

```env
DATABASE_URL="postgresql://loadbuddy:loadbuddy_secret@localhost:5432/loadbuddy_db"
JWT_ACCESS_SECRET=your_super_secret_min_32_chars
JWT_REFRESH_SECRET=another_super_secret_min_32_chars
FRONTEND_URL=http://localhost:3000
```

### 3. Start infrastructure (Postgres + Redis)

```bash
docker-compose up postgres redis -d
```

### 4. Run database migrations + seed

```bash
cd apps/api
yarn db:migrate    # Creates all tables
yarn db:seed       # Seeds demo users, routes, loads
```

### 5. Start development servers

```bash
# From repo root — starts both API and Web concurrently
yarn dev

# Or separately:
yarn dev:api   # http://localhost:3001
yarn dev:web   # http://localhost:3000
```

### 6. Access the app

| URL | Description |
|-----|-------------|
| http://localhost:3000 | Frontend |
| http://localhost:3001/api/docs | Swagger API docs |
| http://localhost:3001/api/v1 | REST API base |

---

## Demo Credentials (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@loadbuddy.co.zw | Admin@1234! |
| Shipper | tinashe@agroexports.co.zw | Shipper@1234! |
| Shipper | chipo@buildmaster.co.zw | Shipper@1234! |
| Transporter | tatenda@fastfreight.co.zw | Transporter@1234! |
| Transporter | blessing@roadkinglogistics.co.zw | Transporter@1234! |

---

## Running with Docker (full stack)

```bash
# Copy env files first, then:
docker-compose up --build

# Run migrations in the running API container:
docker-compose exec api yarn db:migrate
docker-compose exec api yarn db:seed
```

---

## API Reference

Full Swagger docs available at `http://localhost:3001/api/docs`

### Authentication
```
POST /api/v1/auth/register   — Register new user
POST /api/v1/auth/login      — Login
POST /api/v1/auth/refresh    — Refresh access token
POST /api/v1/auth/logout     — Revoke refresh token
GET  /api/v1/auth/me         — Current user profile
```

### Loads
```
GET    /api/v1/loads              — Browse available loads (filters: city, date, budget, status)
GET    /api/v1/loads/my           — Shipper's own loads
GET    /api/v1/loads/stats        — Analytics (Admin)
GET    /api/v1/loads/:id          — Load detail with bids
POST   /api/v1/loads              — Create load (Shipper)
PATCH  /api/v1/loads/:id/accept-bid/:bidId  — Accept bid (Shipper)
PATCH  /api/v1/loads/:id/status   — Update status (Transporter/Admin)
DELETE /api/v1/loads/:id          — Cancel load (Shipper)
```

### Bids
```
POST   /api/v1/loads/:loadId/bids  — Submit bid (Transporter)
GET    /api/v1/loads/:loadId/bids  — View bids (Shipper/Admin)
GET    /api/v1/bids/my             — Transporter's bid history
PATCH  /api/v1/bids/:bidId/withdraw — Withdraw pending bid
```

### Admin
```
GET   /api/v1/admin/dashboard              — Platform stats
GET   /api/v1/admin/users                  — All users
PATCH /api/v1/admin/users/:id/status       — Suspend/activate user
PATCH /api/v1/admin/transporters/:id/verify — Verify transporter
GET   /api/v1/admin/loads                  — All loads
```

---

## Load State Machine

```
OPEN ──────────────────────────────────────────────────► CANCELLED
 │                                                            ▲
 ▼ (first bid)                                               │
BIDDING ──────────────────────────────────────────────────── │
 │                                                           │
 ▼ (shipper accepts)                                         │
ASSIGNED ────────────────────────────────────────────────── │
 │                                                           │
 ▼ (transporter starts)
IN_TRANSIT
 │
 ▼ (transporter delivers)
DELIVERED
```

Invalid transitions are rejected with a 400 error. All transitions are recorded in `load_status_history` for auditing.

---

## Database Schema (ERD Summary)

```
users ──────────────────────────────────────────────────────
  id, email, firstName, lastName, phone, role, status

transporter_profiles (1:1 with users where role=TRANSPORTER)
  userId, companyName, vehicleType, vehicleCapacity, isVerified, rating

vehicles (many transporter_profiles)
  transporterProfileId, make, model, plateNumber, vehicleType, capacityTons

loads (many shippers/users)
  shipperId, pickupCity, deliveryCity, tonnage, budget, status

bids (many loads × transporters, UNIQUE constraint)
  loadId, transporterId, proposedPrice, status

load_status_history (audit trail)
  loadId, fromStatus, toStatus, changedById

routes (Zimbabwe city reference)
  pickupCity, deliveryCity, distanceKm, estimatedHrs
```

**Key indexes:**
- `loads(status)`, `loads(pickupCity)`, `loads(deliveryCity)`, `loads(shipperId)`
- `bids(loadId)`, `bids(transporterId)`
- `users(email)`, `users(role)`

---

## Project Structure

```
apps/api/src/
├── auth/           # JWT auth, login, register, refresh
├── loads/          # Core load management + state machine
├── bids/           # Bidding system
├── transporter/    # Transporter profiles + vehicles
├── admin/          # Admin operations + analytics
├── users/          # User repository
├── prisma/         # Prisma service + module
└── common/         # Guards, decorators, filters, interceptors

apps/web/src/
├── app/
│   ├── (auth)/     # Login + Register pages
│   └── (dashboard)/
│       ├── shipper/      # Shipper dashboard + loads + load detail
│       ├── transporter/  # Transporter dashboard + browse + bids
│       └── admin/        # Admin dashboard
├── components/
│   ├── loads/      # LoadCard, BidModal, StatusBadge, CreateLoadForm
│   ├── layout/     # Sidebar
│   └── ui/         # StatsCard, PageHeader
├── lib/            # API client (axios + interceptors), utils
├── store/          # Zustand auth store
└── types/          # Shared TypeScript types
```

---

## Scalability Notes

### Current MVP Design
- Monorepo with service/repository separation — ready to split into microservices
- Repository pattern — swap from Prisma to direct SQL if needed
- JWT stateless auth — scales horizontally without sticky sessions
- Response interceptor — consistent API contract, easy to version

### Ready to Add (no schema changes needed)
- **Redis caching**: Add `@nestjs/cache-manager` for load listings
- **WebSockets**: Add `@nestjs/websockets` for live bid notifications
- **Rate limiting**: Already configured via `@nestjs/throttler`
- **Commission billing**: Add `commission_rate` and `transactions` table
- **GPS tracking**: Add `load_tracking` table with coordinates + timestamps
- **Rating system**: Schema has `rating` + `ratingCount` fields on TransporterProfile

### For national scale (future)
- Split into microservices: auth-service, load-service, notification-service
- Add message queue (BullMQ/RabbitMQ) for bid notifications
- Add Elasticsearch for load search
- CDN for file uploads (vehicle/cargo photos)
- Add Prometheus + Grafana for monitoring

---

## Security Checklist

- [x] JWT access tokens expire in 15 minutes
- [x] Refresh token rotation (old token invalidated on use)
- [x] bcrypt password hashing (cost factor 12)
- [x] Input validation with class-validator (whitelist mode)
- [x] Rate limiting via @nestjs/throttler (100 req/min)
- [x] Helmet.js security headers
- [x] CORS restricted to frontend URL
- [x] Role-based access control on all endpoints
- [x] SQL injection protection via Prisma parameterized queries
- [x] No secrets in code (all via environment variables)
- [ ] TODO (post-MVP): HTTPS/TLS termination at load balancer
- [ ] TODO (post-MVP): IP-based fraud detection
- [ ] TODO (post-MVP): 2FA for admin accounts

---

## Monetization (Future)

The platform is designed with commission billing in mind:

1. Add `commission_rate` (default: 3%) to system config
2. When load status transitions to `DELIVERED`, calculate: `commission = assignedBid.proposedPrice × commission_rate`
3. Create `Transaction` record
4. Integrate with Paynow/EcoCash/ZimSwitch payment gateway
5. Escrow: hold transporter payment until delivery confirmed

---

## Contributing

```bash
# Run tests
yarn workspace @loadbuddy/api test

# Lint
yarn workspace @loadbuddy/api lint
yarn workspace @loadbuddy/web lint

# Generate Prisma client after schema changes
yarn workspace @loadbuddy/api db:generate

# Create new migration
yarn workspace @loadbuddy/api db:migrate
```

---

Built for Zimbabwe. Ready to scale nationally.
