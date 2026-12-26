// Презентация к защите курсовой: WebAR-примерка очков
// Запуск: node make-slides.js   (нужен пакет pptxgenjs: npm install pptxgenjs)
const pptxgen = require('pptxgenjs');
const path = require('path');

const PROJ = path.resolve(__dirname, '..', '..');
const IMG = path.join(PROJ, 'docs', 'images');
const OUT = path.join(PROJ, 'docs', 'Презентация.pptx');

// Палитра приложения: тёплый графит + латунь
const COL = {
  bg: '161513',
  card: '1C1A18',
  raised: '262421',
  line: '2E2B27',
  text: 'EFE9DE',
  text2: 'AAA398',
  text3: '8A847A',
  brass: 'C8A24A',
  brassDim: '3A3222',
  green: '4CC38A',
};
const FONT = 'Calibri';

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5
pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
pres.author = 'Кутбиддинов С.Б.';
pres.subject = 'Виртуальная примерка очков в браузере через WebAR';

// ---------- layouts ----------
pres.defineSlideMaster({ title: 'TITLE', background: { color: COL.bg }, objects: [] });
pres.defineSlideMaster({
  title: 'CONTENT',
  background: { color: COL.bg },
  objects: [
    { placeholder: {
        options: { name: 'title', type: 'title', x: 0.6, y: 0.32, w: 12.1, h: 0.75,
          fontSize: 32, bold: true, color: COL.text, align: 'left', margin: 0, fontFace: FONT },
        text: 'Заголовок' } },
    { text: {
        text: 'Виртуальная примерка очков в браузере через WebAR',
        options: { x: 0.6, y: 7.08, w: 8, h: 0.3, fontSize: 10, color: COL.text3, align: 'left', margin: 0 } } },
  ],
  slideNumber: { x: 12.55, y: 7.08, w: 0.5, h: 0.3, fontSize: 10, color: COL.text3 },
});

// ---------- helpers ----------
const card = (s, x, y, w, h, fill = COL.card) => s.addShape(pres.ShapeType.roundRect, {
  x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { color: COL.line, width: 0.75 },
});
const txt = (s, text, o) => s.addText(text, { margin: 0, isTextBox: true, fontFace: FONT, ...o });
const numCircle = (s, x, y, n, fill = COL.brass) => {
  s.addShape(pres.ShapeType.ellipse, { x, y, w: 0.42, h: 0.42, fill: { color: fill }, line: { type: 'none' } });
  txt(s, String(n), { x, y: y - 0.01, w: 0.42, h: 0.44, align: 'center', valign: 'middle', fontSize: 16, bold: true, color: COL.bg });
};
const bullets = (items) => items.map((t, i) => ({
  text: t, options: { bullet: true, breakLine: i < items.length - 1, paraSpaceAfter: 8 },
}));

// =======================================================
// 1. Титульный
// =======================================================
let s = pres.addSlide({ masterName: 'TITLE' });
txt(s, 'РТУ МИРЭА · Институт информационных технологий · Кафедра игровой индустрии', {
  x: 0.9, y: 0.55, w: 11.5, h: 0.4, fontSize: 13, color: COL.text3, align: 'center' });
txt(s, 'Виртуальная примерка очков\nв браузере через WebAR', {
  x: 0.9, y: 2.15, w: 11.5, h: 1.9, fontSize: 44, bold: true, color: COL.text, align: 'center' });
txt(s, 'Курсовая работа по дисциплине\n«Разработка кроссплатформенных приложений дополненной реальности»', {
  x: 1.9, y: 4.15, w: 9.5, h: 0.85, fontSize: 16, color: COL.text2, align: 'center' });
card(s, 3.4, 5.45, 6.5, 1.25);
txt(s, [
  { text: 'Студент: ', options: { color: COL.text3 } },
  { text: 'Кутбиддинов С.Б., группа ИКБО-31-24', options: { color: COL.text } },
], { x: 3.6, y: 5.62, w: 6.1, h: 0.4, fontSize: 15, align: 'center' });
txt(s, [
  { text: 'Руководитель: ', options: { color: COL.text3 } },
  { text: 'ст. преп. Колодочкин А.А.', options: { color: COL.text } },
], { x: 3.6, y: 6.08, w: 6.1, h: 0.4, fontSize: 15, align: 'center' });

