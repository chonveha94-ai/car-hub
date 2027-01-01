# CAR-HUB — Luxury & Hypercar Showcase

Full-stack automotive showcase and marketplace web application structured into `front-end/` (React + Vite) and `back-end/` (Node.js + Express + MongoDB/Mongoose).

## Live Website (GitHub Pages)
Hosted automatically via GitHub Actions on GitHub Pages:
**https://chonveha94-ai.github.io/car-hub/**

## Features
- **149 Real Luxury & Hypercar Models** across 13 iconic brands (`Bugatti`, `Lamborghini`, `Ferrari`, `McLaren`, `Aston-Martin`, `Zenvo`, `Porsche`, `Koenigsegg`, `Pagani`, `Rolls-Royse`, `BMW`, `AUDI`, `Nissan`) with verified multi-angle photos
- **Header Navigation**: `Buy`, `Sell` (list your own vehicle), `Explore New Car` (2024–2025 spotlight), scrollable brand bar, and fixed `Search` + `Setting` buttons
- **Smart Search**: Case-insensitive, prefix (`Pors`), typo-tolerant (`porshe`), exact model narrowing (`Porsche 911 GT3 RS`), and max-price filtering (`700000$`)
- **Slide-Over Settings Drawer**: Account info + Logout, Security password verification, Dark/Light Mode, and Custom Image/Video Background with explicit Apply
- **Automotive Showcase Detail Modal**: Hero spec callouts, `Overview` / `Performance` / `Interior & Details` tabs, multi-photo gallery, `Add-More` mini dock, and Credit Card checkout
- **Role-Based Admin Dashboard & Google OAuth**: Protected `/admin` analytics, CRUD vehicle management, order management, and CMS pages backed by MongoDB Atlas + Render API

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
