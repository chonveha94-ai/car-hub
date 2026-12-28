# CAR-HUB — Luxury & Hypercar Showcase

Full-stack automotive showcase and marketplace web application structured into `front-end/` (React + Vite) and `back-end/` (Node.js + Express + MongoDB/Mongoose).

## Live Demo (GitHub Pages)
Hosted automatically via GitHub Actions on GitHub Pages:
**https://chonveha94-ai.github.io/car-hub/**

> **Demo Login:** `demo@carhub.com` / `Password123!` (or create your own account)

## Features
- **149 Real Luxury & Hypercar Models** across 13 iconic brands (`Bugatti`, `Lamborghini`, `Ferrari`, `McLaren`, `Aston-Martin`, `Zenvo`, `Porsche`, `Koenigsegg`, `Pagani`, `Rolls-Royse`, `BMW`, `AUDI`, `Nissan`) with verified multi-angle photos
- **Header Navigation**: `Buy`, `Sell` (list your own vehicle), `Explore New Car` (2024–2025 spotlight), scrollable brand bar, and fixed `Search` + `Setting` buttons
- **Smart Search**: Case-insensitive, prefix (`Pors`), typo-tolerant (`porshe`), exact model narrowing (`Porsche 911 GT3 RS`), and max-price filtering (`700000$`)
- **Slide-Over Settings Drawer**: Account info + Logout, Security password verification, and Light/Dark Mode with explicit Apply
- **Multi-Photo Detail Modal, Add-More Mini Dock & Credit Card Checkout**
- **Hybrid Mode**: Uses live Express + MongoDB API locally (or via `VITE_API_URL`), and automatically runs in standalone static + `localStorage` mode on GitHub Pages

## Running Locally (Full-Stack with MongoDB)

### 1. Back-End (`back-end/`)
Create `back-end/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/carhub
```
Install and start:
```bash
cd back-end
npm install
npm start
```

### 2. Front-End (`front-end/`)
```bash
cd front-end
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.
