# Anatomy model slot

Place segmented anatomy GLB files in this directory:

- `muscles.glb`
- `skeleton.glb`
- `skin.glb`

The MVP loads `/models/anatomy/muscles.glb` first. Mesh names inside the GLB should be mapped to `src/data/muscles.ts` through each muscle's `meshNames` array.
