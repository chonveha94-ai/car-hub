# CAR-HUB 3D Models Directory

Drop `.glb` 3D vehicle models into this folder (`front-end/public/models/`).

Vite **automatically scans `public/models/*.glb`** at dev/build time, enables the **3D View** toggle + gold **3D** card badge ONLY for cars that have a matching `.glb` file, and loads them via `${import.meta.env.BASE_URL}models/<file>.glb` (working on both `localhost` and GitHub Pages `/car-hub/`).

## Currently Included `.glb` Files
- `458-speciale.glb` → **Ferrari 458 Speciale (2014)**

## Expected Filenames for Adding More Cars
Name each `.glb` file using the lowercase hyphenated **model slug** (or full car `id`):
- `chiron-super-sport.glb` → Bugatti Chiron Super Sport (2022)
- `la-voiture-noire.glb` → Bugatti La Voiture Noire (2019)
- `centodieci.glb` → Bugatti Centodieci (2021)
- `tourbillon.glb` → Bugatti Tourbillon (2025)
- `revuelto.glb` → Lamborghini Revuelto (2024)
- `aventador-svj.glb` → Lamborghini Aventador SVJ (2021)
- `laferrari.glb` → Ferrari LaFerrari (2015)
- `sf90-stradale.glb` → Ferrari SF90 Stradale (2023)
- `750s.glb` → McLaren 750S (2024)
- `p1.glb` → McLaren P1 (2015)
- `valkyrie.glb` → Aston-Martin Valkyrie (2023)
- `911-gt3-rs.glb` → Porsche 911 GT3 RS (2024)
- `jesko-absolut.glb` → Koenigsegg Jesko Absolut (2024)
- `utopia.glb` → Pagani Utopia (2024)
- `spectre.glb` → Rolls-Royse Spectre (2024)
- `m4-csl.glb` → BMW M4 CSL (2023)
- `r8-v10-performance.glb` → AUDI R8 V10 Performance (2023)
- `gt-r-nismo.glb` → Nissan GT-R NISMO (2024)