// =======================================================
// 2. Проблема и актуальность
// =======================================================
s = pres.addSlide({ masterName: 'CONTENT' });
s.addText('Проблема и актуальность', { placeholder: 'title' });
txt(s, 'Очки — товар, который не покупают «вслепую»: оправа подбирается под конкретное лицо. Отсутствие примерки — главный барьер онлайн-продаж оптики.', {
  x: 0.6, y: 1.25, w: 12.1, h: 0.85, fontSize: 17, color: COL.text });
[
  ['Фото не отвечает на вопрос', 'По карточке товара невозможно понять, как оправа сядет на конкретное лицо — отсюда возвраты и отказы от покупки'],
  ['Приложение — барьер', 'AR-примерка в нативном приложении требует установки: большинство покупателей не готовы ставить приложение ради разовой примерки'],
  ['Решение — WebAR', 'Примерка открывается по обычной ссылке в браузере смартфона или ПК: без установки, регистрации и ожидания'],
].forEach((pr, i) => {
  const x = 0.6 + i * 4.18;
  card(s, x, 2.45, 3.9, 3.6, i === 2 ? COL.raised : COL.card);
  numCircle(s, x + 0.3, 2.8, i + 1, i === 2 ? COL.brass : COL.text3);
  txt(s, pr[0], { x: x + 0.3, y: 3.45, w: 3.3, h: 0.85, fontSize: 18, bold: true, color: COL.text });
  txt(s, pr[1], { x: x + 0.3, y: 4.35, w: 3.3, h: 1.55, fontSize: 14, color: COL.text2, valign: 'top' });
});
s.addNotes('Актуальность: e-commerce оптики упирается в невозможность примерки. Нативные AR-приложения не решают проблему из-за барьера установки. WebAR снимает оба ограничения.');

// =======================================================
// 3. Цель и задачи
// =======================================================
s = pres.addSlide({ masterName: 'CONTENT' });
s.addText('Цель и задачи работы', { placeholder: 'title' });
card(s, 0.6, 1.25, 12.1, 1.05);
txt(s, [
  { text: 'Цель: ', options: { bold: true, color: COL.brass } },
  { text: 'разработать кроссплатформенное веб-приложение виртуальной примерки очков с использованием технологии WebAR', options: { color: COL.text } },
], { x: 0.9, y: 1.45, w: 11.5, h: 0.65, fontSize: 17 });
[
  'Изучить механики AR-разработки',
  'Сравнить инструментарий и обосновать выбор стека',
  'Определить целевую аудиторию и платформу',
  'Спроектировать структуру и функционал приложения',
  'Подобрать 3D-модели и привести их к размерам лица',
  'Реализовать лендинг и AR-примерку, развернуть, протестировать',
].forEach((t, i) => {
  const col = i % 2, row = Math.floor(i / 2);
  const x = 0.6 + col * 6.2, y = 2.65 + row * 1.35;
  card(s, x, y, 5.9, 1.1);
  numCircle(s, x + 0.25, y + 0.34, i + 1);
  txt(s, t, { x: x + 0.9, y: y + 0.1, w: 4.8, h: 0.9, fontSize: 15, color: COL.text, valign: 'middle' });
});

// =======================================================
// 4. Выбор инструментария
// =======================================================
s = pres.addSlide({ masterName: 'CONTENT' });
s.addText('Выбор инструментария', { placeholder: 'title' });
const rows = [
  ['Инструмент', 'Платформа', 'Трекинг лица', 'Лицензия', 'Без установки'],
  ['ARKit / ARCore', 'iOS / Android', 'есть', 'бесплатно', '—'],
  ['Unity AR Foundation', 'iOS, Android', 'есть', 'условно', '—'],
  ['AR.js', 'браузер', 'нет', 'MIT', '✓'],
  ['8th Wall, Zappar', 'браузер', 'есть', 'платная', '✓'],
  ['MindAR', 'браузер', 'есть, 468 точек', 'MIT', '✓'],
];
s.addTable(rows.map((r, ri) => r.map(c => ({
  text: c,
  options: {
    bold: ri === 0 || ri === 5,
    color: ri === 0 ? COL.text2 : (ri === 5 ? COL.text : COL.text2),
    fill: { color: ri === 0 ? COL.raised : (ri === 5 ? COL.brassDim : COL.card) },
    fontSize: 14, valign: 'middle', fontFace: FONT,
  },
}))), {
  x: 0.6, y: 1.35, w: 12.1, h: 3.3, colW: [3.1, 2.4, 2.6, 2.0, 2.0],
  border: { type: 'solid', color: COL.bg, pt: 1 }, align: 'left',
});
card(s, 0.6, 5.1, 12.1, 1.55);
txt(s, [
  { text: 'Итог: MindAR + three.js. ', options: { bold: true, color: COL.brass } },
  { text: 'Единственное свободное (MIT) решение с трекингом лица, работающее в браузере без установки. Рендеринг — three.js, 3D-превью на лендинге — Google model-viewer, модели в формате glTF.', options: { color: COL.text } },
], { x: 0.9, y: 5.3, w: 11.5, h: 1.15, fontSize: 16 });

