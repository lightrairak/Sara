interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  shape: 'rect' | 'circle';
}

const PASTEL_COLORS = [
  '#7ec8e3',
  '#4a90e2',
  '#ffb7d5',
  '#ec649f',
  '#ffe184',
  '#c8f0e4',
];

/**
 * Lightweight zero-dependency pastel confetti burst rendered onto a transient
 * fixed canvas overlay. Respects prefers-reduced-motion.
 */
export function launchConfettiBurst(originYRatio = 0.55): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    return;
  }

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '60';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return;
  }

  const dpr = 1;
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);

  const count = 56;
  const pieces: ConfettiPiece[] = [];
  const centerX = width / 2;
  const centerY = height * originYRatio;

  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.65;
    const speed = 5 + Math.random() * 9.5;
    pieces.push({
      x: centerX + (Math.random() - 0.5) * 80,
      y: centerY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5,
      size: 6 + Math.random() * 6,
      color: PASTEL_COLORS[i % PASTEL_COLORS.length],
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.24,
      opacity: 1,
      shape: i % 3 === 0 ? 'circle' : 'rect',
    });
  }

  let frameId = 0;
  let elapsed = 0;
  const maxFrames = 145;

  const draw = () => {
    elapsed += 1;
    ctx.clearRect(0, 0, width, height);

    let alive = 0;
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.vx *= 0.99;
      p.rotation += p.rotationSpeed;
      if (elapsed > maxFrames * 0.65) {
        p.opacity = Math.max(0, p.opacity - 0.032);
      }

      if (p.opacity <= 0.01 || p.y > height + 40) {
        continue;
      }
      alive += 1;

      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
      }
      ctx.restore();
    }

    if (alive > 0 && elapsed < maxFrames) {
      frameId = window.requestAnimationFrame(draw);
    } else {
      window.cancelAnimationFrame(frameId);
      canvas.remove();
    }
  };

  frameId = window.requestAnimationFrame(draw);
}

/** Play a soft music-box sparkle chime using Web Audio API. */
export function playSparkleChime(variant: 'blow' | 'unlock'): void {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const notes =
      variant === 'blow'
        ? [523.25, 659.25, 783.99, 1046.5]
        : [587.33, 739.99, 880.0, 1174.66];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.085;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.09, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.48);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.52);
    });

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1100);
  } catch {
    // Audio playback may be blocked until user interaction; ignore silently.
  }
}
