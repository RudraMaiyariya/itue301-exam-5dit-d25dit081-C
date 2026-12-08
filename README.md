# SwiftParcel Courier Booking & Tracking System

**Course:** ITUE301 — Advanced Web Development Frameworks (Set A)  
**Student Repo:** `itue301-exam-5dit-d25dit081-C`

SwiftParcel replaces manual phone bookings and spreadsheet tracking with a React (Vite) + Express.js + MongoDB (Mongoose) platform featuring JWT authentication, role-based access control, lazy-loaded agent tooling, `node-cache` hub caching, and non-blocking `EventEmitter` notifications.

---

## 1. MongoDB Setup

1. Ensure local MongoDB Community Server is running on `127.0.0.1:27017` (or provide a MongoDB Atlas URI in `backend/.env`).
2. Seed the database with 4 Gujarat regional hubs (including 1 non-operational hub), a demo customer, a demo agent, and initial parcels:
   ```bash
   cd backend
   npm run seed
   ```
   **Seeded Credentials:**
   - **Customers:** `rudra@swiftparcel.in`, `meet@swiftparcel.in`, `harshil@swiftparcel.in` (`Customer@123`)
   - **Agent:** `shafin@swiftparcel.in` (`Agent@123`)

---

## 2. Backend Run Instructions (`/backend`)

```bash
cd backend
npm install
cp .env.example .env   # Configure PORT, MONGO_URI, JWT_SECRET, CLIENT_ORIGIN
npm run seed
npm start              # Or: node server.js
```

The API listens on `http://localhost:5000` (all endpoints under `/api/v1/`).

---

## 3. Frontend Run Instructions (`/frontend`)

```bash
cd frontend
npm install
cp .env.example .env   # Set VITE_API_URL=http://localhost:5000/api/v1
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 4. Lazy-Loading Bundle Size Evidence (Task 2)

Measured from `npm run build` (`vite build`) before and after converting `AgentPanel` to `React.lazy(() => import('./pages/AgentPanel'))` with `<Suspense>`:

| Build Configuration | Main JS Bundle (`index-*.js`) | Gzipped Size | Separate `AgentPanel` Chunk |
| --- | --- | --- | --- |
| **Before Lazy Loading** | `180.06 kB` | `57.71 kB` | None (bundled in main) |
| **After Lazy Loading** | `177.92 kB` | `57.55 kB` | `3.47 kB` (`1.36 kB` gzip) |

---

## 5. Richardson Maturity Model Level (Task 3)

This API reaches **Level 2 (HTTP Verbs & Status Codes)** of the Richardson Maturity Model.  
It exposes distinct resource-oriented URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/parcels/:id/cancel`) paired with appropriate HTTP methods (`GET`, `POST`, `PATCH`) and standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without embedding HATEOAS hypermedia controls (`_links`) required for Level 3.

---

## 6. Hub Cache Response-Time Evidence (Task 5b)

Measured across 3 cache `MISS` requests (after `PATCH /api/v1/hubs/:id` invalidation) and 3 consecutive cache `HIT` requests to `GET /api/v1/hubs`:

| Trial | Cache `MISS` Time (ms) | Cache `HIT` Time (ms) |
| --- | --- | --- |
| **Run 1** | `7.35 ms` | `1.55 ms` |
| **Run 2** | `15.14 ms` | `13.22 ms` |
| **Run 3** | `9.62 ms` | `1.82 ms` |
| **Average** | **`10.70 ms`** | **`5.53 ms`** |

Cache `HIT` responses are roughly twice as fast on average because `node-cache` serves the serialized hub array directly from RAM instead of querying MongoDB over the socket.

---

## 7. Scaling Analysis: 3 Backend Instances Behind a Load Balancer (Task 5d)

If SwiftParcel runs 3 Express instances behind a load balancer, both `node-cache` and the in-process `EventEmitter` break stateless service design because each instance maintains isolated process memory. Calling `PATCH /api/v1/hubs/:id` on Instance 1 only clears Instance 1's local `node-cache`, leaving Instances 2 and 3 serving stale hub data until their 60s TTL expires; similarly, `EventEmitter` notifications are confined to the originating process and are silently lost if that container restarts before the 2-second async SMS finishes. To make the backend truly stateless and horizontally scalable, replace `node-cache` with a shared **Redis** cache (single source of truth with atomic key invalidation) and replace the in-process `EventEmitter` with a durable distributed message queue/broker such as **BullMQ (Redis)** or **RabbitMQ** so any worker can reliably process notifications.
