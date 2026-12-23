import { ROMANCE as config } from '../config/romance.js';
import './romance.css';

const KEY = 'winter-letter-v1';
const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
const read = () => { try { const value = JSON.parse(localStorage.getItem(KEY) || '{}'); return value && typeof value === 'object' && !Array.isArray(value) ? value : {}; } catch { return {}; } };
const node = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text) el.textContent = text; return el; };
const button = (label, action, cls = 'winter-button') => { const el = node('button', cls, label); el.type = 'button'; el.addEventListener('click', action); return el; };

export class RomanceExperience {
  constructor() {
    this.state = read();
    this.stars = new Set((Array.isArray(this.state.stars) ? this.state.stars : []).filter(i => Number.isInteger(i) && i >= 0 && i < config.reasons.length));
    this.memories = new Set((Array.isArray(this.state.memories) ? this.state.memories : []).filter(i => Number.isInteger(i) && i >= 0 && i < config.memories.length));
    this.root = node('div', 'winter');
    this.root.innerHTML = `<header class="winter-header"><a class="winter-wordmark" href="#" aria-label="回到圣诞树">✧ 冬日来信</a><span class="winter-edition">A LITTLE CHRISTMAS, JUST FOR YOU</span><button type="button" class="winter-small" data-restart>重温开场</button></header>
      <section class="winter-heading"><p class="winter-eyebrow"></p><h2></h2><p class="winter-subtitle">有些话，想藏在星星里，慢慢说给你听。</p><span class="winter-days"></span></section>
      <div class="winter-ornaments" aria-label="点亮五颗心意星星"></div><p class="winter-star-caption" aria-live="polite"></p>
      <nav class="winter-dock" aria-label="探索你的冬日礼物"></nav><div class="winter-toast" role="status"></div>
      <footer class="winter-credit">基于 <a href="https://github.com/zwxll/galaxy-christmas-tree" target="_blank" rel="noopener">Galaxy Christmas Tree · zwxll</a> · 原作者抖音 Vvxxx1223</footer>`;
    document.body.append(this.root);
    this.root.querySelector('.winter-eyebrow').textContent = `TO / ${config.recipient}`;
    this.root.querySelector('h2').textContent = config.title;
    if (/^\d{4}-\d{2}-\d{2}$/.test(config.since)) {
      const days = Math.floor((Date.now() - new Date(`${config.since}T00:00:00+08:00`).getTime()) / 86400000) + 1;
      if (Number.isFinite(days) && days > 0) this.root.querySelector('.winter-days').textContent = `一起走过的第 ${days} 天`;
    }
    this.root.querySelector('[data-restart]').onclick = () => this.frost();
    this.root.querySelector('.winter-wordmark').onclick = e => { e.preventDefault(); this.scene?.setMode('TREE'); this.controls?.syncModeUI(); };
    const dock = this.root.querySelector('.winter-dock');
    [['✦', '回忆寻宝', () => this.gallery()], ['♧', '拆礼物', () => this.gifts()], ['♡', '今天的心情', () => this.mood()], ['✉', '约会邀请', () => this.date()], ['☄', '许个愿', () => this.wish()]].forEach(([icon, label, action]) => {
      const b = button('', action, 'winter-nav'); b.append(node('span', '', icon), node('span', '', label)); dock.append(b);
    });
    this.renderStars();
    this.frost();
  }

  attach(scene, controls, sound) {
    this.scene = scene; this.controls = controls; this.sound = sound;
    scene.setTheme('pinkGold'); controls.applyThemeUI('pinkGold');
    controls.savedGreeting = config.recipient; controls.greetingEl.textContent = config.recipient;
    controls.blessing = { to: config.recipient, lines: config.letter.slice(1), sender: config.sender, fireworkText: config.finale };
    controls.cancelIntroPoetry();
    for (const [i, memory] of config.memories.entries()) {
      if (memory.image) scene.photoWall.addPhoto({ id: `winter-memory-${i}`, dataUrl: asset(memory.image) });
    }
    controls.refreshPhotoUI();
  }

  persist() {
    try { localStorage.setItem(KEY, JSON.stringify({ ...this.state, stars: [...this.stars], memories: [...this.memories] })); return true; }
    catch { this.toast('浏览器暂不能保存，当前页面仍可以继续体验。'); return false; }
  }

