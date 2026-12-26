// three.js viewer for the sculpted dishes: dish-three.html?model=<slug>
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// title and section come from the menu (js/menu.js); here only the dishes that need their own tablecloth or camera angle
const LOOK = {
  "pavlova-three": { cloth: [26, 52, 92], pol: 0.88, baked: false },
  "penne-burrata": { cloth: [58, 57, 58], pol: 0.62 },
  "penne-pomodoro-burrata": { pol: 0.88 },
  "tiramisu": { pol: 0.95 }, "tiramisu-speculoos": { pol: 0.95 }, "creme-brulee": { pol: 0.8 },
};
const found = {};
for (const s of window.MENU.sections) for (const d of [...(s.items || []), ...(s.groups || []).flatMap((g) => g.items)]) if (d.model) found[d.model] = { title: (s.id === "pizze" ? "Pizza " : "") + d.name, back: s.id };
const asked = new URLSearchParams(location.search).get("model");
const slug = Object.hasOwn(found, asked) ? asked : "pavlova-three";
const dishInfo = { cloth: [186, 170, 146], pol: 0.72, baked: true, ...found[slug], ...LOOK[slug] };
document.title = "Federico — " + dishInfo.title + " en 3D";
document.querySelector(".dish-title").textContent = dishInfo.title;
document.querySelector(".back").href = "index.html#" + dishInfo.back;
const cta = document.querySelector(".ar-cta");
cta.href = "dish.html?model=" + slug; // used when this device has no AR camera
cta.addEventListener("click", (e) => { if (AR.mode !== "none") { e.preventDefault(); AR.open(slug, dishInfo.title); } });

const stage = document.getElementById("stage"), status = document.getElementById("status");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

function start() {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#efe4d2");
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.5;

  // warm restaurant lamp from the back left, like the photos
  const key = new THREE.DirectionalLight("#ffe8cc", 2.3);
  key.position.set(-0.22, 0.42, -0.12);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -0.18, right: 0.18, top: 0.18, bottom: -0.18, near: 0.1, far: 0.9 });
  key.shadow.radius = 4; key.shadow.normalBias = 0.0008; key.shadow.bias = -0.0002;
  const fill = new THREE.DirectionalLight("#ffe4cc", 0.7);
  fill.position.set(0.3, 0.25, 0.4);
  if (dishInfo.baked) { scene.environmentIntensity = 0.42; key.intensity = 1.5; fill.intensity = 0.25; } // its light is already in the model: only reflections here
  key.shadow.radius = 7; // wide, soft shadow edge
  scene.add(key, fill);

  // the blue cloth from the photos, fading into the page colour
  const cloth = new THREE.Mesh(new THREE.CircleGeometry(0.62, 96), new THREE.MeshStandardMaterial({ map: clothTexture(renderer), roughness: 1, transparent: true, envMapIntensity: 0.6 }));
  cloth.rotation.x = -Math.PI / 2; cloth.receiveShadow = true;
  scene.add(cloth);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.02, 5);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.02, 0);
  controls.enableDamping = true; controls.enablePan = false;
  controls.minDistance = 0.22; controls.maxDistance = 1.05;
  controls.minPolarAngle = 0.05; controls.maxPolarAngle = 1.42;
  controls.autoRotate = !calm; controls.autoRotateSpeed = 0.7;
  controls.addEventListener("start", () => { controls.autoRotate = false; });

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  let size = 1; // big plates: step back a little
  const place = () => { const d = 0.60 * size * Math.max(1, 1.25 / camera.aspect); camera.position.setFromSphericalCoords(Math.min(d, 1.05), dishInfo.pol, 0).add(controls.target); };
  resize(); place();
  new ResizeObserver(resize).observe(stage);

  const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath("vendor/three/addons/libs/draco/gltf/"));
  loader.load("models/" + slug + ".glb", ({ scene: dish }) => {
    dish.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (o.material.emissiveMap) o.material.emissiveMap.anisotropy = 8; } });
    scene.add(dish);
    const box = new THREE.Box3().setFromObject(dish), wide = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 0.28;
    if (controls.autoRotate || calm) { size = Math.max(1, wide); place(); } // not if the customer is already turning the dish
    cloth.scale.setScalar(Math.max(1, wide)); Object.assign(key.shadow.camera, { left: -0.18 * wide, right: 0.18 * wide, top: 0.18 * wide, bottom: -0.18 * wide }); key.shadow.camera.updateProjectionMatrix();
    status.hidden = true;
  }, undefined, () => { status.textContent = "Le modèle n'a pas pu être chargé. Rechargez la page."; });

  renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });
  window.__dish = { THREE, scene, camera, controls, renderer };
}

function clothTexture(renderer) {
  const [R, G, B] = dishInfo.cloth, n = 1024, c = document.createElement("canvas"); c.width = c.height = n;
  const g = c.getContext("2d"), im = g.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const w = ((x >> 1) + (y >> 1)) % 2 ? 9 : -7, r = Math.random() * 26 - 13, i = 4 * (y * n + x);
    const q = Math.hypot(x / n - .5, y / n - .5) * 2, a = 1 - Math.min(1, Math.max(0, (q - .52) / .46));
    im.data[i] = R + w + r; im.data[i + 1] = G + w + r; im.data[i + 2] = B + w + r; im.data[i + 3] = 255 * a * a * (3 - 2 * a);
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}

try { start(); } catch (e) { console.error(e); status.textContent = "La 3D n'est pas disponible sur cet appareil."; }
