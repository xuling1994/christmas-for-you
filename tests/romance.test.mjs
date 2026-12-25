import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';

const source = (await readFile(new URL('../src/ui/RomanceExperience.js', import.meta.url), 'utf8'))
  .replace("import './romance.css';", '')
  .replace("'../storage/PhotoStore.js'", JSON.stringify(new URL('../src/storage/PhotoStore.js', import.meta.url).href))
  .replace("'../config/romance.js'", JSON.stringify(new URL('../src/config/romance.js', import.meta.url).href))
  .replace('import.meta.env.BASE_URL', "'/christmas-for-you/'");
const { RomanceExperience } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));

function setup(t, stored) {
  const dom = new JSDOM('<!doctype html><body></body>', { url: 'https://example.com/christmas-for-you/' });
  const { window } = dom;
  Object.assign(globalThis, { window, document: window.document, localStorage: window.localStorage, innerWidth: 390, innerHeight: 844 });
  if (stored) localStorage.setItem('winter-letter-v1', JSON.stringify(stored));
  window.HTMLCanvasElement.prototype.getContext = () => ({
    createLinearGradient: () => ({ addColorStop() {} }), fillRect() {}, beginPath() {}, arc() {}, fill() {}, fillText() {},
    moveTo() {}, lineTo() {}, stroke() {},
  });
  window.HTMLCanvasElement.prototype.setPointerCapture = () => {};
  window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  window.HTMLDialogElement.prototype.close = function () { this.open = false; setTimeout(() => this.dispatchEvent(new window.Event('close')), 0); };
  const app = new RomanceExperience();
  document.querySelector('.winter-frost-open').click();
  t.after(() => { clearTimeout(app.toastTimer); clearTimeout(app.giftTimer); dom.window.close(); });
  return { app, window };
}

test('all gifts are available immediately and collecting a star twice does not duplicate it', t => {
  const { app } = setup(t);
  assert.equal(document.querySelectorAll('.winter-nav').length, 5);
  document.querySelector('.winter-star').click(); document.querySelector('.winter-star').click();
  assert.equal(app.stars.size, 1);
  assert.deepEqual(JSON.parse(localStorage.getItem('winter-letter-v1')).stars, [0]);
  document.querySelectorAll('.winter-star').forEach(b => b.click());
  assert.equal(app.stars.size, 5);
  assert.match(document.querySelector('.winter-star-caption').textContent, /整棵树/);
});

test('memory cards reveal stories and keep a unique persistent discovery count', t => {
  const { app } = setup(t); app.gallery();
  const cards = [...document.querySelectorAll('.winter-memory')]; cards.forEach(b => { b.click(); b.click(); });
  assert.equal(app.memories.size, 10);
  assert.equal(cards[0].getAttribute('aria-expanded'), 'true');
  assert.equal(cards[0].querySelector('.winter-memory-back').hidden, false);
  assert.match(document.querySelector('.winter-progress').textContent, /10 \/ 10/);
});

test('switching between dialogs does not let the previous close event break the next dialog', async t => {
  const { app } = setup(t); app.gifts(); app.letter();
  let cleaned = false; app.onClose = () => { cleaned = true; };
  await new Promise(r => setTimeout(r, 5));
  assert.equal(cleaned, false);
  assert.equal(document.querySelectorAll('.winter-dialog').length, 1);
  document.querySelector('.winter-seal').click();
  assert.equal(document.querySelector('.winter-letter').hidden, false);
  app.dialog.close(); await new Promise(r => setTimeout(r, 5)); assert.equal(cleaned, true);
});

test('moods have different responses and a chosen date survives the next visit', t => {
  const { app } = setup(t); app.mood();
  const moods = document.querySelectorAll('.winter-moods button'); moods[0].click();
  assert.match(document.querySelector('.winter-response').textContent, /肩膀/);
  moods[2].click(); assert.match(document.querySelector('.winter-response').textContent, /不用假装开心/);
  app.date(); document.querySelectorAll('.winter-date-options button')[2].click();
  assert.equal(JSON.parse(localStorage.getItem('winter-letter-v1')).date, 2);
  app.date(); assert.match(document.querySelector('.winter-date-result').textContent, /热饮/);
  assert.match(document.querySelector('.winter-date-result').textContent, /当前设备/);
});

