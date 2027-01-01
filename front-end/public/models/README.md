# CAR-HUB 3D Models Directory

Place `.glb` 3D vehicle models in this folder so the **3D View** toggle inside any Car Detail Modal automatically loads them interactively via `@google/model-viewer`.

## Naming Convention
Name each `.glb` file using the lowercase hyphenated model slug (`/models/<model-slug>.glb`) or full vehicle `id` (`/models/<car-id>.glb`):

- `laferrari.glb` → Ferrari LaFerrari
- `centodieci.glb` → Bugatti Centodieci
- `911-gt3-rs.glb` → Porsche 911 GT3 RS
- `revuelto.glb` → Lamborghini Revuelto
- `jesko-absolut.glb` → Koenigsegg Jesko Absolut

If a `.glb` file is not present for a vehicle, CAR-HUB automatically falls back cleanly to the vehicle's high-resolution 2D photo.