// =======================================================
// 5. Целевая аудитория и платформа
// =======================================================
s = pres.addSlide({ masterName: 'CONTENT' });
s.addText('Целевая аудитория и платформа', { placeholder: 'title' });
card(s, 0.6, 1.3, 5.9, 4.3);
txt(s, 'Покупатель', { x: 0.9, y: 1.55, w: 5.3, h: 0.5, fontSize: 20, bold: true, color: COL.brass });
txt(s, bullets(['Покупатели интернет-магазинов оптики, 18–45 лет', 'Снимается страх «не подойдёт к лицу»', 'Примерка по ссылке из карточки товара — за секунды', 'Снимком примерки можно поделиться']),
  { x: 0.9, y: 2.2, w: 5.3, h: 3.2, fontSize: 15, color: COL.text, valign: 'top' });
card(s, 6.8, 1.3, 5.9, 4.3);
txt(s, 'Бизнес', { x: 7.1, y: 1.55, w: 5.3, h: 0.5, fontSize: 20, bold: true, color: COL.text });
txt(s, bullets(['Онлайн-ритейл оптики, салоны, маркетплейсы', 'Меньше возвратов, выше конверсия карточки', 'Встраивается на сайт без мобильной разработки', 'Один код — все платформы']),
  { x: 7.1, y: 2.2, w: 5.3, h: 3.2, fontSize: 15, color: COL.text, valign: 'top' });
card(s, 0.6, 5.85, 12.1, 0.95);
txt(s, [
  { text: 'Платформа: ', options: { bold: true, color: COL.brass } },
  { text: 'любой смартфон или ПК с камерой и браузером. Видео обрабатывается на устройстве и никуда не отправляется. Требование — HTTPS.', options: { color: COL.text } },
], { x: 0.9, y: 6.02, w: 11.5, h: 0.6, fontSize: 15 });

// =======================================================
// 6. Архитектура
// =======================================================
s = pres.addSlide({ masterName: 'CONTENT' });
s.addText('Архитектура приложения', { placeholder: 'title' });
card(s, 0.6, 1.3, 3.7, 2.55);
numCircle(s, 0.85, 1.55, 1, COL.text3);
txt(s, 'Лендинг', { x: 1.4, y: 1.5, w: 2.7, h: 0.5, fontSize: 16, bold: true, color: COL.text, valign: 'middle' });
txt(s, 'index.html + landing.js\nколлекция, 3D-превью\nна model-viewer', { x: 0.85, y: 2.2, w: 3.3, h: 1.5, fontSize: 13, color: COL.text2, valign: 'top' });
card(s, 4.8, 1.3, 3.7, 2.55, COL.raised);
numCircle(s, 5.05, 1.55, 2);
txt(s, 'Каталог моделей', { x: 5.6, y: 1.5, w: 2.8, h: 0.5, fontSize: 16, bold: true, color: COL.text, valign: 'middle' });
txt(s, 'models.js + catalog.js\nфайлы glTF, авторы,\nнормализация к лицу', { x: 5.05, y: 2.2, w: 3.3, h: 1.5, fontSize: 13, color: COL.text2, valign: 'top' });
card(s, 9.0, 1.3, 3.7, 2.55);
numCircle(s, 9.25, 1.55, 3, COL.text3);
txt(s, 'Примерка', { x: 9.8, y: 1.5, w: 2.8, h: 0.5, fontSize: 16, bold: true, color: COL.text, valign: 'middle' });
txt(s, 'tryon.html + tryon.js\nMindAR, посадка по глазам,\nширина, снимок', { x: 9.25, y: 2.2, w: 3.3, h: 1.5, fontSize: 13, color: COL.text2, valign: 'top' });
txt(s, '→', { x: 4.3, y: 2.3, w: 0.5, h: 0.5, fontSize: 22, bold: true, color: COL.text3, align: 'center' });
txt(s, '→', { x: 8.5, y: 2.3, w: 0.5, h: 0.5, fontSize: 22, bold: true, color: COL.text3, align: 'center' });
card(s, 0.6, 4.2, 12.1, 2.5);
txt(s, 'Особенности реализации', { x: 0.9, y: 4.4, w: 11.5, h: 0.45, fontSize: 17, bold: true, color: COL.text });
txt(s, bullets([
  'Нажатие на карточку модели открывает tryon.html?model=<id> — примерку именно этой оправы',
  'Единый каталог: из него строятся и карточки лендинга, и список моделей в примерке',
  'Только статические файлы, без сервера и сборки; развёрнуто на Netlify по HTTPS',
  'Лендинг не загружает three.js и MindAR — они нужны только странице примерки',
]), { x: 0.9, y: 4.95, w: 11.5, h: 1.65, fontSize: 14.5, color: COL.text, valign: 'top' });

