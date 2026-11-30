# MongoDB Storage Analytics Dashboard

A production-ready MongoDB storage monitoring and client analytics web application inspired by the official **MongoDB Atlas** interface.

## Key Features

- **Real-Time MongoDB Storage Telemetry**: Connects to an existing MongoDB Atlas (or self-hosted) database via `db.stats()` and `collStats` / `$collStats` to monitor actual disk consumption, logical data size, index storage, and document counts.
- **Editable Total Storage Capacity**: Administrators can set and persist any custom display capacity (e.g., `5 GB`, `10 GB`, `20 GB`, `50 GB`, `100 GB`, or decimals) independent of actual MongoDB usage, immediately updating remaining storage and utilization percentages.
- **MongoDB Atlas-Inspired UI**: Dark and light theme support, green accent palette, smooth Framer Motion transitions, radial utilization gauge, Recharts pie & bar visualizations, and searchable/sortable collection table.
- **Public Read-Only Client Dashboard**: Generate a cryptographic shareable URL (`/public/:token`) so clients can inspect storage metrics without MongoDB Atlas access, admin controls, or credential exposure. Admins control exactly which metrics are exposed.
- **Security Hardening**: Environment-based credentials, optional `ADMIN_ACCESS_KEY` protection, rate-limited public endpoints, request validation, and automatic error sanitization.

## Tech Stack

- **Frontend**: React.js (Create React App), JavaScript, Tailwind CSS v3, React Router DOM, Recharts, Lucide React, Framer Motion
- **Backend**: Node.js, Express.js, Mongoose / MongoDB Native Driver, Helmet, CORS, Express Rate Limit

## Setup & Installation

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Configure Backend Environment

Copy `backend/.env.example` to `backend/.env` and set your MongoDB Atlas connection string:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database>?retryWrites=true&w=majority
CORS_ORIGIN=http://localhost:3000
ADMIN_ACCESS_KEY=
DEFAULT_CAPACITY_GB=10
```

> **Note**: Never commit `backend/.env` or expose `MONGODB_URI` to the frontend.

### 3. Run Development Servers

Start the backend API (`http://localhost:5000`):

```bash
npm run dev:backend
```

In a separate terminal, start the React frontend (`http://localhost:3000`):

```bash
npm run dev:frontend
```

### 4. Production Frontend Build

```bash
npm run build:frontend
```
