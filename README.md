# FrameSpace — Photography Community Platform

A full-stack, editorial photography community built with **React + TypeScript + Vite + Tailwind CSS**, **NestJS + Prisma**, **MySQL / Google Cloud SQL**, and **Cloudinary**.

## Features

- **Landing Page**: Editorial hero, live community stats, featured photography grid, popular categories, and featured photographers.
- **Explore Feed**: Responsive masonry gallery with live search (title, description, tags, username), category filtering, tag filtering, newest/popular sorting, pagination, loading skeletons, and empty states.
- **Authentication & Authorization**: Registration & login (email or username), bcrypt password hashing, JWT authentication, persistent sessions, rate limiting, and `USER`/`ADMIN` role-based access control.
- **User Profiles & Follows**: Profiles with avatar upload, bio, location, website, followers/following lists, follow/unfollow toggles, photographs tab, and collections tab.
- **Photograph Uploads**: Drag-and-drop upload with format/size validation, client-side preview, Cloudinary image hosting, public/private visibility, tags, edit, and delete with ownership enforcement.
- **Photograph Details, Likes & Comments**: High-resolution display, views counter, like/unlike (duplicate-safe), threaded comment posting & deletion, related photographs, and reporting.
- **Collections**: Create, edit, delete public or private collections; save/remove photographs from any photo card or detail page.
- **Photography Challenges**: Active, upcoming, and completed challenges with entry submissions and withdrawals; admin creation and deletion.
- **Admin Dashboard**: Protected moderation console with community metrics, user suspension & role management, photograph featuring/moderation, report workflow, and challenge management.

## Architecture

```text
FrameSpace/
├── client/                  # React + TypeScript + Vite + Tailwind (Vercel)
│   ├── vercel.json
│   └── src/
│       ├── components/      # Reusable UI components
│       ├── context/         # AuthContext, ToastContext
│       ├── layouts/         # SiteLayout
│       ├── pages/           # All application pages
│       ├── services/        # Axios client & formatters
│       └── types/           # Shared TypeScript interfaces
├── server/                  # NestJS + Prisma REST API (Render)
│   ├── prisma/
│   │   ├── schema.prisma    # 11 relational models with indexes & cascades
│   │   ├── migrations/      # SQL migrations
│   │   └── seed.ts          # Idempotent categories, challenges, & showcase seed
│   └── src/
│       ├── admin/
│       ├── auth/
│       ├── categories/
│       ├── challenges/
│       ├── cloudinary/
│       ├── collections/
│       ├── comments/
│       ├── common/          # Guards, decorators, Prisma exception filter
│       ├── follows/
│       ├── likes/
│       ├── photos/
│       ├── prisma/
│       ├── reports/
│       └── users/
├── render.yaml              # Render Web Service blueprint
└── package.json
```

## Local Setup

### Prerequisites
- Node.js 20+ (22 LTS recommended)
- MySQL 8.x running locally (or a reachable MySQL instance)
- Cloudinary account (required only for uploading new photographs/avatars)

### 1. Install Dependencies
```bash
npm install
npm run install:all
```

### 2. Configure Environment Variables

Copy `server/.env.example` to `server/.env`:
```env
PORT=3000
NODE_ENV=development
DATABASE_URL="mysql://root:YOUR_MYSQL_PASSWORD@localhost:3306/framespace_db"
JWT_SECRET="replace-with-a-long-random-secret"
JWT_EXPIRES_IN="7d"
FRONTEND_URL="http://localhost:5173"
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

Copy `client/.env.example` to `client/.env`:
```env
VITE_API_URL=http://localhost:3000/api
```

### 3. Migrate & Seed the Database
```bash
cd server
npx prisma migrate deploy
npx prisma generate
npm run seed
```

To optionally seed an administrator account during seeding (without hardcoding credentials in source):
```bash
SEED_ADMIN_EMAIL="admin@yourdomain.com" \
SEED_ADMIN_PASSWORD="StrongPassword123!" \
SEED_ADMIN_USERNAME="admin" \
npm run seed
```
Or register normally via `/register` and promote via SQL:
```sql
UPDATE User SET role = 'ADMIN' WHERE email = 'you@example.com';
```

### 4. Run Locally
```bash
npm run dev
```
- Frontend: `http://localhost:5173`
- API Health Check: `http://localhost:3000/api/health`

