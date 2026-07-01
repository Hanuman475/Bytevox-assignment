# ByteVox Simplified BYTE Exchange

This repo contains a simplified full-stack trading simulation for a fictional asset **BYTE**.

## Features
- Place **BUY** and **SELL** limit orders
- In-memory **order book**
  - Buys sorted by highest price first
  - Sells sorted by lowest price first
- **Matching engine**
  - Executes trades when `buy.price >= sell.price`
  - Supports **partial fills**
- **Trade history**
- Minimal frontend to submit orders and view:
  - order book
  - trade history
  - basic stats counters

## Tech
- Backend: **Node.js + Express**
- Frontend: **React (Vite)**
- Data storage: **in-memory** (documented)

## Setup
See `docs/SETUP.md`.

