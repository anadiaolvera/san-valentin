const playArea = document.getElementById("playArea");
const yesBtn = document.getElementById("yesBtn");
const noBtn  = document.getElementById("noBtn");

const overlay = document.getElementById("overlay");
const closeBtn = document.getElementById("closeBtn");
const replayBtn = document.getElementById("replayBtn");

const noCountEl = document.getElementById("noCount");
const yesSizeEl = document.getElementById("yesSize");
const teaseText = document.getElementById("teaseText");

const musicToggle = document.getElementById("musicToggle");
const musicState = document.getElementById("musicState");
const bgMusic = document.getElementById("bgMusic");

const confettiCanvas = document.getElementById("confettiCanvas");
const ctx = confettiCanvas.getContext("2d");

let noCount = 0;
let yesScale = 1;

// Frases que cambian cuando intenta "No"
const teasePhrases = [
  "¿Seguro? 🥺",
  "No me rompas el corazón 😭",
  "Piénsalo otra vez… 💭",
  "Esa opción está en mantenimiento 😅",
  "El ‘No’ se puso nervioso 🙈",
  "Ok… pero yo insisto 😌💖",
  "Te lo cambio por un chocolatito 🍫",
  "Última oportunidad… (mentira) 😄",
  "Ay no, mejor aplasta ‘Sí’ 💘"
];

// Utilidad
function clamp(v, min, max){ return Math.max(min, Math.min(max, v)); }

function setCanvasSize(){
  confettiCanvas.width = Math.floor(window.innerWidth * devicePixelRatio);
  confettiCanvas.height = Math.floor(window.innerHeight * devicePixelRatio);
  confettiCanvas.style.width = "100vw";
  confettiCanvas.style.height = "100vh";
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
}
window.addEventListener("resize", setCanvasSize);
setCanvasSize();

function moveNoButtonRandomly() {
  const areaRect = playArea.getBoundingClientRect();
  const btnRect  = noBtn.getBoundingClientRect();

  const padding = 16;
  const topSafe = 90; // para no tapar el texto/contadores
  const maxX = areaRect.width  - btnRect.width  - padding;
  const maxY = areaRect.height - btnRect.height - padding;

  const x = Math.random() * maxX;
  const y = topSafe + Math.random() * (maxY - topSafe);

  noBtn.style.left = clamp(x, padding, maxX) + "px";
  noBtn.style.top  = clamp(y, topSafe, maxY) + "px";
  noBtn.style.right = "auto";
  noBtn.style.bottom = "auto";
}

function growYesButton() {
  yesScale = Math.min(yesScale + 0.18, 3.4);
  yesBtn.style.transform = `scale(${yesScale})`;
  yesSizeEl.textContent = `${yesScale.toFixed(2)}x`;
}

function updateTeaseText(){
  const phrase = teasePhrases[Math.min(noCount, teasePhrases.length - 1)];
  teaseText.textContent = phrase;
}

function onNoAttempt(){
  noCount++;
  noCountEl.textContent = noCount;

  moveNoButtonRandomly();
  growYesButton();
  updateTeaseText();

  if (navigator.vibrate) navigator.vibrate(40);
}

// Hacer que el NO se escape
noBtn.addEventListener("mouseenter", () => {
  moveNoButtonRandomly();
});

// En móvil, si intentan tocar, se escapa
noBtn.addEventListener("touchstart", (e) => {
  e.preventDefault();
  onNoAttempt();
}, { passive: false });

// Si lo llegan a clicar en desktop
noBtn.addEventListener("click", (e) => {
  e.preventDefault();
  onNoAttempt();
});

// Click en SÍ
yesBtn.addEventListener("click", () => {
  overlay.classList.add("show");
  startHeartsConfetti(220); // corazoncitos al final
  if (navigator.vibrate) navigator.vibrate([40, 30, 40]);
});