// =======================================================
// 7. Лендинг
// =======================================================
s = pres.addSlide({ masterName: 'CONTENT' });
s.addText('Лендинг с коллекцией', { placeholder: 'title' });
s.addImage({ path: path.join(IMG, 'landing-hero.jpg'), x: 0.6, y: 1.3, w: 6.2, h: 3.313 });
txt(s, 'Первый экран: 3D-модель можно вращать', { x: 0.6, y: 4.65, w: 6.2, h: 0.4, fontSize: 13, color: COL.text2 });
s.addImage({ path: path.join(IMG, 'landing-collection.jpg'), x: 7.2, y: 1.3, w: 5.5, h: 3.543 });
txt(s, '14 моделей, фильтр по типу; нажатие открывает AR', { x: 7.2, y: 4.95, w: 5.5, h: 0.4, fontSize: 13, color: COL.text2 });
card(s, 0.6, 5.25, 6.2, 1.1);
txt(s, bullets(['Фильтр: солнцезащитные и для зрения', 'Авторы моделей — в подвале, как требует CC BY']),
  { x: 0.85, y: 5.4, w: 5.8, h: 1.2, fontSize: 13.5, color: COL.text, valign: 'top' });

// =======================================================
// 8. Настоящие 3D-модели
// =======================================================
s = pres.addSlide({ masterName: 'CONTENT' });
s.addText('Настоящие 3D-модели: 14 оправ', { placeholder: 'title' });
// Полоса: все модели на канонической модели лица (800×262)
s.addImage({ path: path.join(IMG, 'fit-canonical.jpg'), x: 0.6, y: 1.25, w: 12.1, h: 3.96 });
txt(s, [
  { text: 'Нормализация: ', options: { bold: true, color: COL.brass } },
  { text: 'метры и условные единицы → см · фронт к камере · опорная точка — перемычка · прозрачные линзы. Проверка — на модели лица MindAR', options: { color: COL.text2 } },
], { x: 0.6, y: 5.25, w: 12.1, h: 0.35, fontSize: 12.5 });
const sources = [
  ['Khronos Group', 'glTF Sample Assets', '1 модель · CC BY 4.0'],
  ['Sketchfab (TiimB)', 'через примеры MindAR', '1 модель · CC BY 4.0'],
  ['Poly Pizza', 'iPoly3D, jeremy, Poly by Google, S. Paul Michael', '12 моделей · CC0 / CC BY 3.0'],
];
sources.forEach((r, i) => {
  const x = 0.6 + i * 4.1;
  card(s, x, 5.75, 3.9, 0.95);
  txt(s, r[0], { x: x + 0.2, y: 5.82, w: 3.5, h: 0.3, fontSize: 13, bold: true, color: COL.text });
  txt(s, r[1], { x: x + 0.2, y: 6.1, w: 3.5, h: 0.28, fontSize: 11, color: COL.text2 });
  txt(s, r[2], { x: x + 0.2, y: 6.36, w: 3.5, h: 0.28, fontSize: 11, color: COL.brass });
});
s.addNotes('Модели из трёх источников оказались несовместимы: разные единицы, ориентация, непрозрачные линзы. Модуль catalog.js приводит их к общему виду: метры и условные единицы — в сантиметры, повёрнутые модели — фронтом к камере, опорная точка — перемычка оправы, непрозрачные линзы — прозрачными. Восемь моделей, добавленных позже, прошли нормализацию без ручных поправок.');

