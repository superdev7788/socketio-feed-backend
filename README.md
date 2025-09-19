## Backend/README.md
# Node.js Backend for Real-time Feed App

This backend provides:

- REST API for paginated feed data stored in PostgreSQL.
- Socket.IO server emitting new feed events in real-time.
- Periodic insertion of new feed items simulating live data.

---

## Prerequisites

- Node.js v14+
- PostgreSQL server running and accessible
- npm or yarn

---

## Setup Instructions

### 1. Install dependencies

Navigate to backend folder:

```

cd backend
npm install

```

### 2. Configure Database Connection

Create a `.env` file in the `backend` folder with your database credentials:

```

PG_USER=your_pg_username
PG_PASSWORD=your_pg_password
PG_DATABASE=your_database_name
PG_HOST=localhost
PG_PORT=5432

```

### 3. Create Database Table

Run the following SQL to create the feed table:

```

CREATE TABLE feed_items (
id SERIAL PRIMARY KEY,
time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
message TEXT NOT NULL
);

```

### 4. Running the Server

Start the backend dev server with:

```

npm run dev

```

The server listens on `http://localhost:3001`.

---

## API Details

- `GET /api/feed?page=1&limit=20` — Returns paginated feed data sorted by `time DESC`.

Response format:

```

{
"data": [
{ "id": 1, "time": "2025-09-18T12:00:00Z", "message": "Hello world" },
...
],
"page": 1,
"limit": 20
}

```

---

## Socket.IO Events

- Emits `new-feed-item` events containing a single feed item object.
- Frontend clients should listen for these events to update feeds live.

---

## Environment Variables Summary

| Variable  | Description                     |
| --------- | -------------------------------|
| PG_USER   | PostgreSQL username            |
| PG_PASSWORD | PostgreSQL password          |
| PG_DATABASE | Database name                 |
| PG_HOST   | Database host (default localhost)|
| PG_PORT   | Database port (default 5432)  |

---

## Troubleshooting

- Ensure database is accessible with correct credentials.
- Confirm port `3001` is free and accessible.
- Backend CORS is configured to allow requests from frontend.
- Console logs on backend show connections and errors.

---

## License

MIT License