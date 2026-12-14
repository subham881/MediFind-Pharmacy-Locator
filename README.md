# MediFind — Pharmacy Locator (React project)

A polished frontend college-project demo for discovering pharmacies. It includes pharmacy/medicine search, quick filters, interactive OpenStreetMap pins, browser geolocation, selected-pharmacy details, sample stock labels and responsive layouts.

## Run on Windows
1. Install **Node.js LTS** from https://nodejs.org/ (npm is included).
2. Extract this ZIP.
3. Open the extracted `medifind-pharmacy-locator` folder in VS Code.
4. Open Terminal → New Terminal.
5. Run:
   ```bash
   npm install
   npm run dev
   ```
6. Open the local URL printed by Vite (usually `http://localhost:5173`).

## Build for submission
```bash
npm run build
```
The production website is created in the `dist` folder.

## Project structure
- `src/App.jsx` — React components, sample pharmacy data, search, filters, geolocation and map.
- `src/styles.css` — responsive visual design.
- `src/main.jsx` — React entry point.
- `index.html` — page shell and fonts.

## Important demo limitations
- The six pharmacy listings, ratings, distances, contact numbers and stock labels are illustrative sample data for a college demonstration. They are **not verified live pharmacy information**.
- Open/closed status is sample data, not connected to live business hours.
- The map uses OpenStreetMap tiles and needs an internet connection.
- Geolocation works only after the user grants browser permission (localhost is allowed).
- This is a frontend project. It does not process prescriptions, sell medicines, or provide medical advice.

## Ideas to extend for final-year evaluation
Add a backend (Node.js/Express), MongoDB pharmacy records, admin login, pharmacy owner registration, live inventory APIs, real business verification, and a secure medicine enquiry workflow. Do not claim medicine stock or pharmacy verification unless connected to a reliable source.
