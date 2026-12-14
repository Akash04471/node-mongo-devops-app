# Node.js + MongoDB DevOps Application

A simple Node.js (Express + Mongoose) web application containerized with Docker, orchestrated with Docker Compose (including MongoDB with persistent storage and custom bridge networking), and automated with GitHub Actions CI.

## Endpoints
- `GET /` — Application status and MongoDB connection state
- `GET /health` — Health check endpoint
- `GET /api/items` — List stored items from MongoDB
- `POST /api/items` — Create a new item in MongoDB (`{"name": "sample"}`)

## Local Development
```bash
npm install
npm run build
npm start
```

## Run with Docker Compose
```bash
docker compose up -d --build
docker compose ps
```
