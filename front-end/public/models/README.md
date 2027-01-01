# CAR-HUB 3D Models Directory

Place `.glb` 3D vehicle models in this folder so the **3D View** toggle inside any Car Detail Modal automatically loads them via `${import.meta.env.BASE_URL}models/<model-slug>.glb` (working on both `localhost` and GitHub Pages `/car-hub/`).

## Included 3D Models
- `458-speciale.glb` — Ferrari 458 (MIT-licensed Three.js showcase model, also available as an interactive 3D demo from any vehicle card)

## Adding More Models
Name each `.glb` file using the lowercase hyphenated model slug or full vehicle `id`:
- `laferrari.glb` → Ferrari LaFerrari
- `centodieci.glb` → Bugatti Centodieci
- `911-gt3-rs.glb` → Porsche 911 GT3 RS
- `revuelto.glb` → Lamborghini Revuelto
- `jesko-absolut.glb` → Koenigsegg Jesko Absolut
