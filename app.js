const WISHES = [
  '🎄 CHÚC MỪNG GIÁNG SINH BÉ YÊU 🎄',
  'Giáng Sinh an lành nhé bé yêu của anh ❤️',
  'Giữa muôn vàn vì sao, anh vẫn chọn em ✨',
  'Mùa đông có lạnh đến đâu, có em bên cạnh là ấm 💕'
];

const CARD_LETTERS = [
  'Giáng Sinh này và thật nhiều mùa Giáng Sinh sau nữa, anh chỉ mong người đi cạnh anh luôn là em. Chúc bé yêu mùa Noel thật vui và ấm áp! ❤️',
  'Giữa muôn vàn vì sao, anh vẫn chọn em. Cảm ơn em vì đã đến và làm mùa đông của anh trở nên dịu dàng hơn rất nhiều. ✨🎄',
  'Chúc bé yêu của anh luôn cười tươi, khỏe mạnh và được yêu thương thật nhiều. Mong hai đứa mình luôn bình yên bên nhau. 💕',
  'Chạm vào màn hình hoặc bấm "Bung Quà & Ảnh" để mở ra những khung hình kỷ niệm của tụi mình nha! 🎁🌟'
];

// Đường dẫn theo tên file thực tế trong assets/; có thể dùng .jpg, .jpeg, .png hoặc .webp.
const PHOTO_ITEMS = [
  { src: 'assets/anh.jpg.jpg', caption: 'Khoảnh khắc bình yên bên nhau mùa Giáng Sinh này ❤️' },
  { src: 'assets/anh2.jpg.jpg', caption: 'Nụ cười của em luôn làm ấm cả mùa đông của anh ✨' },
  { src: 'assets/anh3.jpg.jpg', caption: 'Mỗi bức ảnh đều là một kỷ niệm đáng nhớ của hai đứa 🎄' },
  { src: 'assets/anh4.jpg.jpg', caption: 'Dù đi đâu, anh vẫn luôn muốn nắm tay em đi cùng 💕' },
  { src: 'assets/anh5.jpg.jpg', caption: 'Chúc công chúa của anh mùa Noel thật nhiều niềm vui 🌟' },
  { src: 'assets/anh6.jpg.jpg', caption: 'Món quà Giáng Sinh nhỏ bé nhưng chứa trọn thương yêu 🎁' }
];

class ChristmasMusic {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.timer = null;
    this.step = 0;
    this.notes = [
      [659.25, 0.25], [659.25, 0.25], [659.25, 0.5],
      [659.25, 0.25], [659.25, 0.25], [659.25, 0.5],
      [659.25, 0.25], [783.99, 0.25], [523.25, 0.35], [587.33, 0.15], [659.25, 0.8],
      [698.46, 0.25], [698.46, 0.25], [698.46, 0.35], [698.46, 0.15],
      [698.46, 0.25], [659.25, 0.25], [659.25, 0.25], [659.25, 0.25],
      [659.25, 0.25], [587.33, 0.25], [587.33, 0.25], [659.25, 0.25], [587.33, 0.5], [783.99, 0.5]
    ];
  }

  async start() {
    if (this.isPlaying) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    this.isPlaying = true;
    try {
      if (!this.ctx || this.ctx.state === 'closed') this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') await this.ctx.resume();
      if (!this.isPlaying) return false;
      this.playNext();
      return true;
    } catch (error) {
      this.isPlaying = false;
      clearTimeout(this.timer);
      console.warn('Không thể phát nhạc:', error);
      return false;
    }
  }

  playNext() {
    if (!this.isPlaying) return;
    const [freq, dur] = this.notes[this.step % this.notes.length];
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.07, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.95);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
    this.step++;
    this.timer = setTimeout(() => this.playNext(), dur * 1000 + 40);
  }

  toggle() {
    if (this.isPlaying) {
      this.isPlaying = false;
      clearTimeout(this.timer);
      return false;
    }
    return this.start();
  }
}

