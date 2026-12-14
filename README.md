<<<<<<< HEAD
# Foodapp-DevOps-Project
=======
# FoodExpress – DevOps Practice Application

A starter food-delivery application built with React, Express, MongoDB and JWT authentication. It is intended for local development, Docker practice and later Minikube/Kubernetes deployment.

## Features in this starter
- Customer registration and login (JWT)
- Restaurant and food catalogue
- Cart and order placement
- Customer order history
- Admin-protected order listing and status updates (admin users must be provisioned securely)
- Health endpoint: `/api/health`
- Optional sample catalogue data using `SEED_DEMO=true`

## Requirements
- Node.js 20+ (Node 22 recommended)
- npm
- MongoDB 7+ locally, or Docker + Docker Compose

## Run with Docker Compose
From the repository root:

```bash
cp backend/.env.example backend/.env
# Set a strong JWT_SECRET in backend/.env if you run the backend directly.
docker compose -f docker/docker-compose.yml up --build
```

Open:
- Frontend: http://localhost:8080
- Backend health: http://localhost:5000/api/health

The Compose file uses a local development fallback JWT secret. Replace it before any shared deployment. Do not commit real secrets.

## Run without Docker
1. Start MongoDB locally.
2. In `backend/`, run `npm install`.
3. Copy `.env.example` to `.env` and set a strong `JWT_SECRET`.
4. Set `SEED_DEMO=true` in backend `.env` if you want sample restaurants and food.
5. Run `npm run dev`.
6. In `frontend/`, run `npm install`, copy `.env.example` to `.env`, then run `npm run dev`.

Frontend dev server: http://localhost:5173. Backend: http://localhost:5000.

## API overview
- `POST /api/auth/register` – create customer account
- `POST /api/auth/login` – login
- `GET /api/auth/me` – current user (Bearer token)
- `GET /api/restaurants` – list restaurants
- `GET /api/restaurants/:id/foods` – foods for a restaurant
- `GET /api/foods` – list available foods
- `POST /api/orders` – place an order (Bearer token)
- `GET /api/orders/mine` – current user's orders (Bearer token)
- `GET /api/orders` – list all orders (admin only)
- `PATCH /api/orders/:id/status` – update order status (admin only)
- `GET /api/health` – health check

## Important limitations before production
This is a learning starter, not a production-ready food delivery service. It does not include payment processing, rate limiting, email verification, password reset, image uploads, restaurant-owner authorization, audit logging, or comprehensive automated tests. Admin account provisioning should be implemented through a secure one-time process; do not expose public admin registration. Add validation, security headers, rate limiting, tests, and secret management before public deployment.

## Kubernetes next step
After the app works locally and images are built/pushed, add Kubernetes manifests for:
- Namespace
- MongoDB StatefulSet + PVC + Service
- Backend Deployment + Service
- Frontend Deployment + Service
- ConfigMap + Secret
- Ingress

For Kubernetes, keep MongoDB internal and use persistent storage. Set the backend `MONGO_URI` to the MongoDB Service DNS name, e.g. `mongodb://mongodb:27017/foodexpress`.
>>>>>>> 7bed2e4 (local run)
