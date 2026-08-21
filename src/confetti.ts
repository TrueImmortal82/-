/**
 * Легковесный процедурный генератор конфетти на Canvas.
 * Запускается при покупке мечты и при подведении итогов.
 */

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
}

const CONFETTI_COLORS = [
  "#f59e0b", // gold
  "#38bdf8", // sky blue
  "#4ade80", // green
  "#f472b6", // pink
  "#a78bfa", // purple
  "#fb7185", // rose
  "#fbbf24", // amber
];

export function launchConfetti(durationMs: number = 2500): void {
  if (typeof document === "undefined" || typeof window === "undefined") return;

  const canvas = document.createElement("canvas");
  canvas.id = "confettiCanvas";
  canvas.style.position = "fixed";
  canvas.style.inset = "0";
  canvas.style.width = "100vw";
  canvas.style.height = "100vh";
  canvas.style.pointerEvents = "none";
  canvas.style.zIndex = "9999";
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    return;
  }

  const width = (canvas.width = window.innerWidth);
  const height = (canvas.height = window.innerHeight);

  const particleCount = Math.min(100, Math.floor(width / 12));
  const particles: Particle[] = [];

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: width * 0.5 + (Math.random() - 0.5) * (width * 0.4),
      y: height * 0.3 + (Math.random() - 0.5) * 80,
      vx: (Math.random() - 0.5) * 14,
      vy: -Math.random() * 12 - 4,
      size: Math.random() * 8 + 6,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
      opacity: 1,
    });
  }

  const startTime = Date.now();
  let animId: number;

  function render() {
    const elapsed = Date.now() - startTime;
    if (elapsed > durationMs) {
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      return;
    }

    ctx!.clearRect(0, 0, width, height);

    const progress = elapsed / durationMs;
    const fadeOut = progress > 0.7 ? (1 - progress) / 0.3 : 1;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35; // гравитация
      p.vx *= 0.98; // сопротивление воздуха
      p.rotation += p.rotationSpeed;

      ctx!.save();
      ctx!.translate(p.x, p.y);
      ctx!.rotate((p.rotation * Math.PI) / 180);
      ctx!.fillStyle = p.color;
      ctx!.globalAlpha = Math.max(0, p.opacity * fadeOut);
      ctx!.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx!.restore();
    }

    animId = requestAnimationFrame(render);
  }

  animId = requestAnimationFrame(render);

  // Страховочный таймаут для остановки
  setTimeout(() => {
    cancelAnimationFrame(animId);
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
  }, durationMs + 200);
}