function initIntroSnow() {
  const canvas = document.getElementById('intro-snow');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  const flakes = Array.from({ length: 55 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: Math.random() * 2.5 + 1,
    s: Math.random() * 0.8 + 0.3,
    a: Math.random() * 0.5 + 0.25
  }));

  window.addEventListener('resize', () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  function draw() {
    const introScreen = document.getElementById('intro-screen');
    if (!introScreen || introScreen.classList.contains('zoom-out')) return;
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(148, 163, 184, ${f.a})`;
      ctx.fill();
      f.y += f.s;
      f.x += Math.sin(f.y * 0.01) * 0.35;
      if (f.y > h) { f.y = -5; f.x = Math.random() * w; }
    }
    requestAnimationFrame(draw);
  }
  draw();
}

function spawnPopPhotos(openPhotoAt) {
  const layer = document.getElementById('gift-photos-layer');
  if (!layer) return;
  layer.replaceChildren();

  const w = window.innerWidth;
  const h = window.innerHeight;
  const spots = [
    { x: w * 0.18, y: h * 0.26, rot: -10 },
    { x: w * 0.82, y: h * 0.26, rot: 11 },
    { x: w * 0.16, y: h * 0.52, rot: -8 },
    { x: w * 0.84, y: h * 0.52, rot: 9 },
    { x: w * 0.22, y: h * 0.64, rot: -6 },
    { x: w * 0.78, y: h * 0.64, rot: 7 }
  ];

  PHOTO_ITEMS.forEach((item, idx) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'pop-photo-card';
    card.setAttribute('aria-label', `Mở ảnh ${idx + 1}: ${item.caption}`);
    card.style.left = `${w * 0.5}px`;
    card.style.top = `${h * 0.49}px`;

    const img = document.createElement('img');
    img.alt = `Ảnh ${idx + 1}`;
    img.draggable = false;
    img.onerror = () => card.remove();
    img.onload = () => {
      if (!card.isConnected) return;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!card.isConnected) return;
          const target = spots[idx % spots.length];
          card.classList.add('show');
          card.style.left = `${target.x}px`;
          card.style.top = `${target.y}px`;
          card.style.transform = `translate(-50%, -50%) rotate(${target.rot}deg) scale(1)`;
        });
      });
      setTimeout(() => {
        card.classList.add('fade-out');
        setTimeout(() => card.remove(), 700);
      }, 6500);
    };

    card.appendChild(img);
    card.addEventListener('click', (e) => {
      e.stopPropagation();
      openPhotoAt(idx);
    });

    layer.appendChild(card);
    img.src = item.src;
  });
}

function initMainScene(openPhotoAt) {
  const canvas = document.getElementById('tree-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  const ORNAMENT_COLORS = ['#b91c1c', '#e9b949', '#fef3c7', '#dc4655'];
  const PARTICLE_COUNT = width < 600 ? 1600 : 2400;

  let rotationY = 0;
  const autoSpin = 0.003;
  let burstEnergy = 0;

  const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
    const isGarland = i % 6 === 0;
    const isLight = !isGarland && i % 23 === 0;
    const t = isGarland ? i / PARTICLE_COUNT : Math.random();
    const tier = Math.min(5, Math.floor(t * 6));
    const branch = (t * 6) % 1;
    const coneRadius = (0.12 + tier * 0.145) * (0.35 + branch * 0.65);
    const angle = isGarland ? t * Math.PI * 10 : Math.random() * Math.PI * 2;

    return {
      yNorm: t - 0.5,
      angle,
      rNorm: isGarland ? 0.06 + t * 0.94 : coneRadius * (isLight ? 1 : 0.65 + Math.random() * 0.35),
      isLight,
      isGarland,
      size: isGarland ? 1.8 : isLight ? 4 + Math.random() * 2 : 1.4 + Math.random() * 1.6,
      color: isGarland ? '#ffe3a0' : isLight
        ? ORNAMENT_COLORS[i % ORNAMENT_COLORS.length]
        : ['#0b4535', '#126347', '#1b8057', '#399364'][i % 4],
      twinkle: Math.random() * Math.PI * 2,
      bx: (Math.random() - 0.5) * 2,
      by: (Math.random() - 0.5) * 2,
      bz: (Math.random() - 0.5) * 2
    };
  });

  const snowFlakes = Array.from({ length: 85 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 2.6 + 1,
    speedY: Math.random() * 1.1 + 0.35,
    drift: Math.random() * 0.6 - 0.3,
    alpha: Math.random() * 0.55 + 0.25
  }));

  const wishesFloating = [];

  function triggerBurst() {
    burstEnergy = 1;
    const icons = ['🎁', '🎄', '❤️', '🌟', '✨'];
    for (let i = 0; i < 18; i++) {
      wishesFloating.push({
        x: width / 2 + (Math.random() - 0.5) * 130,
        y: height * 0.5 + (Math.random() - 0.5) * 110,
        vx: (Math.random() - 0.5) * 3.4,
        vy: -Math.random() * 2.6 - 1.2,
        icon: icons[Math.floor(Math.random() * icons.length)],
        size: Math.random() * 12 + 16,
        life: 1
      });
    }
    spawnPopPhotos(openPhotoAt);
  }

  function drawStar(cx, cy, spikes, outerR, innerR) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
    const gold = ctx.createLinearGradient(cx - outerR, cy - outerR, cx + outerR, cy + outerR);
    gold.addColorStop(0, '#fff8d6');
    gold.addColorStop(0.5, '#f6cb65');
    gold.addColorStop(1, '#c58b2b');
    ctx.fillStyle = gold;
    ctx.shadowColor = '#f4bf55';
    ctx.shadowBlur = 20;
    ctx.strokeStyle = '#fff0b5';
    ctx.lineWidth = 1;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  let dragging = false;
  let lastX = 0;
  let moved = false;
  let startX = 0;
  let startY = 0;

  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    dragging = true;
    moved = false;
    startX = lastX = e.clientX;
    startY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  window.addEventListener('pointermove', e => {
    if (!dragging || !e.isPrimary) return;
    const dx = e.clientX - lastX;
    if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) moved = true;
    rotationY += dx * 0.012;
    lastX = e.clientX;
  });

  window.addEventListener('pointerup', e => {
    if (!e.isPrimary) return;
    if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) moved = true;
    if (dragging && !moved) triggerBurst();
    dragging = false;
  });

  canvas.addEventListener('pointercancel', () => { dragging = false; });
  canvas.addEventListener('lostpointercapture', () => { dragging = false; });

  function render() {
    ctx.clearRect(0, 0, width, height);

    for (const s of snowFlakes) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(148, 163, 184, ${s.alpha})`;
      ctx.fill();
      s.y += s.speedY;
      s.x += s.drift + Math.sin(s.y * 0.012) * 0.25;
      if (s.y > height) { s.y = -6; s.x = Math.random() * width; }
      if (s.x > width) s.x = 0;
      if (s.x < 0) s.x = width;
    }

    burstEnergy *= 0.92;
    if (!dragging) rotationY += autoSpin;

    const treeHeight = Math.min(height * 0.46, 380);
    const maxRadius = Math.min(width * 0.32, 170);
    const centerX = width / 2;
    const centerY = height * 0.49;
    const fov = 800;
    const baseScale = fov / (fov + 100);
    const treeBottom = centerY + treeHeight * 0.5 * baseScale;

    const halo = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, treeHeight * 0.7);
    halo.addColorStop(0, 'rgba(238, 202, 128, 0.18)');
    halo.addColorStop(1, 'rgba(238, 202, 128, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(centerX - treeHeight, centerY - treeHeight, treeHeight * 2, treeHeight * 2);

    ctx.beginPath();
    ctx.ellipse(centerX, treeBottom + 16, maxRadius * 0.85, 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(29, 68, 48, 0.12)';
    ctx.fill();

    const trunkW = Math.max(14, maxRadius * 0.14);
    const trunkH = treeHeight * 0.1;
    const wood = ctx.createLinearGradient(centerX - trunkW / 2, 0, centerX + trunkW / 2, 0);
    wood.addColorStop(0, '#68402b');
    wood.addColorStop(0.5, '#a47649');
    wood.addColorStop(1, '#593322');
    ctx.fillStyle = wood;
    ctx.fillRect(centerX - trunkW / 2, treeBottom - 8, trunkW, trunkH);

    const projected = [];
    for (const p of particles) {
      const theta = p.angle + rotationY;
      const baseR = p.rNorm * maxRadius;
      const burst = burstEnergy * 120;

      const x3d = Math.cos(theta) * baseR + p.bx * burst;
      const y3d = p.yNorm * treeHeight + p.by * burst;
      const z3d = Math.sin(theta) * baseR + p.bz * burst;

      const scale = fov / (fov + z3d + 100);
      projected.push({
        x: centerX + x3d * scale,
        y: centerY + y3d * scale,
        z: z3d,
        scale,
        p
      });
    }

    projected.sort((a, b) => b.z - a.z);

    for (const item of projected) {
      const { x, y, scale, p } = item;
      p.twinkle += 0.07;
      const radius = Math.max(1.2, p.size * scale);

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.isGarland ? 0.75 + 0.25 * Math.sin(p.twinkle) : 1;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = p.isGarland ? 9 : p.isLight ? 5 : 0;
      ctx.fill();
      ctx.shadowBlur = 0;
      if (p.isLight) {
        ctx.beginPath();
        ctx.arc(x - radius * 0.3, y - radius * 0.35, radius * 0.28, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    drawStar(centerX, centerY - treeHeight * 0.5 * baseScale - 10 - burstEnergy * 20, 5, 19, 8);

    ctx.textAlign = 'center';
    for (let i = wishesFloating.length - 1; i >= 0; i--) {
      const w = wishesFloating[i];
      w.x += w.vx;
      w.y += w.vy;
      w.life -= 0.015;
      if (w.life <= 0) {
        wishesFloating.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = w.life;
      ctx.font = `${Math.round(w.size)}px sans-serif`;
      ctx.fillText(w.icon, w.x, w.y);
    }
    ctx.globalAlpha = 1;

    requestAnimationFrame(render);
  }

  render();
  return { triggerBurst };
}

document.addEventListener('DOMContentLoaded', () => {
  initIntroSnow();

  const music = new ChristmasMusic();
  const introScreen = document.getElementById('intro-screen');
  const mainScene = document.getElementById('main-scene');
  const btnStart = document.getElementById('btn-start');
  const btnMusic = document.getElementById('btn-music');

  // Modal 6 ảnh kỷ niệm
  const photoModal = document.getElementById('photo-modal');
  const modalPhotoImg = document.getElementById('modal-photo-img');
  const modalPhotoCaption = document.getElementById('modal-photo-caption');
  const photoCounter = document.getElementById('photo-counter');
  let photoIdx = 0;

  function renderPhoto() {
    const item = PHOTO_ITEMS[photoIdx];
    modalPhotoImg.hidden = true;
    modalPhotoImg.alt = item.caption;
    modalPhotoImg.onload = () => { modalPhotoImg.hidden = false; };
    modalPhotoImg.onerror = () => { modalPhotoImg.hidden = true; };
    modalPhotoImg.src = item.src;
    modalPhotoCaption.textContent = item.caption;
    photoCounter.textContent = `${photoIdx + 1} / ${PHOTO_ITEMS.length}`;
  }

  function openPhotoAt(idx) {
    photoIdx = ((idx % PHOTO_ITEMS.length) + PHOTO_ITEMS.length) % PHOTO_ITEMS.length;
    renderPhoto();
    photoModal.classList.remove('hidden');
  }

  let sceneController = null;

  btnStart.addEventListener('click', async () => {
    btnStart.disabled = true;
    introScreen.classList.add('zoom-out');
    mainScene.classList.remove('hidden');
    if (!sceneController) sceneController = initMainScene(openPhotoAt);
    setTimeout(() => sceneController?.triggerBurst(), 350);
    btnMusic.disabled = true;
    const playing = await music.start();
    btnMusic.textContent = playing ? '🔊 Nhạc: Bật' : '🔇 Nhạc: Tắt';
    btnMusic.disabled = false;
  });

  btnMusic.addEventListener('click', async () => {
    btnMusic.disabled = true;
    const playing = await music.toggle();
    btnMusic.textContent = playing ? '🔊 Nhạc: Bật' : '🔇 Nhạc: Tắt';
    btnMusic.disabled = false;
  });

  document.getElementById('btn-burst').addEventListener('click', () => {
    sceneController?.triggerBurst();
  });

  document.getElementById('btn-close-photo').addEventListener('click', () => {
    photoModal.classList.add('hidden');
  });

  photoModal.addEventListener('click', e => {
    if (e.target === photoModal) photoModal.classList.add('hidden');
  });

  document.getElementById('btn-prev-photo').addEventListener('click', () => {
    openPhotoAt(photoIdx - 1);
  });

  document.getElementById('btn-next-photo').addEventListener('click', () => {
    openPhotoAt(photoIdx + 1);
  });

  const photoFrame = photoModal.querySelector('.photo-frame-wrap');
  let swipeStart = null;
  photoFrame.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    swipeStart = { x: e.clientX, y: e.clientY };
    photoFrame.setPointerCapture(e.pointerId);
  });
  photoFrame.addEventListener('pointerup', e => {
    if (!swipeStart) return;
    const dx = e.clientX - swipeStart.x;
    const dy = e.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      openPhotoAt(photoIdx + (dx < 0 ? 1 : -1));
    }
  });
  photoFrame.addEventListener('pointercancel', () => { swipeStart = null; });
  photoFrame.addEventListener('dragstart', e => e.preventDefault());
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      photoModal.classList.add('hidden');
      cardModal.classList.add('hidden');
    } else if (!photoModal.classList.contains('hidden')) {
      if (e.key === 'ArrowLeft') openPhotoAt(photoIdx - 1);
      if (e.key === 'ArrowRight') openPhotoAt(photoIdx + 1);
    }
  });

  let wishIdx = 0;
  const wishEl = document.getElementById('rotating-wish');
  setInterval(() => {
    wishIdx = (wishIdx + 1) % WISHES.length;
    wishEl.style.opacity = '0';
    setTimeout(() => {
      wishEl.textContent = WISHES[wishIdx];
      wishEl.style.opacity = '1';
    }, 350);
  }, 4000);

  const cardModal = document.getElementById('card-modal');
  const cardBody = document.getElementById('card-body');
  const cardCounter = document.getElementById('card-counter');
  let letterIdx = 0;

  function renderLetter() {
    cardBody.textContent = CARD_LETTERS[letterIdx];
    cardCounter.textContent = `${letterIdx + 1} / ${CARD_LETTERS.length}`;
  }

  document.getElementById('btn-card').addEventListener('click', () => {
    renderLetter();
    cardModal.classList.remove('hidden');
  });

  document.getElementById('btn-close-card').addEventListener('click', () => {
    cardModal.classList.add('hidden');
  });

  cardModal.addEventListener('click', e => {
    if (e.target === cardModal) cardModal.classList.add('hidden');
  });

  document.getElementById('btn-prev-wish').addEventListener('click', () => {
    letterIdx = (letterIdx - 1 + CARD_LETTERS.length) % CARD_LETTERS.length;
    renderLetter();
  });

  document.getElementById('btn-next-wish').addEventListener('click', () => {
    letterIdx = (letterIdx + 1) % CARD_LETTERS.length;
    renderLetter();
  });
});