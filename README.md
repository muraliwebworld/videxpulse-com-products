# VidexPulse.com — Official Products & Documentation Portal

The official Server-Side Rendered (SSR) showcase, documentation portal, and gated build distribution platform for **[VidexPulse](https://videxpulse.com)** (`github.com/muraliwebworld/videxpulse-com-products`).

Built with **Next.js 15 (App Router, SSR)**, **TypeScript**, **Tailwind CSS v4**, and **Node.js 26 (`node:sqlite` WAL mode)**, packaged as a single `node:26-alpine` container for **Coolify / Hostinger** deployment.

---

## Key Features

- **100% Server-Side Rendered (SSR) & SEO-Optimized**:
  - Every product, SDK, demo app, plugin, and legal page renders server-side on demand with unique `<title>`, `<meta name="description">`, `<meta name="keywords">`, canonical URLs, Open Graph / Twitter Card tags, and JSON-LD `SoftwareApplication` structured data.
  - Auto-generated `/sitemap.xml` and `/robots.txt`.
- **Gated Control Panel Build Distribution**:
  - Admin panel (`/admin`) to upload **VidexPulse Web Hosting Control Panel** builds securely into `/app/data/builds/` (outside webroot) with automatic SHA-256 checksums.
  - Registered & logged-in users can download the latest build (`GET /api/builds/latest/download`), with download audit logging.
  - Guests clicking **Download** are prompted via a clean **Register / Sign In** modal.
- **Complete Product Ecosystem Index**:
  - **VidexPulse Web Hosting Control Panel with AI** (`/products/control-panel`) — Full installation docs & gated download.
  - **VidexPulse Cloud** (`/products/videxpulse-cloud`) — 3-in-1 Push Notifications (Web Push, FCM, APNs), PWA Builder, and Website-to-Mobile App conversion.
  - **VidexPulse Expense Tracker** (`/products/expense-tracker`) — Privacy-first Android subscription & expense app (Kotlin, Jetpack Compose, Room, API 36).
  - **SDKs & Reference Demo Apps**: Separate SSR pages for Web, Android, and iOS SDKs and Android/iOS Demo Apps.
  - **WordPress Plugins**: VidexPulse Push & PWA (`/products/plugins/videxpulse-push-pwa`) and Push Notification for Post & BuddyPress (`/products/plugins/push-notification-buddypress`).
  - **Company & Legal Pages**: About Us (`/about`), Privacy Policy (`/privacy-policy`), and Terms & Conditions (`/terms-and-conditions`).

---

## Sitemap

| Route | Type | Description |
| :--- | :--- | :--- |
| `/` | SSR | Home page & product ecosystem overview |
| `/products/control-panel` | SSR | Control Panel with AI features, install docs & gated download |
| `/products/videxpulse-cloud` | SSR | VidexPulse Cloud overview & links to `https://videxpulse.cloud` |
| `/products/expense-tracker` | SSR | VidexPulse Expense Tracker Android app overview |
| `/products/sdks/web` | SSR | Web Push SDK documentation & GitHub link |
| `/products/sdks/android` | SSR | Android Push SDK documentation & GitHub link |
| `/products/sdks/ios` | SSR | iOS Push SDK documentation & GitHub link |
| `/products/demos/android` | SSR | Demo Android App (Push & PWA) |
| `/products/demos/ios` | SSR | Demo iOS App (Push & PWA) |
| `/products/plugins/videxpulse-push-pwa` | SSR | VidexPulse Push & PWA WordPress plugin |
| `/products/plugins/push-notification-buddypress` | SSR | Push Notification for Post & BuddyPress (WordPress.org) |
| `/about` | SSR | About VidexPulse |
| `/privacy-policy` | SSR | Privacy Policy |
| `/terms-and-conditions` | SSR | Terms & Conditions |
| `/login` & `/register` | Client/SSR | Customer sign-in and registration |
| `/admin` | SSR + Client | Admin build uploader, release manager & download logs |
| `/sitemap.xml` & `/robots.txt` | Generated | Search engine indexing configuration |

---

## Local Development

### Prerequisites
- **Node.js `26.x`** (uses built-in `node:sqlite`)

### Setup
```bash
git clone https://github.com/muraliwebworld/videxpulse-com-products.git
cd videxpulse-com-products
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:3000`.

### Production Build Check
```bash
npm run build
npm start
```

---

## Environment Variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `3000` | HTTP port inside container |
| `DATA_DIR` | `./data` (`/app/data` in Docker) | Directory for `videxpulse.db` and uploaded builds |
| `SITE_URL` | `https://videxpulse.com` | Canonical base URL for SEO metadata & `sitemap.xml` |
| `JWT_SECRET` | — | Long random secret for signing `httpOnly` session cookies |
| `ADMIN_EMAIL` | `admin@videxpulse.com` | Initial admin account email seeded on first boot |
| `ADMIN_PASSWORD` | `ChangeMeStrong123!` | Initial admin password seeded on first boot |

---

## Coolify / Hostinger Deployment

1. In **Coolify**, add a new resource pointing to `https://github.com/muraliwebworld/videxpulse-com-products`.
2. Choose **Dockerfile** build pack (exposes port `3000`, healthcheck on `/api/health`).
3. Mount a persistent volume to **`/app/data`** so SQLite (`videxpulse.db`) and uploaded Control Panel builds persist across redeployments.
4. Configure the environment variables (`SITE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`).
5. Deploy and sign in at `/login` with your admin credentials, then upload your Control Panel build at `/admin`.

---

## API Endpoints

- `GET /api/health` — Healthcheck endpoint for Coolify/Docker
- `POST /api/auth/register` — Register a customer account
- `POST /api/auth/login` — Sign in and set `httpOnly` JWT session cookie
- `POST /api/auth/logout` — Clear session cookie
- `GET /api/auth/me` — Current authenticated user
- `GET /api/admin/builds` — List uploaded builds & download logs (Admin only)
- `POST /api/admin/builds` — Upload new Control Panel build (`multipart/form-data`, Admin only)
- `DELETE /api/admin/builds?id=<id>` — Delete a build (Admin only)
- `GET /api/builds/latest/download` — Download latest Control Panel build (Authenticated users only)

---

## License

MIT License — built by **VidexPulse**.
