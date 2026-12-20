# Cookie Atelier

[Play the game](https://talr0704.github.io/witchCraft/)

The root index redirects to `cookie-atelier-v31-optimized/`, preserving query parameters and fragments. Make gameplay changes in that directory.

## Local development

Run `python3 -m http.server 8000` from the repository root and open http://localhost:8000/. The game loads Three.js from a CDN and uses shared assets outside its own directory.

## Project layout

- `cookie-atelier-v31-optimized/index.html` starts the shop. The tutorial lives in `src/welcome.js` and `src/welcome.css` inside that directory.
- `cookie-atelier-v31-optimized/candy-witch-orders-v3.html` runs the workshop.
- `blender/` and `optimized-assets/characters/` supply models at runtime.
- `cookie-atelier-v31-optimized/pack-shop.py` uses the manifests in `optimized-assets/` to build the shop models. Check manifest references before moving or removing source assets.
- `legacy-v15.html` and the top-level `src/` preserve the original V15 scene.

To replay the introduction on a returning browser, open [the tutorial](https://talr0704.github.io/witchCraft/?tutorial=1). Saved orders are preserved.
