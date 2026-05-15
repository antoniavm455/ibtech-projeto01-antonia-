/* ============================================================
   script.js — Antonia · IbTech 2026.1
   Interações:
   1. Toggle tema claro/escuro (localStorage + prefers-color-scheme)
   2. Copiar e-mail (Clipboard API + feedback visual)
   3. Animação de entrada por seção (IntersectionObserver)
   4. Efeito typewriter na frase hero
   + Menu mobile (hambúrguer) — abre/fecha com Esc e clique fora
   + Elemento criativo: rastro de pétalas no cursor (canvas)
============================================================ */


/* ===== 1. Toggle de Tema ===== */
const themeToggle = document.getElementById('theme-toggle');
const themeIcon   = themeToggle.querySelector('.btn-theme__icon');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  themeIcon.textContent = theme === 'dark' ? '☀' : '☽';
  localStorage.setItem('theme', theme);
}

// Primeira visita: detecta preferência do sistema
const savedTheme  = localStorage.getItem('theme');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
applyTheme(savedTheme ?? (prefersDark ? 'dark' : 'light'));

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});


/* ===== 2. Copiar E-mail ===== */
const copyBtn  = document.getElementById('copy-email');
const copyText = copyBtn.querySelector('.btn-copy__text');

copyBtn.addEventListener('click', async () => {
  const email = copyBtn.dataset.email;

  try {
    await navigator.clipboard.writeText(email);
    copyBtn.classList.add('is-copied');
    copyText.textContent = 'copiado!';
  } catch {
    copyText.textContent = 'erro :(';
  }

  setTimeout(() => {
    copyBtn.classList.remove('is-copied');
    copyText.textContent = 'copiar';
  }, 2000);
});


/* ===== 3. Animação de Entrada (IntersectionObserver) ===== */
const animatedEls = document.querySelectorAll('.animate-on-scroll');

const scrollObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      scrollObserver.unobserve(entry.target); // dispara uma vez só
    });
  },
  { threshold: 0.12 }
);

animatedEls.forEach((el) => scrollObserver.observe(el));


/* ===== 4. Efeito Typewriter ===== */
const typewriterEl = document.getElementById('typewriter');

const phrases = [
  'cientista de dados + frontend.',
  'criando interfaces com alma.',
  'dados, ia e design.',
  'capixaba em belo horizonte.',
  'intensa. sem limites.',
];

let phraseIndex = 0;
let charIndex   = 0;
let isDeleting  = false;

function typeWriter() {
  const current = phrases[phraseIndex];

  if (isDeleting) {
    charIndex--;
  } else {
    charIndex++;
  }

  typewriterEl.textContent = current.slice(0, charIndex);

  let delay = isDeleting ? 45 : 90;

  if (!isDeleting && charIndex === current.length) {
    delay = 2200;           // pausa no fim da frase
    isDeleting = true;
  } else if (isDeleting && charIndex === 0) {
    isDeleting  = false;
    phraseIndex = (phraseIndex + 1) % phrases.length;
    delay = 400;            // pausa antes da próxima
  }

  setTimeout(typeWriter, delay);
}

typeWriter();


/* ===== Menu Mobile (Hambúrguer) ===== */
const menuToggle = document.getElementById('menu-toggle');
const navMobile  = document.getElementById('nav-mobile');

function openMenu() {
  navMobile.classList.add('is-open');
  navMobile.setAttribute('aria-hidden', 'false');
  menuToggle.setAttribute('aria-expanded', 'true');
  menuToggle.classList.add('is-open');
  document.body.style.overflow = 'hidden';
}

function closeMenu() {
  navMobile.classList.remove('is-open');
  navMobile.setAttribute('aria-hidden', 'true');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.classList.remove('is-open');
  document.body.style.overflow = '';
}

menuToggle.addEventListener('click', () => {
  navMobile.classList.contains('is-open') ? closeMenu() : openMenu();
});

// Fechar com Esc
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && navMobile.classList.contains('is-open')) {
    closeMenu();
    menuToggle.focus();
  }
});

// Fechar ao clicar fora do menu
document.addEventListener('click', (e) => {
  if (
    navMobile.classList.contains('is-open') &&
    !navMobile.contains(e.target) &&
    !menuToggle.contains(e.target)
  ) {
    closeMenu();
  }
});

// Fechar ao clicar em um link interno
navMobile.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', closeMenu);
});


/* ===== Elemento Criativo: Faíscas Vermelhas no Cursor ===== */
/*
  Quando o mouse se move, faíscas em vermelho/laranja/branco surgem,
  disparam em arco com gravidade e desvanecem — estética Skol Beats.
*/
const canvas = document.getElementById('petal-canvas');
const ctx    = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Paleta de faíscas: vermelho elétrico, laranja, branco quente
const SPARK_COLORS = ['#FF0A14', '#FF4422', '#FF8800', '#FFCC00', '#FFFFFF'];

