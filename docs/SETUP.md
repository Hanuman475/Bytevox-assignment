# Setup Instructions

## Prerequisites
- Node.js 18+
- npm

## Start
- Backend: http://localhost:3001
- Frontend: http://localhost:5173


## Run backend
```bash
cd backend
npm install
npm run dev
```
Backend listens on: http://localhost:3001

## Run frontend
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on: http://localhost:5173

## API (backend)
Base: http://localhost:3001/api
- `POST /orders` - submit an order
- `GET /orderbook` - current order book
- `GET /trades` - completed trades
- `GET /stats` - counters