## Production Deployment

### 1. Database — Google Cloud SQL (MySQL 8)
1. Create a Cloud SQL **MySQL 8.0** instance and database `framespace_db`.
2. Create a dedicated application user (do not use `root`).
3. **Security & TLS**:
   - Enable **SSL/TLS enforcement** ("Allow only SSL connections") in Cloud SQL → Connections → Security.
   - Download the server CA certificate (`server-ca.pem`).
   - Add authorized networks carefully (Render outbound static IPs, or use the Cloud SQL Auth Proxy in a private setup).
   - Format `DATABASE_URL` with TLS:
     ```env
     DATABASE_URL="mysql://APP_USER:APP_PASSWORD@CLOUD_SQL_IP:3306/framespace_db?sslaccept=strict"
     ```
     (If providing a custom CA cert on the host, pass `&sslcert=/etc/secrets/server-ca.pem`.)
   - Never commit certificates or database credentials to GitHub.

### 2. Image Storage — Cloudinary
1. Create a Cloudinary account and copy your **Cloud Name**, **API Key**, and **API Secret**.
2. Add them to your Render service environment variables:
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`

### 3. Backend — Render Web Service
1. Push this repository to GitHub.
2. In Render, choose **New → Blueprint** and select the repo (it reads `render.yaml`), **or** create a Web Service manually with:
   - **Root Directory**: `server`
   - **Build Command**: `npm ci && npx prisma generate && npm run build`
   - **Start Command**: `npx prisma migrate deploy && npm run start:prod`
   - **Health Check Path**: `/api/health`
3. Set the required environment variables in Render Dashboard:
   - `DATABASE_URL`
   - `JWT_SECRET` (auto-generated via `render.yaml`)
   - `JWT_EXPIRES_IN=7d`
   - `FRONTEND_URL=https://your-app.vercel.app`
   - `NODE_ENV=production`
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
4. Verify `https://<your-render-service>.onrender.com/api/health` returns `{ "status": "ok", "database": "connected" }`.

### 4. Frontend — Vercel
1. Import the GitHub repository in Vercel.
2. Set **Root Directory** to `client`.
3. Add environment variable:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
4. Deploy. `client/vercel.json` automatically configures SPA rewrites and security headers.
5. Copy the resulting Vercel URL into Render's `FRONTEND_URL` variable so CORS allows it explicitly.

## Key API Endpoints

All endpoints are prefixed with `/api`:

- **Health**: `GET /health`
- **Auth**: `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/logout`
- **Users**: `GET /users/featured`, `GET /users/:username`, `PATCH /users/me`, `POST /users/me/avatar`, `GET /users/:username/{followers,following,photos,collections}`, `POST|DELETE /users/:id/follow`
- **Categories**: `GET /categories`, `POST /categories` (admin), `DELETE /categories/:id` (admin)
- **Photos**: `GET /photos`, `GET /photos/featured`, `GET /photos/stats`, `GET /photos/:id`, `POST /photos` (multipart), `PATCH /photos/:id`, `DELETE /photos/:id`
- **Likes & Comments**: `POST|DELETE /photos/:id/like`, `GET|POST /photos/:id/comments`, `DELETE /comments/:id`
- **Collections**: `GET /collections/mine`, `GET /collections/:id`, `POST /collections`, `PATCH /collections/:id`, `DELETE /collections/:id`, `POST /collections/:id/photos`, `DELETE /collections/:id/photos/:photoId`
- **Challenges**: `GET /challenges?status=`, `GET /challenges/:id`, `POST /challenges/:id/entries`, `DELETE /challenges/:id/entries/:photoId`, `POST|PATCH|DELETE /challenges` (admin)
- **Reports**: `POST /reports`
- **Admin**: `GET /admin/stats`, `GET|PATCH /admin/users`, `GET|PATCH|DELETE /admin/photos`, `GET|PATCH /admin/reports`