  toast(text) {
    const t = this.root.querySelector('.winter-toast'); t.textContent = text; t.classList.add('visible');
    clearTimeout(this.toastTimer); this.toastTimer = setTimeout(() => t.classList.remove('visible'), 4200);
  }

  renderStars() {
    const wrap = this.root.querySelector('.winter-ornaments'); wrap.replaceChildren();
    config.reasons.forEach((reason, i) => {
      const b = button('✦', () => {
        this.stars.add(i); this.persist(); this.renderStars(); this.toast(reason);
        this.scene?.triggerSparkAtNDC((i - 2) * .22, .15 - i * .12);
        this.sound?.playSfx('gather');
        if (this.stars.size === config.reasons.length) this.root.classList.add('winter-lit');
      }, `winter-star ${this.stars.has(i) ? 'is-lit' : ''}`);
      b.setAttribute('aria-label', `第 ${i + 1} 颗心意星星${this.stars.has(i) ? '，已点亮' : '，点击点亮'}`);
      b.setAttribute('aria-pressed', String(this.stars.has(i))); wrap.append(b);
    });
    this.root.querySelector('.winter-star-caption').textContent = this.stars.size === config.reasons.length ? '整棵树，都在替我说喜欢你。' : `点亮星星，收集我的小小心意 · ${this.stars.size} / ${config.reasons.length}`;
  }