class Spark {
  constructor(x, y) {
    const angle   = Math.random() * Math.PI * 2;
    const speed   = Math.random() * 3.5 + 1;
    this.x        = x;
    this.y        = y;
    this.size     = Math.random() * 2.5 + 1;
    this.vx       = Math.cos(angle) * speed;
    this.vy       = Math.sin(angle) * speed - 1.5;
    this.gravity  = 0.12;
    this.alpha    = 1;
    this.fade     = 0.028 + Math.random() * 0.02;
    this.color    = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];
    // rastro — posição anterior
    this.px = x;
    this.py = y;
  }

  update() {
    this.px    = this.x;
    this.py    = this.y;
    this.vy   += this.gravity;
    this.x    += this.vx;
    this.y    += this.vy;
    this.vx   *= 0.97;
    this.alpha -= this.fade;
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.alpha);
    ctx.strokeStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur  = 8;
    ctx.lineWidth   = this.size;
    ctx.lineCap     = 'round';
    ctx.beginPath();
    ctx.moveTo(this.px, this.py);
    ctx.lineTo(this.x, this.y);
    ctx.stroke();
    ctx.restore();
  }

  isDead() { return this.alpha <= 0; }
}

const sparks = [];
let   mouseX = -999;
let   mouseY = -999;
let   lastX  = -999;
let   lastY  = -999;
let   frame  = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  frame++;

  const moved = Math.abs(mouseX - lastX) + Math.abs(mouseY - lastY) > 4;
  if (frame % 2 === 0 && moved) {
    // Gera 2-3 faíscas por evento
    const count = Math.floor(Math.random() * 2) + 2;
    for (let i = 0; i < count; i++) {
      sparks.push(new Spark(mouseX, mouseY));
    }
    lastX = mouseX;
    lastY = mouseY;
  }

  for (let i = sparks.length - 1; i >= 0; i--) {
    sparks[i].update();
    sparks[i].draw();
    if (sparks[i].isDead()) sparks.splice(i, 1);
  }

  requestAnimationFrame(loop);
}

loop();


/* ===== Can Showcase — scroll-driven 3D rotation ===== */
(function initSphere() {
  const showcase = document.querySelector('.can-showcase');
  if (!showcase) return;

  const wrapper = document.getElementById('can-wrapper');
  const phaseEl = document.getElementById('showcase-phase');
  const fillEl  = document.getElementById('showcase-fill');

  const R = 120; // raio da esfera em px

  /* --- Anéis de latitude (rodam em torno do eixo X) --- */
  const latAngles = [0, 30, 60, 90, 120, 150];
  latAngles.forEach((angle) => {
    const ring = document.createElement('div');
    ring.className = 'sphere-ring' + (angle === 0 ? ' sphere-ring--equator' : '');
    ring.style.cssText = [
      `width:${R * 2}px`,
      `height:${R * 2}px`,
      `margin-left:${-R}px`,
      `margin-top:${-R}px`,
      `transform:rotateX(${angle}deg)`,
    ].join(';');
    wrapper.appendChild(ring);
  });

  /* --- Anéis de meridiano (rodam em torno do eixo Y) --- */
  [0, 60, 120].forEach((angle) => {
    const ring = document.createElement('div');
    ring.className = 'sphere-ring';
    ring.style.cssText = [
      `width:${R * 2}px`,
      `height:${R * 2}px`,
      `margin-left:${-R}px`,
      `margin-top:${-R}px`,
      `transform:rotateY(${angle}deg)`,
      `border-color:rgba(232,0,10,0.35)`,
    ].join(';');
    wrapper.appendChild(ring);
  });

  /* --- Ponto central brilhante --- */
  const core = document.createElement('div');
  core.className = 'sphere-core';
  wrapper.appendChild(core);

  /* --- Partículas em órbita (3 pontos em planos diferentes) --- */
  const orbits = [
    { rx: 0,  ry: 0,   dur: 3.2 },
    { rx: 60, ry: 0,   dur: 4.5 },
    { rx: 0,  ry: 90,  dur: 5.8 },
  ];

  orbits.forEach(({ rx, ry, dur }) => {
    const orbit = document.createElement('div');
    orbit.style.cssText = [
      'position:absolute',
      'top:50%',
      'left:50%',
      'width:0',
      'height:0',
      'transform-style:preserve-3d',
      `transform:rotateX(${rx}deg) rotateY(${ry}deg)`,
    ].join(';');

    const dot = document.createElement('div');
    dot.className = 'sphere-dot';
    dot.style.cssText = [
      `animation:orbitDot ${dur}s linear infinite`,
      `transform:translateZ(${R}px)`,
    ].join(';');

    orbit.appendChild(dot);
    wrapper.appendChild(orbit);
  });

  /* --- Keyframe para os pontos em órbita (injetado uma vez) --- */
  if (!document.getElementById('orbit-style')) {
    const style = document.createElement('style');
    style.id = 'orbit-style';
    style.textContent = `
      @keyframes orbitDot {
        from { transform: rotateY(0deg)   translateZ(${R}px); }
        to   { transform: rotateY(360deg) translateZ(${R}px); }
      }
    `;
    document.head.appendChild(style);
  }

  /* --- Fases do texto conforme o scroll --- */
  const phases = [
    { at: 0,    text: 'role para girar' },
    { at: 0.33, text: 'antonia.' },
    { at: 0.60, text: 'dados.' },
    { at: 0.85, text: 'ia.' },
  ];

  let lastText = '';

  function onScroll() {
    const rect     = showcase.getBoundingClientRect();
    const scrolled = -rect.top;
    const total    = showcase.offsetHeight - window.innerHeight;
    const progress = Math.max(0, Math.min(1, scrolled / total));

    wrapper.style.transform = `rotateY(${progress * 360}deg) rotateX(20deg)`;
    fillEl.style.width = `${progress * 100}%`;

    let text = phases[0].text;
    for (const p of phases) {
      if (progress >= p.at) text = p.text;
    }
    if (text !== lastText) phaseEl.textContent = lastText = text;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