// =======================================================
// 9. Ключевые механики AR
// =======================================================
s = pres.addSlide({ masterName: 'CONTENT' });
s.addText('Ключевые механики AR', { placeholder: 'title' });
[
  ['Посадка на переносицу', 'Перемычка оправы ложится на спинку носа (точка 6), размер — по межзрачковому расстоянию между уголками глаз. Якорь 168 даёт следование за поворотами головы.'],
  ['Окклюзия лица', 'Невидимая маска лица (colorWrite: false) заполняет буфер глубины: дужки корректно скрываются за головой.'],
  ['Быстрый запуск', 'Загружается только модель, выбранная на лендинге. Отражения на металле — от карты окружения, без бликов на линзах.'],
].forEach((m, i) => {
  const x = 0.6 + i * 4.18;
  card(s, x, 1.4, 3.9, 4.0);
  numCircle(s, x + 0.3, 1.75, i + 1);
  txt(s, m[0], { x: x + 0.3, y: 2.5, w: 3.3, h: 0.95, fontSize: 18, bold: true, color: COL.text, valign: 'top' });
  txt(s, m[1], { x: x + 0.3, y: 3.4, w: 3.3, h: 1.9, fontSize: 14, color: COL.text2, valign: 'top' });
});
card(s, 0.6, 5.7, 12.1, 1.0);
txt(s, [
  { text: 'Снимок примерки: ', options: { bold: true, color: COL.brass } },
  { text: 'композитинг видеокадра и WebGL-холста с учётом зеркалирования — PNG совпадает с экраном.', options: { color: COL.text } },
], { x: 0.9, y: 5.9, w: 11.5, h: 0.6, fontSize: 15 });

// =======================================================
// 10. Посадка: ошибка, найденная тестированием
// =======================================================
s = pres.addSlide({ masterName: 'CONTENT' });
s.addText('Посадка очков: находка тестирования', { placeholder: 'title' });
card(s, 0.6, 1.3, 5.9, 3.35);
txt(s, 'Было', { x: 0.9, y: 1.52, w: 5.3, h: 0.45, fontSize: 18, bold: true, color: COL.text2 });
txt(s, bullets([
  'Очки крепились к переносице с фиксированным смещением',
  'На реальном лице — примерно в 7 раз крупнее лица',
  'Причина в коде MindAR: якорь масштабируется множителем faceScale',
]), { x: 0.9, y: 2.1, w: 5.3, h: 2.4, fontSize: 15, color: COL.text2, valign: 'top' });
card(s, 6.8, 1.3, 5.9, 3.35, COL.raised);
txt(s, 'Стало', { x: 7.1, y: 1.52, w: 5.3, h: 0.45, fontSize: 18, bold: true, color: COL.brass });
txt(s, bullets([
  'Каждый кадр масштаб якоря компенсируется: модели остаются в сантиметрах',
  'Перемычка ложится на нос, размер — по межзрачковому расстоянию; крупные оправы растут вниз, а не на лоб',
  'Ползунок «Ширина» с размером оправы в мм',
]), { x: 7.1, y: 2.1, w: 5.3, h: 2.4, fontSize: 15, color: COL.text, valign: 'top' });
card(s, 0.6, 4.95, 12.1, 1.75);
txt(s, 'p = (q − t) / s', { x: 0.9, y: 5.2, w: 4.2, h: 0.7, fontSize: 28, bold: true, color: COL.brass, fontFace: 'Courier New' });
txt(s, 'Точка лица q (см) в локальных координатах якоря: t — точка переносицы 168, s — faceScale. Проверено по канонической модели MindAR: межзрачковое расстояние 6,3 см, переносица на 0,65 см выше линии глаз.', {
  x: 5.2, y: 5.15, w: 7.2, h: 1.4, fontSize: 14, color: COL.text2, valign: 'middle' });
s.addNotes('Ошибка проявилась только на реальном лице. Разобрал исходный код MindAR, нашёл множитель faceScale в матрице якоря и перешёл к посадке по точкам лица. Вторая находка: при опоре на центр линз крупные оправы уходили на лоб — опорной точкой стала перемычка.');

// =======================================================
// 11. Интерфейс примерки
// =======================================================
s = pres.addSlide({ masterName: 'CONTENT' });
s.addText('Интерфейс примерки', { placeholder: 'title' });
s.addImage({ path: path.join(IMG, 'tryon-panel.jpg'), x: 0.6, y: 1.3, w: 5.6, h: 1.852 });
txt(s, 'Панель на смартфоне: только ширина в мм и снимок — лицо ничем не закрыто', { x: 0.6, y: 3.25, w: 5.6, h: 0.4, fontSize: 13, color: COL.text2 });
s.addImage({ path: path.join(IMG, 'error-screen.jpg'), x: 7.0, y: 1.3, w: 5.7, h: 4.408 });
txt(s, 'Понятные ошибки камеры', { x: 7.0, y: 5.8, w: 5.7, h: 0.4, fontSize: 13, color: COL.text2 });
card(s, 0.6, 3.85, 5.6, 1.4);
txt(s, bullets([
  'Ссылка «Коллекция» — возврат на лендинг',
  'Другая модель — через коллекцию на лендинге',
  'Модель записана в адресе — ссылкой можно поделиться',
]), { x: 0.85, y: 4.05, w: 5.2, h: 1.45, fontSize: 13.5, color: COL.text, valign: 'top' });