test('wishes are rendered as text, restored, and can be cleared', t => {
  const { app, window } = setup(t); app.wish();
  const input = document.querySelector('textarea'); input.value = '<img src=x onerror=alert(1)> 想一起看雪';
  document.querySelector('.winter-wish').dispatchEvent(new window.Event('submit', { cancelable: true }));
  app.wish(); assert.equal(document.querySelector('textarea').value, input.value);
  assert.equal(document.querySelector('.winter-dialog img'), null);
  document.querySelector('.winter-wish .winter-small').click();
  assert.equal(JSON.parse(localStorage.getItem('winter-letter-v1')).wish, '');
});

test('frost requires clearing distinct areas rather than tapping one spot repeatedly', t => {
  const { app } = setup(t); app.frost(); const canvas = document.querySelector('.winter-frost-canvas');
  for (let i = 0; i < 100; i++) canvas.onpointerdown({ clientX: 20, clientY: 20, pointerId: 1 });
  assert.ok(document.querySelector('.winter-frost'));
  for (let y = 40; y < 800 && app.frostEl; y += 60) for (let x = 40; x < 390 && app.frostEl; x += 60) canvas.onpointerdown({ clientX: x, clientY: y, pointerId: 1 });
  assert.equal(document.querySelector('.winter-frost'), null);
});

test('invalid saved collections do not crash the experience', t => {
  const { app } = setup(t, { stars: [null, -1, 100, '0'], memories: {} });
  assert.equal(app.stars.size, 0); assert.equal(app.memories.size, 0);
});


test('photo selection supports zero, subsets, and reloading', t => {
  const { app, window } = setup(t); app.choosePhotos();
  const inputs = [...document.querySelectorAll('.winter-photo-selector input')];
  assert.equal(inputs.length, 10); inputs.forEach((input, i) => input.checked = i < 2);
  document.querySelector('.winter-photo-selector').dispatchEvent(new window.Event('submit', { cancelable: true }));
  assert.equal(document.querySelectorAll('.winter-memory').length, 2);
  app.choosePhotos(); document.querySelectorAll('.winter-photo-selector input').forEach(input => input.checked = false);
  document.querySelector('.winter-photo-selector').dispatchEvent(new window.Event('submit', { cancelable: true }));
  assert.equal(document.querySelectorAll('.winter-memory').length, 0);
  assert.deepEqual(JSON.parse(localStorage.getItem('winter-letter-v1')).selectedPhotoIds, []);
});

test('album editing saves text, ordering and visibility', t => {
  const {app}=setup(t); app.editPhotos();
  const fields=document.querySelectorAll('.winter-edit-field input');
  fields[0].value='我们的合照'; fields[0].dispatchEvent(new window.Event('input'));
  const controls=[...document.querySelectorAll('.winter-edit-row button')];
  controls.find(b=>b.textContent==='下移').click();
  document.querySelector('.winter-visible-choice input').click();
  [...document.querySelectorAll('.winter-album-actions button')].find(b=>b.textContent==='保存并预览').click();
  const saved=JSON.parse(localStorage.getItem('winter-letter-v1'));
  assert.equal(saved.album[1].title,'我们的合照');
  assert.equal(saved.album[0].enabled,false);
  assert.equal(document.querySelectorAll('.winter-memory').length,9);
});

test('reordering keeps unsaved visibility choices', t => {
  const {app}=setup(t); app.editPhotos();
  document.querySelector('.winter-visible-choice input').click();
  [...document.querySelectorAll('.winter-edit-row button')].find(b=>b.textContent==='下移').click();
  assert.equal(document.querySelectorAll('.winter-visible-choice input')[1].checked,false);
  [...document.querySelectorAll('.winter-album-actions button')].find(b=>b.textContent==='保存并预览').click();
  assert.equal(JSON.parse(localStorage.getItem('winter-letter-v1')).album[1].enabled,false);
});