// Cerrar modal
closeBtn.addEventListener("click", () => overlay.classList.remove("show"));
overlay.addEventListener("click", (e) => {
  if (e.target === overlay) overlay.classList.remove("show");
});

// Repetir corazoncitos
replayBtn.addEventListener("click", () => startHeartsConfetti(220));

// Música (importante: en iPhone solo suena tras interacción)
let musicOn = false;

musicToggle.addEventListener("click", async () => {
  try{
    if (!musicOn){
      await bgMusic.play();
      musicOn = true;
      musicState.textContent = "ON";
    } else {
      bgMusic.pause();
      musicOn = false;
      musicState.textContent = "OFF";
    }
  }catch(err){
    // Si el navegador bloquea, igual dejamos el toggle en OFF
    musicOn = false;
    musicState.textContent = "OFF";
    alert("Tu navegador bloqueó la música. Toca otra vez el botón 🎵 para intentarlo.");
  }
});

// Intento amable: si presiona cualquier botón y la música está OFF, sugerir prenderla
function nudgeMusic(){
  if (!musicOn) {
    // no forzamos autoplay, solo sugerimos con un cambio de texto
    musicToggle.classList.add("pulse");
    setTimeout(()=>musicToggle.classList.remove("pulse"), 800);
  }
}
yesBtn.addEventListener("pointerdown", nudgeMusic);
noBtn.addEventListener("pointerdown", nudgeMusic);

// Posición inicial del NO
window.addEventListener("load", () => {
  noBtn.style.position = "absolute";
  yesBtn.style.position = "absolute";
  moveNoButtonRandomly();
  updateTeaseText();
});

/* -----------------------
   CORAZONCITOS (Canvas)
------------------------ */
let particles = [];
let animId = null;

function random(min, max){ return min + Math.random() * (max - min); }

function makeHeartParticle(){
  return {
    x: random(0, window.innerWidth),
    y: random(-40, -10),
    vx: random(-0.6, 0.6),
    vy: random(1.4, 3.2),
    rot: random(0, Math.PI * 2),
    vr: random(-0.05, 0.05),
    size: random(10, 22),
    life: random(120, 220),
    alpha: 1
  };
}

function drawHeart(x, y, size, rotation, alpha){
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;

  // corazón simple con bezier
  const s = size;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.3);
  ctx.bezierCurveTo(0, -s * 0.2, -s * 0.8, -s * 0.15, -s * 0.6, s * 0.35);
  ctx.bezierCurveTo(-s * 0.4, s * 0.8, 0, s, 0, s * 1.2);
  ctx.bezierCurveTo(0, s, s * 0.4, s * 0.8, s * 0.6, s * 0.35);
  ctx.bezierCurveTo(s * 0.8, -s * 0.15, 0, -s * 0.2, 0, s * 0.3);
  ctx.closePath();

  // degradado suave (sin fijar colores raros, solo rosa/rojo)
  const grad = ctx.createLinearGradient(-s, -s, s, s);
  grad.addColorStop(0, "rgba(255,59,122,0.95)");
  grad.addColorStop(1, "rgba(255,119,166,0.95)");
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.restore();
}

function startHeartsConfetti(amount = 160){
  // Mostrar canvas
  confettiCanvas.classList.add("show");
  setCanvasSize();

  particles = [];
  for (let i = 0; i < amount; i++){
    particles.push(makeHeartParticle());
  }

  if (animId) cancelAnimationFrame(animId);
  animate();
}

function animate(){
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  for (const p of particles){
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    p.life -= 1;

    // desvanecer al final
    if (p.life < 40) p.alpha = Math.max(0, p.life / 40);

    drawHeart(p.x, p.y, p.size, p.rot, p.alpha);
  }

  // reciclar
  particles = particles.filter(p => p.life > 0 && p.y < window.innerHeight + 60);

  if (particles.length > 0){
    animId = requestAnimationFrame(animate);
  } else {
    confettiCanvas.classList.remove("show");
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}