// =======================================================
// 12. Тестирование
// =======================================================
s = pres.addSlide({ masterName: 'CONTENT' });
s.addText('Тестирование', { placeholder: 'title' });
[
  ['Лендинг, фильтр и загрузка всех 14 моделей', 'пройдено', COL.green],
  ['Переход с карточки на примерку этой модели', 'пройдено', COL.green],
  ['Посадка моделей на канонической модели лица', 'пройдено', COL.green],
  ['Прозрачные линзы, отказ в доступе к камере', 'пройдено', COL.green],
  ['Посадка на реальном лице (первая версия)', 'исправлено', COL.green],
  ['Первые 6 моделей на реальном лице', 'пройдено', COL.green],
  ['8 добавленных моделей на реальном лице', 'пройдено', COL.green],
  ['Снимок примерки в PNG', 'пройдено', COL.green],
].forEach((t, i) => {
  const y = 1.25 + i * 0.7;
  card(s, 0.6, y, 12.1, 0.58);
  txt(s, t[0], { x: 0.95, y: y + 0.04, w: 7.8, h: 0.5, fontSize: 14.5, color: COL.text, valign: 'middle' });
  s.addShape(pres.ShapeType.roundRect, { x: 9.0, y: y + 0.09, w: 3.35, h: 0.4, rectRadius: 0.2, fill: { color: t[2] }, line: { type: 'none' } });
  txt(s, t[1], { x: 9.0, y: y + 0.09, w: 3.35, h: 0.4, fontSize: 12.5, bold: true, color: COL.bg, align: 'center', valign: 'middle' });
});

// =======================================================
// 13. Результаты и перспективы
// =======================================================
s = pres.addSlide({ masterName: 'CONTENT' });
s.addText('Результаты и перспективы', { placeholder: 'title' });
card(s, 0.6, 1.3, 5.9, 5.35, COL.raised);
txt(s, 'Сделано', { x: 0.9, y: 1.55, w: 5.3, h: 0.5, fontSize: 20, bold: true, color: COL.brass });
txt(s, bullets([
  'Лендинг с коллекцией из 14 настоящих 3D-моделей',
  'Нажатие на модель открывает её AR-примерку',
  'Нормализация моделей из разных источников',
  'Посадка на переносицу, окклюзия, ширина в мм',
  'Снимок, понятные ошибки, развёртывание на Netlify',
  'Пояснительная записка — 39 страниц',
]), { x: 0.9, y: 2.2, w: 5.3, h: 4.2, fontSize: 15, color: COL.text, valign: 'top' });
card(s, 6.8, 1.3, 5.9, 5.35);
txt(s, 'Развитие', { x: 7.1, y: 1.55, w: 5.3, h: 0.5, fontSize: 20, bold: true, color: COL.text });
txt(s, bullets([
  'Модели реального ассортимента магазина',
  'Подбор оправ по форме лица',
  'Оценка освещения сцены — блики на линзах',
  'Интеграция с корзиной магазина',
  'Аналитика примерок',
]), { x: 7.1, y: 2.2, w: 5.3, h: 4.2, fontSize: 15, color: COL.text2, valign: 'top' });

// =======================================================
// 14. Финал
// =======================================================
s = pres.addSlide({ masterName: 'TITLE' });
txt(s, 'Спасибо за внимание!', { x: 0.9, y: 2.6, w: 11.5, h: 1.1, fontSize: 44, bold: true, color: COL.text, align: 'center' });
txt(s, 'Виртуальная примерка очков в браузере через WebAR', { x: 0.9, y: 3.85, w: 11.5, h: 0.5, fontSize: 18, color: COL.brass, align: 'center' });
txt(s, 'Кутбиддинов С.Б., ИКБО-31-24', { x: 0.9, y: 4.45, w: 11.5, h: 0.45, fontSize: 15, color: COL.text3, align: 'center' });

pres.writeFile({ fileName: OUT }).then(() => console.log('OK:', OUT));
