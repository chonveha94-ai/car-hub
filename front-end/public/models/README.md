# CAR-HUB 3D Models Directory

Place per-car `.glb` 3D vehicle models in this folder so the **3D View** toggle inside any Car Detail Modal loads that exact vehicle via `${import.meta.env.BASE_URL}models/<model-slug>.glb` (working on both `localhost` and GitHub Pages `/car-hub/`).

> **Strict Per-Car Mapping:** CAR-HUB never substitutes another car's 3D model. If a vehicle does not have its own `.glb` file here, 3D View shows that vehicle's 2D photo with a clear `"3D model not yet added for this car"` notice.

## Included 3D Models
- `458-speciale.glb` → **Ferrari 458 Speciale (2014)**

## Adding More Models
Name each `.glb` file using the lowercase hyphenated model slug or full vehicle `id` (and add the slug to `AVAILABLE_3D_MODEL_SLUGS` in `front-end/src/utils/modelRegistry.js` to show the gold `3D` badge on its catalog card):
- `la-voiture-noire.glb` → Bugatti La Voiture Noire
- `laferrari.glb` → Ferrari LaFerrari
- `centodieci.glb` → Bugatti Centodieci
- `911-gt3-rs.glb` → Porsche 911 GT3 RS
- `revuelto.glb` → Lamborghini Revuelto
- `jesko-absolut.glb` → Koenigsegg Jesko Absolut
