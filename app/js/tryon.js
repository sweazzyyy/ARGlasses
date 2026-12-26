// Страница AR-примерки: камера, трекинг лица MindAR, посадка glTF-модели очков
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MindARThree } from 'mindar-face-three';
import { findModel, loadGlasses, faceFit, FIT } from './catalog.js';

// --- Параметры посадки ---
// Якорь MindAR — переносица (точка 168). Сама точка посадки перемычки
// и масштаб считаются в catalog.js (faceFit), общими для всех страниц.
const ANCHOR_INDEX = FIT.BRIDGE;
const FIT_SCALE_DEFAULT = 1.0;
const FIT_SCALE_KEY = 'glasses-fit-scale-v2';
let fitScale = FIT_SCALE_DEFAULT;

const el = (id) => document.getElementById(id);
const loadingScreen = el('loading-screen');
const errorScreen = el('error-screen');
const arContainer = el('ar-container');
const uiOverlay = el('ui-overlay');

let mindarThree = null;
let fitGroup = null;
// Модель выбирается на лендинге и передаётся параметром ?model=<id>;
// другую модель пользователь выбирает, вернувшись в коллекцию
const active = findModel(new URLSearchParams(location.search).get('model'));
let captureRequested = false;

const show = (e) => e.classList.remove('hidden');
const hide = (e) => e.classList.add('hidden');

function showError(title, message) {
  hide(loadingScreen);
  hide(arContainer);
  hide(uiOverlay);
  el('error-title').textContent = title;
  el('error-text').textContent = message;
  show(errorScreen);
}

// Понятные причины вместо технических кодов getUserMedia
function cameraErrorText(err) {
  switch (err && err.name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return ['Доступ к камере запрещён', 'Разрешите доступ к камере в настройках сайта в браузере и попробуйте снова.'];
    case 'NotFoundError':
    case 'OverconstrainedError':
      return ['Камера не найдена', 'Подключите камеру или откройте примерку на телефоне.'];
    case 'NotReadableError':
    case 'AbortError':
      return ['Камера занята', 'Закройте другие приложения, которые используют камеру, и попробуйте снова.'];
    default:
      return ['Не удалось запустить примерку', 'Обновите страницу. Если не помогло, откройте примерку в другом браузере.'];
  }
}

// --- Подписи выбранной модели ---
function showModelInfo() {
  el('model-name').textContent = active.name;
  el('model-kind').textContent = active.kind;
  document.title = `${active.name} — примерка`;
  updateSizeLabel();
}

async function loadActiveModel() {
  const g = await loadGlasses(active, { forAR: true });
  g.traverse(o => { o.renderOrder = 1; });
  fitGroup.add(g);
}

// --- Ширина оправы ---
function updateSizeLabel() {
  const mm = Math.round(active.widthCm * 10 * fitScale) + ' мм';
  el('size-value').textContent = mm;
  el('size-slider').setAttribute('aria-valuetext', mm);
}

function setupSizeSlider() {
  const slider = el('size-slider');
  const min = parseFloat(slider.min), max = parseFloat(slider.max);
  let saved = NaN;
  try { saved = parseFloat(localStorage.getItem(FIT_SCALE_KEY)); } catch {}
  if (saved >= min && saved <= max) fitScale = saved;

  const apply = (value) => {
    fitScale = value;
    slider.value = value;
    updateSizeLabel();
  };
  apply(fitScale);

  slider.addEventListener('input', () => apply(parseFloat(slider.value)));
  slider.addEventListener('change', () => { try { localStorage.setItem(FIT_SCALE_KEY, String(fitScale)); } catch {} });
  slider.addEventListener('dblclick', () => {
    apply(FIT_SCALE_DEFAULT);
    try { localStorage.removeItem(FIT_SCALE_KEY); } catch {}
  });
}

// --- Посадка очков по точкам глаз ---
// Матрица якоря MindAR = faceMatrix · [faceScale·I | landmark168].
// Точка q лица (см) в локальных координатах якоря: p = (q − landmark168) / faceScale.
const _bridge = new THREE.Vector3();
const _target = new THREE.Vector3();

