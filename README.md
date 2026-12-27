# Federico — AR menu

A restaurant menu where customers can see a dish in 3D, at life size, on their own table before ordering. It runs in the phone's browser, with no app to install.

**Live site:** https://nassir-mejdi.github.io/federico-menu/

> **Test version.** Prices, dish names and plate sizes still have to be confirmed by the restaurant. The pages ask search engines not to list them.

## How it works for a customer

1. Open the menu on a phone.
2. Tap **Voir sur ma table** under a dish.
3. Allow the camera, point it at the table and move the phone slowly.
4. Hold the phone still for a moment. The dish appears and stays in place; **Déplacer le plat** (Android) moves it.

**Voir en 3D** shows the same dish without the camera.

| Device | What opens |
|---|---|
| iPhone / iPad (Safari, Chrome) | Apple AR Quick Look (`.usdz`) |
| Android with WebXR (Chrome) | Our own AR viewer: the dish is placed once, then locked (`-ar.glb`) |
| Other Android phones | Google Scene Viewer (`-ar.glb`) |
| Other phones and browsers, computers | 3D viewer in the page |

The browser needs one tap before it can open the camera; a website cannot do it by itself. AR also needs HTTPS, which GitHub Pages provides.

## Dishes in 3D

28 dishes have a 3D model:

| Dish | Model name |
|---|---|
| Salade Exotique | `salade-exotique` |
| Carpaccio de bœuf | `carpaccio-boeuf` |
| Carpaccio de poulpe | `carpaccio-poulpe` |
| Camembert rôti au four | `camembert` |
| Moules et frites | `moules-frites` |
| Fritto misto | `fritto-misto` |
| Pesto Croccante | `pesto-croccante` |
| Festino | `festino` |
| Lasagne all'Italiana | `lasagne` |
| Tartufo Manzo | `tartufo-manzo` |
| Frutti di Mare | `frutti-di-mare` |
| Rosso | `rosso` |
| Burrata Pomodoro | `penne-burrata` |
| Penne pomodoro & burrata | `penne-pomodoro-burrata` |
| Pizza Margherita | `pizza-margherita` |
| Pizza Tonno | `pizza-tonno` |
| Pizza Mexicana | `pizza-mexicana` |
| Pizza Diavola | `pizza-diavola` |
| Pizza Tartufo | `pizza-tartufo` |
| Pizza Burrata | `pizza-burrata` |
| Pizza Capra | `pizza-capra` |
| Pizza Federico | `pizza-federico` |
| Pavé de saumon grillé | `saumon-grille` |
| Filet de bœuf | `filet-boeuf` |
| Crème brûlée | `creme-brulee` |
| Tiramisu classique | `tiramisu` |
| Tiramisu Nutella & spéculoos | `tiramisu-speculoos` |
| Pavlova aux fruits rouges | `pavlova-three` |

The models are sculpted with code from reference photos (three.js and Blender). They are not scans of the real plates, and some dishes still need confirmation by the restaurant.

## Files

| Path | What it is |
|---|---|
| `index.html` | The menu |
| `dish-three.html` | 3D viewer of a dish (three.js) |
| `dish.html` | Fallback page with 3D and AR (`<model-viewer>`) |
| `404.html` | "Page not found" page |
| `js/menu.js` | **All dishes, descriptions and prices** |
| `js/app.js` | Draws the menu, search and buttons |
| `js/ar.js` | Opens the phone's AR camera |
| `js/ar-table.js` | Android AR viewer (WebXR) |
| `js/place.js` | Finds a steady spot and keeps the dish there |
| `js/fit.js` | Readable size when the phone is in "Desktop site" mode |
| `js/dish-three.js` | The 3D viewer |
| `css/style.css` | Design |
| `models/` | 3D dishes, three files each |
| `vendor/three/` | Copy of three.js (MIT licence) |
| `_headers` | Settings used only by Netlify or Cloudflare |

Each dish has three files in `models/`: `<name>.glb` for the 3D viewer, `<name>-ar.glb` for Android AR and `<name>.usdz` for iPhone.

## Change a price or a dish

Edit `js/menu.js`:

```js
{ name: "Burrata Pomodoro", price: 34, desc: "Cœur de burrata, tomates cerises, basilic, aglio olio.",
  model: "penne-burrata", page: "dish-three.html?model=penne-burrata" }
```

- `price: null` shows "Prix sur demande".
- `model: null` means no 3D buttons.

The site updates a minute or two after the change is pushed.

## Add a 3D dish

1. Put its three files in `models/`. Real size in metres, standing at height 0, with the name in lowercase and hyphens.
2. Add it to `DISHES` in `js/dish-three.js` (title, menu section, tablecloth colour, camera angle).
3. Set `model` and `page` for the dish in `js/menu.js`.

## Run it on a computer

```
python -m http.server 5500
```

Then open http://localhost:5500. AR itself can only be tested on a phone, on the live site.

## If the dish does not appear

- Open the page in Safari or Chrome, not inside Instagram or Facebook.
- If the dish drifts, the phone is losing track of the table: add light and avoid covering the camera.
- Use a well-lit table with some texture; shiny or plain white surfaces are hard to detect.
- On Android, the phone must support [Google Play Services for AR](https://developers.google.com/ar/devices).

## Rights

The Federico name and menu belong to the restaurant. No licence is given to reuse the 3D models or texts.
