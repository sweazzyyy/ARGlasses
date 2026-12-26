// Каталог настоящих 3D-моделей очков (glTF) и приведение их к размерам лица.
// Все модели из разных источников: разные единицы (метры, условные единицы)
// и разная ориентация. normalize() приводит каждую к общему виду:
//   единицы — сантиметры, ось X — ширина, Y — вверх, Z — к камере;
//   начало координат — перемычка оправы (точка, которой очки лежат на носу),
//   в плоскости фронта оправы. Поэтому при увеличении оправа растёт вниз
//   и в стороны от переносицы, как настоящие очки, а не вверх на лоб.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export { MODELS, findModel, FRAME_SHAPES } from './models.js';

const loader = new GLTFLoader();
const cache = new Map();

// Загружает модель и возвращает новую нормализованную группу (в см)
export async function loadGlasses(model, { forAR = false } = {}) {
  if (!cache.has(model.file)) cache.set(model.file, loader.loadAsync(model.file));
  const gltf = await cache.get(model.file);
  const root = gltf.scene.clone(true);
  applyLens(root, model);
  if (forAR) prepareForAR(root);
  return normalize(root, model);
}

// wrap (масштаб в см) → shift (центрирование) → rotated (ориентация) → сцена glTF
function normalize(root, model) {
  const rotated = new THREE.Group();
  rotated.add(root);
  if (model.rotation) rotated.rotation.set(...model.rotation);

  const shift = new THREE.Group();
  shift.add(rotated);
  const wrap = new THREE.Group();
  wrap.add(shift);
  wrap.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(rotated);
  const size = box.getSize(new THREE.Vector3());

  // Высота центра линз — по передней части оправы (дужки часто опущены вниз)
  const frontDepth = size.z * 0.15;
  const front = new THREE.Box3();
  const v = new THREE.Vector3();
  rotated.traverse(o => {
    if (!o.isMesh) return;
    const pos = o.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      if (v.z >= box.max.z - frontDepth) front.expandByPoint(v);
    }
  });
  const cy = front.isEmpty() ? (box.min.y + box.max.y) / 2 : (front.min.y + front.max.y) / 2;
  const cx = (box.min.x + box.max.x) / 2;

  // Перемычка — передние вершины у центральной оси (|x| < 6 % ширины)
  const bridge = new THREE.Box3();
  rotated.traverse(o => {
    if (!o.isMesh) return;
    const pos = o.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      if (v.z >= box.max.z - frontDepth && Math.abs(v.x - cx) < size.x * 0.06) bridge.expandByPoint(v);
    }
  });
  // Если перемычки не нашлось — берём верхнюю треть передней части оправы
  const by = bridge.isEmpty() ? cy + (front.max.y - front.min.y) / 6 : (bridge.min.y + bridge.max.y) / 2;

  const s = model.widthCm / size.x;
  shift.position.set(-cx, -by, -box.max.z);
  wrap.scale.setScalar(s);

  wrap.userData.widthCm = model.widthCm;
  wrap.userData.depthCm = size.z * s;
  wrap.userData.lensCenterCm = (cy - by) * s; // центр линз относительно перемычки
  return wrap;
}

// Для примерки поверх видео: преломление (transmission) в three.js видит только
// 3D-сцену, а не видео под ней, поэтому такие линзы заменяем на полупрозрачные.
// Радужный слой (iridescence) и сильные отражения на линзах убираем: на фоне
// видео отражение светлой панели карты окружения выглядит как яркий цветной блик.
function prepareForAR(root) {
  root.traverse(o => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach((m, i) => {
      const glassy = (m.transmission && m.transmission > 0) || (m.iridescence && m.iridescence > 0);
      if (!glassy) return;
      const c = m.clone();
      c.transmission = 0;
      c.iridescence = 0;
      c.transparent = true;
      c.opacity = Math.min(c.opacity ?? 1, 0.55);
      c.envMapIntensity = 0.25;
      c.depthWrite = false;
      if (Array.isArray(o.material)) o.material[i] = c; else o.material = c;
    });
  });
}

// Прозрачные линзы: в части исходных моделей линзы сделаны непрозрачными
function applyLens(root, model) {
  if (!model.lens) return;
  const { materials, opacity, color } = model.lens;
  root.traverse(o => {
    if (!o.isMesh) return;
    const list = Array.isArray(o.material) ? o.material : [o.material];
    list.forEach((m, i) => {
      if (!materials.includes(m.name)) return;
      const c = m.clone();
      c.transparent = true;
      c.opacity = opacity;
      c.depthWrite = false;
      if (color) c.color.setRGB(...color);
      if (Array.isArray(o.material)) o.material[i] = c; else o.material = c;
    });
  });
}

// --- Посадка на лицо (общая для примерки и страниц проверки) ---
// Точки канонической модели лица MediaPipe: 6 — спинка носа между глазами,
// куда ложится перемычка очков (по ней же берутся высота и глубина);
// 168 — переносица, якорь MindAR; уголки глаз — для межзрачкового расстояния.
export const FIT = {
  NOSE: 6,
  BRIDGE: 168,
  EYE_RIGHT: [33, 133],
  EYE_LEFT: [362, 263],
  CANON_IPD_CM: 6.3,   // межзрачковое расстояние канонической модели лица
  Y_OFFSET_CM: 0,      // подстройка высоты перемычки относительно точки 6
  Z_OFFSET_CM: 0.6,    // фронт оправы на 6 мм впереди спинки носа
};

const _a = new THREE.Vector3();
const _r = new THREE.Vector3();
const _l = new THREE.Vector3();
function avg(lm, ids, out) {
  out.set(0, 0, 0);
  for (const id of ids) out.add(_a.fromArray(lm[id]));
  return out.divideScalar(ids.length);
}

// Возвращает точку посадки перемычки (в см лица) и масштаб по межзрачковому
// расстоянию. lm — метрические точки лица (массивы [x, y, z]).
export function faceFit(lm, target = new THREE.Vector3()) {
  avg(lm, FIT.EYE_RIGHT, _r);
  avg(lm, FIT.EYE_LEFT, _l);
  const midX = (_r.x + _l.x) / 2;
  target.set(midX, lm[FIT.NOSE][1] + FIT.Y_OFFSET_CM, lm[FIT.NOSE][2] + FIT.Z_OFFSET_CM);
  return { target, scale: _r.distanceTo(_l) / FIT.CANON_IPD_CM };
}