  modal(kicker, title) {
    this.dialog?.close(); this.dialog?.remove(); this.onClose?.(); this.onClose = null;
    this.lastFocus = document.activeElement;
    const dialog = node('dialog', 'winter-dialog');
    const close = button('×', () => dialog.close(), 'winter-close'); close.setAttribute('aria-label', '关闭窗口');
    const body = node('div', 'winter-dialog-body');
    const heading = node('h2', '', title); heading.id = 'winter-dialog-title';
    dialog.setAttribute('aria-labelledby', heading.id); body.append(node('p', 'winter-eyebrow', kicker), heading);
    dialog.append(close, body); document.body.append(dialog); this.dialog = dialog;
    dialog.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } });
    dialog.addEventListener('close', () => { if (this.dialog !== dialog) return; this.onClose?.(); this.onClose = null; dialog.remove(); (this.lastFocus?.isConnected ? this.lastFocus : this.root.querySelector('.winter-nav'))?.focus?.(); });
    dialog.addEventListener('keydown', e => e.stopPropagation());
    dialog.showModal(); return body;
  }

  frost() {
    if (this.frostEl) return;
    const overlay = node('section', 'winter-frost'); this.frostEl = overlay;
    overlay.setAttribute('aria-label', '擦开冬日玻璃，打开礼物');
    const copy = node('div', 'winter-frost-copy');
    copy.append(node('p', 'winter-eyebrow', 'A GIFT, WAITING FOR YOU'), node('h2', '', `给${config.recipient}的冬日礼物`), node('p', '', '擦一擦玻璃，让藏好的星光透进来。'));
    const canvas = node('canvas', 'winter-frost-canvas'); canvas.setAttribute('aria-hidden', 'true');
    const progress = node('p', 'winter-frost-progress', '用手指或鼠标擦开这扇窗');
    const open = button('直接拆开礼物', () => reveal(), 'winter-button winter-frost-open');
    overlay.append(copy, canvas, progress, open); document.body.append(overlay);
    this.root.inert = true; const ctx = canvas.getContext('2d'); let down = false; let last; const cells = new Set();
    const draw = () => {
      canvas.width = innerWidth; canvas.height = innerHeight;
      ctx.globalCompositeOperation = 'source-over';
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, '#c0d5e8'); gradient.addColorStop(.5, '#8c9ab7'); gradient.addColorStop(1, '#d8b7cc');
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#ffffff55'; for (let i = 0; i < 220; i++) { ctx.beginPath(); ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, Math.random() * 2 + 1, 0, Math.PI * 2); ctx.fill(); }
      ctx.textAlign = 'center'; ctx.fillStyle = '#30344f'; ctx.font = `${Math.min(42, innerWidth * .075)}px serif`; ctx.fillText('有一份冬日礼物，等你拆开', innerWidth / 2, innerHeight * .43);
      ctx.fillStyle = '#414660'; ctx.font = '16px serif'; ctx.fillText('轻轻擦开，看看藏在后面的心意', innerWidth / 2, innerHeight * .5);
      cells.clear(); progress.textContent = '用手指或鼠标擦开这扇窗';
    };
    const reveal = () => {
      if (!this.frostEl) return;
      window.removeEventListener('resize', draw); overlay.remove(); this.frostEl = null; this.root.inert = false;
      this.sound?.unlock({ fromGesture: true }); this.scene?.replayIntro(); this.root.querySelector('.winter-nav').focus();
      this.toast('礼物都可以直接打开。也可以先点亮一颗星星。');
    };
    const erase = e => {
      const x = e.clientX, y = e.clientY, radius = Math.max(42, Math.min(innerWidth, innerHeight) * .085);
      ctx.globalCompositeOperation = 'destination-out'; ctx.lineWidth = radius * 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(last?.x ?? x, last?.y ?? y); ctx.lineTo(x, y); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
      // Track distinct erased grid cells, so repeated rubbing in one spot does not complete the reveal.
      for (let row = 0; row < 16; row++) for (let col = 0; col < 12; col++) {
        const px = (col + .5) * innerWidth / 12, py = (row + .5) * innerHeight / 16;
        const ax = last?.x ?? x, ay = last?.y ?? y, dx = x - ax, dy = y - ay;
        const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
        if (Math.hypot(px - ax - dx * t, py - ay - dy * t) < radius) cells.add(row * 12 + col);
      }
      last = { x, y }; const percent = Math.min(100, Math.round(cells.size / 192 / .3 * 100));
      progress.textContent = `星光正在透进来 · ${percent}%`; if (percent >= 100) reveal();
    };
    canvas.onpointerdown = e => { down = true; last = null; canvas.setPointerCapture(e.pointerId); erase(e); };
    canvas.onpointermove = e => { if (down) erase(e); };
    canvas.onpointerup = canvas.onpointercancel = () => { down = false; last = null; };
    draw(); window.addEventListener('resize', draw); open.focus();
  }

  gallery() {
    const body = this.modal('LITTLE MOMENTS', '把回忆，一张张找回来');
    body.append(node('p', 'winter-muted', '翻开三枚挂件，看看我藏起来的小故事。'));
    const count = node('p', 'winter-progress'); const update = () => { count.textContent = `已发现 ${this.memories.size} / ${config.memories.length} 段回忆`; }; update(); body.append(count);
    const grid = node('div', 'winter-memory-grid');
    config.memories.forEach((m, i) => {
      const card = button('', () => {
        this.memories.add(i); this.persist(); update(); card.classList.add('is-open');
        card.setAttribute('aria-expanded', 'true'); card.querySelector('.winter-memory-back').hidden = false; card.querySelector('.winter-memory-front').hidden = true;
        this.sound?.playSfx('flip');
      }, 'winter-memory'); card.setAttribute('aria-expanded', 'false');
      const front = node('span', 'winter-memory-front'); front.append(node('span', 'winter-memory-symbol', ['✧', '❄', '☾'][i % 3]), node('span', '', `回忆 ${i + 1}`), node('small', '', '轻轻翻开'));
      const back = node('span', 'winter-memory-back'); back.hidden = true;
      if (m.image) { const img = node('img'); img.src = asset(m.image); img.alt = m.title; img.onerror = () => { img.hidden = true; }; back.append(img); }
      else back.append(node('span', 'winter-photo-placeholder', ['✧', '❄', '☾'][i % 3]));
      back.append(node('small', '', m.date), node('strong', '', m.title), node('span', '', m.text)); card.append(front, back); grid.append(card);
    }); body.append(grid);
  }

  gifts() {
    const body = this.modal('SOMETHING FROM MY HEART', '树下有三份礼物');
    body.append(node('p', 'winter-muted', '不用猜对什么，每一份都属于你。'));
    const grid = node('div', 'winter-gift-grid');
    [['一封信', '想说的话', () => this.letter()], ['一个约定', '下一次见面', () => this.date()], ['一场烟花', '为你而绽放', () => this.fireworks()]].forEach(([title, sub, action], i) => {
      const b = button('', () => {
        if (b.classList.contains('unwrapping')) return;
        b.classList.add('unwrapping'); b.setAttribute('aria-label', `${title}，正在拆开`);
        this.giftTimer = setTimeout(action, 550);
      }, `winter-gift gift-${i}`); b.append(node('span', 'winter-gift-box', '✦'), node('strong', '', title), node('small', '', sub)); grid.append(b);
    }); body.append(grid); this.onClose = () => clearTimeout(this.giftTimer);
  }

  letter() {
    const body = this.modal('SEALED WITH LOVE', '有一封信，只写给你');
    const envelope = button('♡', () => {
      envelope.remove(); paper.hidden = false; paper.classList.add('is-revealed');
      this.sound?.playSfx('flip');
    }, 'winter-seal'); envelope.setAttribute('aria-label', '打开火漆印，阅读情书');
    body.append(node('p', 'winter-muted', '轻触这枚印章，拆开我的心里话。'), envelope);
    const paper = node('article', 'winter-letter'); paper.hidden = true;
    config.letter.forEach(text => paper.append(node('p', '', text)));
    paper.append(node('p', 'winter-signature', config.sender));
    if (config.voice) {
      const audio = node('audio'); audio.controls = true; audio.preload = 'none'; audio.src = asset(config.voice);
      const message = node('p', 'winter-muted', '还有一段，想亲口说给你听。');
      audio.addEventListener('play', () => this.sound?.setPageHidden(true));
      audio.addEventListener('pause', () => this.sound?.setPageHidden(document.hidden));
      audio.addEventListener('error', () => { message.textContent = '这段录音暂时没能打开，先把信读给你。'; });
      this.onClose = () => { audio.pause(); this.sound?.setPageHidden(document.hidden); }; paper.append(message, audio);
    }
    body.append(paper);
  }

  mood() {
    const body = this.modal('HOW ARE YOU, REALLY?', '今天，想被怎样陪着？');
    const options = node('div', 'winter-moods'); const response = node('div', 'winter-response'); response.setAttribute('aria-live', 'polite');
    const replies = [
      ['☁', '有点累', '辛苦啦，先把今天放下来。', '不用现在就振作，喝口水，肩膀松一松。今天的你已经做得很好了。', '读一封暖暖的信', () => this.letter()],
      ['♡', '想你了', '我也想把下一次见面提前。', '把想念先存进这棵树里，再挑一件下次想一起做的小事。', '挑选下一次约会', () => this.date()],
      ['☂', '不太开心', '不想说也没关系。', '你可以安静看一会儿雪，也可以拆开我的信。这里不用假装开心。', '安静看一会儿雪', () => this.dialog.close()],
      ['✦', '来拆礼物', '给你的惊喜，一直都在。', '今天想先拆哪一份？每一份里面，都藏了一点我的心意。', '打开礼物盒', () => this.gifts()],
    ];
    replies.forEach(([icon, label, title, text, cta, action]) => {
      const b = button(`${icon} ${label}`, () => {
        options.querySelectorAll('button').forEach(el => el.setAttribute('aria-pressed', String(el === b)));
        response.replaceChildren(node('h3', '', title), node('p', '', text), button(cta, action));
        this.scene?.setTheme(label === '不太开心' ? 'auroraIce' : 'pinkGold');
        if (this.scene) this.controls.applyThemeUI(this.scene.themeId);
      }); b.setAttribute('aria-pressed', 'false'); options.append(b);
    }); body.append(options, response);
  }

  date() {
    const body = this.modal('OUR NEXT LITTLE ADVENTURE', '下一次见面，听你的');
    body.append(node('p', 'winter-muted', '选一件想一起做的小事，也可以让星星替你抽签。'));
    const options = node('div', 'winter-date-options'); const result = node('div', 'winter-date-result'); result.setAttribute('aria-live', 'polite');
    const choose = index => {
      this.state.date = index; this.persist();
      options.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(index === i)));
      result.replaceChildren(node('small', 'winter-eyebrow', 'YOU + ME'), node('h3', '', config.dates[index]), node('p', '', '时间可以慢慢商量，期待已经开始。'), button('保存约会邀请卡', () => this.saveCard(config.dates[index])));
      result.append(node('p', 'winter-muted', '选择保存在当前设备；保存卡片后，可以亲手发给对方。'));
    };
    config.dates.forEach((text, i) => { const b = button(text, () => choose(i)); b.setAttribute('aria-pressed', 'false'); options.append(b); });
    body.append(options, button('让星星帮我选', () => choose(Math.floor(Math.random() * config.dates.length))), result);
    if (Number.isInteger(this.state.date) && config.dates[this.state.date]) choose(this.state.date);
  }

  saveCard(text) {
    const canvas = document.createElement('canvas'); canvas.width = 900; canvas.height = 1200; const ctx = canvas.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 900, 1200); g.addColorStop(0, '#18243a'); g.addColorStop(1, '#372235'); ctx.fillStyle = g; ctx.fillRect(0, 0, 900, 1200);
    ctx.strokeStyle = '#d7b47b'; ctx.strokeRect(40, 40, 820, 1120); ctx.fillStyle = '#e8c89b'; ctx.textAlign = 'center'; ctx.font = '24px sans-serif'; ctx.fillText('A LITTLE DATE WITH YOU', 450, 150);
    ctx.font = '96px serif'; ctx.fillText('✧', 450, 320); ctx.fillStyle = '#fff5ec'; ctx.font = '42px serif'; ctx.fillText('下一次见面，听你的', 450, 445);
    const wrap = (value, y, font = '34px sans-serif', width = 690) => {
      ctx.font = font; let line = ''; for (const char of value) { if (ctx.measureText(line + char).width > width) { ctx.fillText(line, 450, y); y += 54; line = ''; } line += char; } if (line) ctx.fillText(line, 450, y); return y;
    };
    const y = wrap(text, 590); ctx.fillStyle = '#d8c1b9'; wrap(`TO: ${config.recipient}`, y + 120, '26px sans-serif'); wrap(`FROM: ${config.sender}`, y + 190, '26px sans-serif');
    ctx.font = '25px serif'; ctx.fillText('时间可以慢慢商量，期待已经开始。', 450, 1020);
    canvas.toBlob(blob => {
      if (!blob) { this.toast('暂时无法生成图片，请重试。'); return; }
      const url = URL.createObjectURL(blob); const a = node('a'); a.href = url; a.download = '我们的约会邀请.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    }, 'image/png');
  }

  wish() {
    const body = this.modal('MAKE A LITTLE WISH', '把愿望交给今晚的星星');
    const form = node('form', 'winter-wish'); const label = node('label', '', '这个冬天，你有什么小小的愿望？'); label.htmlFor = 'winter-wish-text';
    const input = node('textarea'); input.id = label.htmlFor; input.maxLength = 180; input.rows = 4; input.required = true; input.placeholder = '想一起去看雪，或者，只想明天睡个好觉。'; input.value = typeof this.state.wish === 'string' ? this.state.wish : '';
    const status = node('p', 'winter-muted'); status.setAttribute('aria-live', 'polite');
    status.textContent = this.state.wish ? '上次的愿望还在这里。只保存在当前浏览器。' : '只保存在当前浏览器，不会自动发送给任何人。';
    const submit = button('放飞我的愿望', () => {}); submit.type = 'submit';
    form.onsubmit = e => { e.preventDefault(); const text = input.value.trim(); if (!text) { input.setCustomValidity('先写一个小愿望吧。'); input.reportValidity(); return; } input.setCustomValidity(''); this.state.wish = text; const saved = this.persist(); status.textContent = saved ? '愿望已留在这颗星星里。下次用同一浏览器打开，还能看见。' : '星星收到了你的愿望，但这个浏览器没能保存它。'; body.classList.remove('wish-sent'); void body.offsetWidth; body.classList.add('wish-sent'); this.scene?.triggerSparkAtNDC(0, .5); };
    input.oninput = () => input.setCustomValidity('');
    const clear = button('清除这个愿望', () => { this.state.wish = ''; input.value = ''; status.textContent = this.persist() ? '愿望已清除，新的故事可以慢慢写。' : '本次页面已清空，但浏览器中的记录可能未能移除。'; }, 'winter-small');
    form.append(label, input, submit, clear, status); body.append(node('div', 'winter-wish-star', '✦'), form);
  }

  fireworks() {
    const body = this.modal('A SKY FULL OF YOU', '为你，点亮这一片夜空');
    body.append(node('p', 'winter-muted', config.finale), button('开始专属烟花', () => {
      this.dialog.close(); if (this.controls) { this.controls.startFireworks(); }
      else this.toast('3D 场景未能启动，但想送你的祝福一直都在：' + config.finale);
    }));
  }
}
