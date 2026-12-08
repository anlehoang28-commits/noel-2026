'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const canvas = $('scene');
  const ctx = canvas?.getContext('2d', { alpha: false });
  const touch = $('tree-touch');
  if (!ctx || !touch) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const colors = ['#c68a24', '#d94c61', '#28856b', '#d16caa'];
  const wishes = [
    'Giáng Sinh an lành nhé bé yêu của anh ❤️',
    'Cảm ơn em đã đến và sưởi ấm mùa đông của anh ✨',
    'Chúc công chúa của anh luôn xinh đẹp, vui vẻ và mãi bên anh 🎅',
    'Món quà tuyệt nhất của anh chính là có em bên cạnh 🎁',
    'Ngoài kia trời có lạnh, ở đây luôn có anh thương em ❤️'
  ];
  const letters = [
    'Giữa những ngày đông lạnh nhất, em là điều ấm áp nhất anh có. Chúc bé yêu một Giáng Sinh bình an, ngập tràn tiếng cười và những cái ôm thật chặt. ❤️',
    'Cảm ơn em vì những điều bé xíu mà dịu dàng: một tin nhắn, một nụ cười, một lần nắm tay. Có em, những ngày bình thường cũng hóa thành ngày lễ. ✨',
    'Anh không xin ông già Noel món quà nào nữa. Anh chỉ mong công chúa của anh luôn khỏe mạnh, hạnh phúc, và chúng ta sẽ cùng đón thêm thật nhiều mùa Giáng Sinh. 🎄',
    'Nếu mỗi dải sáng là một lời thương, cả bầu trời này vẫn chưa đủ nói hết lòng anh. Mùa đông này, mùa đông sau, anh vẫn muốn ở cạnh em. 💌'
  ];
  const rand = (a, b) => a + Math.random() * (b - a);
  let width = 0, height = 0, area, opened = false, angle = 0;
  let compact = false, scale = 1, burstAt = -10000, last = 0, elapsed = 0;
  let frame = 0, wishIndex = 0, cardIndex = 0, pointer = null, holdTimer;
  let wishTimer, fadeTimer;
  const bokeh = [], snow = [], stars = [], floating = [];
  let backdrop;
  const background = document.createElement('canvas');
  const backgroundCtx = background.getContext('2d');

  // Reuse soft glows for bokeh and ribbon lights without per-frame blur.
  const sprites = colors.map(color => {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 32;
    const brush = sprite.getContext('2d');
    if (!brush) return sprite;
    const glow = brush.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, '#fff9e6');
    glow.addColorStop(.15, color);
    glow.addColorStop(1, `${color}00`);
    brush.fillStyle = glow;
    brush.fillRect(0, 0, 32, 32);
    return sprite;
  });

  function resize() {
    width = innerWidth;
    height = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    area = touch.getBoundingClientRect();
    backdrop = ctx.createLinearGradient(0, 0, width, height);
    backdrop.addColorStop(0, '#f8fafc');
    backdrop.addColorStop(.5, '#fffdf9');
    backdrop.addColorStop(1, '#f3f7f5');
    bokeh.length = 0;
    for (let i = 0; i < (width < 600 ? 24 : 40); i++) {
      bokeh.push({ x: rand(0, width), y: rand(0, height), r: rand(18, 85), phase: rand(0, 6), color: i % 3 });
    }
    if (backgroundCtx) {
      background.width = canvas.width;
      background.height = canvas.height;
      backgroundCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      backgroundCtx.fillStyle = backdrop;
      backgroundCtx.fillRect(0, 0, width, height);
      for (const [x, y, color] of [[width * .15, height * .3, '#edcedf38'], [width * .85, height * .65, '#f0d9a538']]) {
        const r = Math.max(width, height) * .7;
        const glow = backgroundCtx.createRadialGradient(x, y, 0, x, y, r);
        glow.addColorStop(0, color);
        glow.addColorStop(1, '#fffdf900');
        backgroundCtx.fillStyle = glow;
        backgroundCtx.fillRect(0, 0, width, height);
      }
    }
    snow.length = stars.length = 0;
    for (let i = 0; i < (width < 600 ? 150 : 240); i++) {
      snow.push({ x: rand(0, width), y: rand(0, height), z: rand(.25, 1), phase: rand(0, 6) });
    }
    for (let i = 0; i < 65; i++) stars.push({ x: rand(0, width), y: rand(0, height), phase: rand(0, 6), r: rand(.4, 1.3) });
  }

  function burst() {
    if (!opened || elapsed - burstAt < 1200) return;
    burstAt = elapsed;
    for (let i = 0; i < 24; i++) floating.push({
      x: area.left + area.width / 2, y: area.top + area.height * .65,
      vx: rand(-100, 100), vy: rand(-190, -70), life: 0,
      symbol: i % 3 === 0 ? '🎁' : (i % 2 ? '❤️' : '✨'), spin: rand(-.5, .5)
    });
  }
  function drawTree(dt, time) {
    const cx = area.left + area.width / 2;
    const treeHeight = Math.min(area.height - 70, 540);
    const radius = Math.min(area.width * .38, treeHeight * .52);
    const base = area.top + (area.height + treeHeight) / 2 - 14;
    scale += ((compact ? .65 : 1) - scale) * Math.min(1, dt * 5);
    if (!reduced.matches && !pointer) angle += dt * .18;
    const age = (elapsed - burstAt) / 1000;
    const bloom = age < 2.8 ? Math.sin(age / 2.8 * Math.PI) ** 2 * .08 : 0;
    ctx.save();
    ctx.translate(cx, base);
    ctx.scale(scale * (1 + bloom), scale * (1 + bloom));
    ctx.fillStyle = '#355e4920';
    ctx.beginPath();
    ctx.ellipse(0, 10, radius * 1.05, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#805c40';
    ctx.fillRect(-6, -18, 12, 28);
    // Overlapping evergreen tiers make the silhouette readable at every angle.
    for (let tier = 4; tier >= 0; tier--) {
      const bottom = -treeHeight + treeHeight * (tier + 1) / 5;
      const top = tier ? bottom - treeHeight * .36 : -treeHeight;
      const r = radius * (tier + 1) / 5;
      const foliage = ctx.createLinearGradient(-r, 0, r, 0);
      foliage.addColorStop(0, '#397c61');
      foliage.addColorStop(.45, '#245b45');
      foliage.addColorStop(1, '#174432');
      ctx.fillStyle = foliage;
      ctx.beginPath();
      ctx.moveTo(0, top);
      ctx.quadraticCurveTo(-r * .35, bottom - treeHeight * .08, -r, bottom);
      ctx.quadraticCurveTo(0, bottom + 9, r, bottom);
      ctx.quadraticCurveTo(r * .35, bottom - treeHeight * .08, 0, top);
      ctx.fill();
      ctx.strokeStyle = '#76a18a88';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    const point = t => {
      const a = t * Math.PI * 12 + angle;
      const r = radius * t;
      const z = Math.sin(a);
      return [Math.cos(a) * r, -treeHeight + t * treeHeight + z * r * .1, z];
    };
    ctx.lineCap = 'round';
    // Draw only the front-facing half of the spiral; the back is behind foliage.
    for (const [lineWidth, alpha] of [[7, .13], [1.6, .9]]) {
      ctx.beginPath();
      let connected = false;
      for (let i = 0; i <= 360; i++) {
        const [x, y, z] = point(i / 360);
        if (z < 0) { connected = false; continue; }
        if (connected) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
        connected = true;
      }
      ctx.strokeStyle = '#dfb356';
      ctx.globalAlpha = alpha;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
    for (let i = 1; i <= 84; i++) {
      const [x, y, z] = point(i / 85);
      if (z < 0) continue;
      const color = i % colors.length;
      ctx.globalAlpha = .7 + Math.sin(time * 1.7 + i) ** 2 * .3;
      ctx.drawImage(sprites[color], x - 10, y - 10, 20, 20);
      ctx.fillStyle = colors[color];
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const starY = -treeHeight - 9;
    ctx.drawImage(sprites[0], -33, starY - 33, 66, 66);
    ctx.fillStyle = '#e0aa35';
    ctx.strokeStyle = '#92651a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const r = i % 2 ? 6 : 15;
      if (!i) ctx.moveTo(Math.cos(a) * r, starY + Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, starY + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function render(now) {
    frame = 0;
    const dt = Math.min((now - (last || now)) / 1000, .04);
    last = now;
    elapsed += dt * 1000;
    const time = reduced.matches ? 0 : elapsed / 1000;
    if (backgroundCtx) ctx.drawImage(background, 0, 0, width, height);
    else { ctx.fillStyle = backdrop; ctx.fillRect(0, 0, width, height); }
    for (const light of bokeh) {
      ctx.globalAlpha = .1 + .08 * Math.sin(time * .4 + light.phase) ** 2;
      const x = light.x + Math.sin(time * .12 + light.phase) * 12;
      ctx.drawImage(sprites[light.color], x - light.r, light.y - light.r, light.r * 2, light.r * 2);
    }
    for (const s of stars) {
      ctx.globalAlpha = .2 + .5 * Math.sin(time * .7 + s.phase) ** 2;
      ctx.fillStyle = '#9b7745';
      ctx.fillRect(s.x, s.y, s.r, s.r);
    }
    ctx.globalAlpha = 1;
    if (opened) drawTree(dt, time);
    for (const s of snow) {
      if (!reduced.matches) {
        s.y += dt * (18 + s.z * 38);
        s.x += dt * (Math.sin(time * .5 + s.phase) * 9 + 4) * s.z;
        if (s.y > height + 5) { s.y = -5; s.x = rand(0, width); }
        if (s.x > width + 5) s.x = -5;
        if (s.x < -5) s.x = width + 5;
      }
      const r = .8 + s.z * 3;
      ctx.globalAlpha = .35 + s.z * .5;
      ctx.fillStyle = s.z > .65 ? '#7f99ac' : '#a6b8c5';
      ctx.beginPath();
      ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
      ctx.fill();
      if (s.z > .8) {
        ctx.strokeStyle = '#718da2';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let arm = 0; arm < 3; arm++) {
          const a = arm * Math.PI / 3 + s.phase;
          const dx = Math.cos(a) * r * 1.8;
          const dy = Math.sin(a) * r * 1.8;
          ctx.moveTo(s.x - dx, s.y - dy);
          ctx.lineTo(s.x + dx, s.y + dy);
        }
        ctx.stroke();
      }
    }
    for (let i = floating.length - 1; i >= 0; i--) {
      const f = floating[i];
      f.life += dt;
      if (f.life > 3) { floating.splice(i, 1); continue; }
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += (f.symbol === '🎁' ? 100 : -8) * dt;
      ctx.save();
      ctx.globalAlpha = Math.min(1, 3 - f.life);
      ctx.translate(f.x, f.y);
      ctx.rotate(f.spin * f.life);
      ctx.font = '24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(f.symbol, 0, 0);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    if (!document.hidden) frame = requestAnimationFrame(render);
  }

  function rotateWish() {
    clearTimeout(wishTimer);
    wishTimer = setTimeout(() => {
      if (!document.hidden) {
        $('rotating-wish')?.classList.add('fading');
        fadeTimer = setTimeout(() => {
          wishIndex = (wishIndex + 1) % wishes.length;
          const el = $('rotating-wish');
          if (el) { el.textContent = wishes[wishIndex]; el.classList.remove('fading'); }
        }, 500);
      }
      rotateWish();
    }, 5500);
  }

  function showLetter(step = 0) {
    cardIndex = (cardIndex + step + letters.length) % letters.length;
    if ($('card-message')) $('card-message').textContent = letters[cardIndex];
    if ($('card-count')) $('card-count').textContent = `${cardIndex + 1} / ${letters.length}`;
  }
  // Jingle Bells with short look-ahead scheduling and soft bell overtones.
  const melody = [
    [76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],
    [77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],
    [76,1],[74,1],[74,1],[76,1],[74,2],[79,2],
    [76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],
    [77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],
    [79,1],[79,1],[77,1],[74,1],[72,4],[0,3]
  ];
  let audio, master, audioTimer, musicOn = false, noteIndex = 0, nextNote = 0;

  function scheduleMusic() {
    if (!musicOn || !audio || audio.state !== 'running') return;
    while (nextNote < audio.currentTime + .3) {
      const [note, beats] = melody[noteIndex];
      const duration = beats * .37;
      if (note) {
        for (const [overtone, volume] of [[1, .7], [2, .12]]) {
          const oscillator = audio.createOscillator();
          const gain = audio.createGain();
          oscillator.type = 'sine';
          oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12) * overtone;
          gain.gain.setValueAtTime(0, nextNote);
          gain.gain.linearRampToValueAtTime(volume, nextNote + .012);
          gain.gain.exponentialRampToValueAtTime(.001, nextNote + duration + .3);
          oscillator.connect(gain);
          gain.connect(master);
          oscillator.start(nextNote);
          oscillator.stop(nextNote + duration + .35);
          oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
        }
      }
      nextNote += duration;
      noteIndex = (noteIndex + 1) % melody.length;
    }
  }

  async function toggleMusic() {
    const button = $('music');
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || !button) {
      if (button) { button.disabled = true; button.setAttribute('aria-label', 'Trình duyệt không hỗ trợ âm thanh'); }
      return;
    }
    button.disabled = true;
    try {
      if (!audio) {
        audio = new Audio();
        master = audio.createGain();
        master.gain.value = .12;
        master.connect(audio.destination);
      }
      if (musicOn) {
        musicOn = false;
        clearInterval(audioTimer);
        await audio.suspend();
      } else {
        await audio.resume();
        musicOn = true;
        nextNote = audio.currentTime + .05;
        scheduleMusic();
        audioTimer = setInterval(scheduleMusic, 100);
      }
      button.textContent = musicOn ? '🔊' : '🔇';
      button.setAttribute('aria-pressed', String(musicOn));
      button.setAttribute('aria-label', musicOn ? 'Tắt nhạc' : 'Bật nhạc');
    } catch {
      musicOn = false;
      clearInterval(audioTimer);
      button.textContent = '🔇';
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', 'Thử bật lại nhạc');
    } finally {
      button.disabled = false;
    }
  }

  $('open-gift')?.addEventListener('click', () => {
    if (opened) return;
    opened = true;
    document.body.classList.add('opened');
    if ($('intro')) $('intro').inert = true;
    if ($('main')) $('main').inert = false;
    if ($('music')) $('music').hidden = false;
    $('christmas-title')?.focus({ preventScroll: true });
    toggleMusic();
    resize();
    setTimeout(resize, 1600);
    rotateWish();
  });
  $('music')?.addEventListener('click', toggleMusic);
  $('burst')?.addEventListener('click', burst);
  $('toggle-tree')?.addEventListener('click', () => {
    compact = !compact;
    angle += Math.PI / 2;
    $('toggle-tree')?.setAttribute('aria-pressed', String(compact));
  });
  $('show-card')?.addEventListener('click', () => { showLetter(); $('card')?.showModal(); });
  $('close-card')?.addEventListener('click', () => $('card')?.close());
  $('previous-card')?.addEventListener('click', () => showLetter(-1));
  $('next-card')?.addEventListener('click', () => showLetter(1));
  $('card')?.addEventListener('click', event => {
    if (event.target !== $('card')) return;
    const rect = $('card').getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) $('card').close();
  });

  touch.addEventListener('pointerdown', event => {
    if (!opened || pointer || (event.pointerType === 'mouse' && event.button !== 0)) return;
    pointer = { id: event.pointerId, x: event.clientX, startX: event.clientX, startY: event.clientY, moved: false, held: false };
    touch.setPointerCapture(event.pointerId);
    holdTimer = setTimeout(() => { if (pointer && !pointer.moved) { pointer.held = true; burst(); } }, 450);
  });
  touch.addEventListener('pointermove', event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    if (Math.hypot(event.clientX - pointer.startX, event.clientY - pointer.startY) > 8) {
      pointer.moved = true;
      clearTimeout(holdTimer);
    }
    angle += (event.clientX - pointer.x) * .012;
    pointer.x = event.clientX;
  });
  function endPointer(event) {
    if (!pointer || pointer.id !== event.pointerId) return;
    clearTimeout(holdTimer);
    if (event.type === 'pointerup' && !pointer.moved && !pointer.held) burst();
    pointer = null;
  }
  touch.addEventListener('pointerup', endPointer);
  touch.addEventListener('pointercancel', endPointer);
  touch.addEventListener('lostpointercapture', endPointer);
  addEventListener('resize', resize);
  addEventListener('scroll', () => { area = touch.getBoundingClientRect(); }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
      if (audio && musicOn) audio.suspend().catch(() => {});
    } else {
      last = 0;
      if (!frame) frame = requestAnimationFrame(render);
      if (audio && musicOn) audio.resume().then(() => {
        nextNote = audio.currentTime + .05;
        scheduleMusic();
      }).catch(() => {});
    }
  });
  addEventListener('pagehide', () => {
    clearTimeout(wishTimer);
    clearTimeout(fadeTimer);
    clearTimeout(holdTimer);
    clearInterval(audioTimer);
    cancelAnimationFrame(frame);
    frame = 0;
  });
  addEventListener('pageshow', event => {
    if (!event.persisted) return;
    last = 0;
    if (!frame) frame = requestAnimationFrame(render);
    if (opened) rotateWish();
    if (musicOn) audioTimer = setInterval(scheduleMusic, 100);
  });
  resize();
  frame = requestAnimationFrame(render);
})();




