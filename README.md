# ParcelPath — Delivery Tracking System

A full-stack MERN application for creating shipments, looking up parcels, and tracking delivery progress.

## Requirements

- Node.js 18 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

## Quick start

1. Install the root, server, and client dependencies:

   ```bash
   npm run install:all
   ```

2. Create `server/.env` (or copy `server/.env.example`) and configure MongoDB:

   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/delivery_tracking
   CLIENT_ORIGIN=http://localhost:5173
   ```

3. Start MongoDB, then run the frontend and API together:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:5173](http://localhost:5173).

The API runs at `http://localhost:5000/api`. The API health check is `http://localhost:5000/api/health`.

## Features

- Overview dashboard with shipment totals, active deliveries, delivered parcels, and exceptions.
- Create shipments with sender/recipient details, destination, delivery date, and service type.
- Search shipments by tracking number, recipient, or destination; filter by shipment status.
- Update a shipment’s status from the shipment list.
- Public-style tracking lookup by tracking number, with a chronological status history.
- MongoDB persistence through Mongoose and input validation on the API.
- Responsive layout for desktop and mobile.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check API availability |
| GET | `/api/shipments` | List shipments; supports `search` and `status` query parameters |
| GET | `/api/shipments/stats` | Get dashboard totals |
| POST | `/api/shipments` | Create a shipment |
| GET | `/api/shipments/:id` | Get a shipment by MongoDB ID |
| PATCH | `/api/shipments/:id/status` | Update shipment status |
| GET | `/api/shipments/track/:trackingNumber` | Find a shipment by tracking number |

New shipments receive a generated tracking number such as `PP-2026-123456`.

## Production

Build the React application with `npm run build`. Deploy the `client/dist` directory to a static host and deploy the Express server separately with `MONGODB_URI` and `CLIENT_ORIGIN` configured for your deployment.
