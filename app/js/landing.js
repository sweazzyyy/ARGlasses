// Лендинг: карточки коллекции и авторы моделей строятся из каталога models.js
import { MODELS, CATEGORIES, FRAME_SHAPES } from './models.js';

const toDeg = (rad) => Math.round(rad * 180 / Math.PI);

function card(m) {
  // model-viewer показывает модель в её исходной ориентации — поворачиваем
  // так же, как при посадке на лицо, чтобы фронт смотрел на зрителя
  const yaw = m.rotation ? toDeg(m.rotation[1]) : 0;
  const a = document.createElement('a');
  a.className = 'card';
  a.dataset.category = m.category;
  a.href = `tryon.html?model=${m.id}`;
  a.setAttribute('aria-label', `Примерить ${m.name} в AR`);
  a.innerHTML = `
    <div class="card-media">
      <model-viewer src="${m.file}" alt="3D-модель ${m.name}" loading="lazy" reveal="auto"
        orientation="0deg 0deg ${yaw}deg"
        camera-orbit="-25deg 80deg auto" field-of-view="26deg"
        environment-image="neutral" exposure="1.05"
        shadow-intensity="0.8" shadow-softness="1"
        interaction-prompt="none" rotation-per-second="20deg"></model-viewer>
    </div>
    <div class="card-body">
      <div class="card-title">
        <svg class="shape" viewBox="0 0 40 20" aria-hidden="true">${FRAME_SHAPES[m.shape]}</svg>
        <div>
          <h3>${m.name}</h3>
          <p>${m.kind}</p>
        </div>
      </div>
      <div class="card-foot">
        <span class="mono">${Math.round(m.widthCm * 10)} мм</span>
        <span class="card-cta">
          <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>
          Примерить в AR
        </span>
      </div>
    </div>`;

  const mv = a.querySelector('model-viewer');
  mv.addEventListener('load', () => applyLens(mv, m));

  // Модель медленно поворачивается, пока на карточку наведён курсор
  a.addEventListener('pointerenter', () => mv.setAttribute('auto-rotate', ''));
  a.addEventListener('pointerleave', () => mv.removeAttribute('auto-rotate'));
  a.addEventListener('focus', () => mv.setAttribute('auto-rotate', ''));
  a.addEventListener('blur', () => mv.removeAttribute('auto-rotate'));
  return a;
}

// Прозрачные линзы через API model-viewer — так же, как при примерке
export function applyLens(mv, m) {
  if (!m.lens || !mv.model) return;
  for (const mat of mv.model.materials) {
    if (!m.lens.materials.includes(mat.name)) continue;
    const [r, g, b] = m.lens.color || mat.pbrMetallicRoughness.baseColorFactor;
    mat.setAlphaMode('BLEND');
    mat.pbrMetallicRoughness.setBaseColorFactor([r, g, b, m.lens.opacity]);
  }
}

const grid = document.getElementById('grid');
MODELS.forEach(m => grid.appendChild(card(m)));

// Число моделей в тексте берётся из каталога
document.querySelectorAll('[data-count]').forEach(e => { e.textContent = MODELS.length; });

// Фильтр коллекции по типу оправ
const filters = document.getElementById('filters');
CATEGORIES.forEach(c => {
  const n = c.id === 'all' ? MODELS.length : MODELS.filter(m => m.category === c.id).length;
  const b = document.createElement('button');
  b.className = 'filter' + (c.id === 'all' ? ' active' : '');
  b.setAttribute('role', 'tab');
  b.setAttribute('aria-selected', String(c.id === 'all'));
  b.innerHTML = `${c.name} <span class="mono">${n}</span>`;
  b.addEventListener('click', () => {
    filters.querySelectorAll('.filter').forEach(x => {
      const on = x === b;
      x.classList.toggle('active', on);
      x.setAttribute('aria-selected', String(on));
    });
    grid.querySelectorAll('.card').forEach(cardEl => {
      cardEl.hidden = !(c.id === 'all' || cardEl.dataset.category === c.id);
    });
  });
  filters.appendChild(b);
});

const credits = document.getElementById('credits');
MODELS.forEach(m => {
  const li = document.createElement('li');
  li.innerHTML = `<span>${m.name}</span> — ${m.author}, <a href="${m.source}" target="_blank" rel="noopener">${m.license}</a>`;
  credits.appendChild(li);
});