function fitGlassesToFace() {
  const est = mindarThree && mindarThree.latestEstimate;
  if (!est || !est.metricLandmarks || !est.faceScale) return;
  const lm = est.metricLandmarks;
  const s = est.faceScale;

  // Перемычка оправы ложится на спинку носа; масштаб — по межзрачковому расстоянию
  const { target, scale } = faceFit(lm, _target);
  _bridge.fromArray(lm[ANCHOR_INDEX]);
  fitGroup.position.copy(target.sub(_bridge).divideScalar(s));
  fitGroup.scale.setScalar(scale * fitScale / s);
}

// --- Запуск AR ---
async function startAR() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showError('Камера недоступна', 'Браузер не даёт доступ к камере на этой странице. Откройте примерку по адресу, который начинается с https://');
    return;
  }

  // MindAR при сбое камеры не сообщает причину, поэтому сначала запрашиваем
  // камеру сами. Разрешение браузер запоминает, второго запроса не будет.
  try {
    const probe = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
    probe.getTracks().forEach(t => t.stop());
  } catch (err) {
    console.error('Камера недоступна:', err);
    showError(...cameraErrorText(err));
    return;
  }

  try {
    mindarThree = new MindARThree({ container: arContainer });
    const { renderer, scene, camera } = mindarThree;

    // Окружение для отражений на металле и линзах
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 0.6));
    const key = new THREE.DirectionalLight(0xffffff, 0.8);
    key.position.set(0, 1, 2);
    scene.add(key);

    // Окклюдер: невидимая маска лица, скрывающая дужки за головой
    const occluder = mindarThree.addFaceMesh();
    occluder.material = new THREE.MeshBasicMaterial({ colorWrite: false });
    occluder.renderOrder = 0;
    scene.add(occluder);

    // Модели в см кладём в fitGroup, который компенсирует faceScale якоря
    const anchor = mindarThree.addAnchor(ANCHOR_INDEX);
    fitGroup = new THREE.Group();
    anchor.group.add(fitGroup);

    const first = loadActiveModel();
    show(arContainer);
    await Promise.all([mindarThree.start(), first]);

    hide(loadingScreen);
    show(uiOverlay);

    renderer.setAnimationLoop(() => {
      fitGlassesToFace();
      renderer.render(scene, camera);
      if (captureRequested) {
        captureRequested = false;
        capturePhoto();
      }
    });
  } catch (err) {
    console.error('Ошибка запуска AR:', err);
    showError(...cameraErrorText(err));
  }
}

// --- Снимок примерки ---
function isMirrored(elem) {
  const t = getComputedStyle(elem).transform;
  if (!t || t === 'none') return false;
  const m = t.match(/matrix\(([-\d.e]+)/);
  return m ? parseFloat(m[1]) < 0 : false;
}

function drawLayer(ctx, source, elem, contRect) {
  const r = elem.getBoundingClientRect();
  const x = r.left - contRect.left;
  const y = r.top - contRect.top;
  ctx.save();
  if (isMirrored(elem)) {
    ctx.translate(x + r.width, y);
    ctx.scale(-1, 1);
  } else {
    ctx.translate(x, y);
  }
  ctx.drawImage(source, 0, 0, r.width, r.height);
  ctx.restore();
}

function capturePhoto() {
  const video = arContainer.querySelector('video');
  const glCanvas = mindarThree.renderer.domElement;
  const contRect = arContainer.getBoundingClientRect();

  const out = document.createElement('canvas');
  out.width = contRect.width;
  out.height = contRect.height;
  const ctx = out.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, out.width, out.height);
  if (video) drawLayer(ctx, video, video, contRect);
  drawLayer(ctx, glCanvas, glCanvas, contRect);

  const dataUrl = out.toDataURL('image/png');
  el('photo-preview').src = dataUrl;
  const link = el('photo-download');
  link.href = dataUrl;
  link.download = `primerka-${active.id}.png`;
  show(el('photo-modal'));
}

// --- Привязка интерфейса ---
setupSizeSlider();
showModelInfo();
el('photo-btn').addEventListener('click', () => { captureRequested = true; });
el('photo-close').addEventListener('click', () => hide(el('photo-modal')));
el('retry-btn').addEventListener('click', () => location.reload());
startAR();
