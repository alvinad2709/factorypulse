import { useEffect, useRef } from 'react';

export default function MystiqueTransition({ active, targetTheme }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Responsive scale size: ~36px on mobile, ~44px on desktop
    const size = width < 640 ? 34 : 44;
    const cols = Math.ceil(width / size) + 1;
    const rows = Math.ceil(height / (size * 0.86)) + 1;
    const isGoingLight = targetTheme === 'light';

    const startTime = performance.now();
    const waveDuration = 420;
    const flipDuration = 340;
    const totalDuration = waveDuration + flipDuration;
    const maxDist = cols + rows;

    let rafId;

    const drawHex = (cx, cy, rx, ry) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const px = cx + rx * Math.cos(angle);
        const py = cy + ry * Math.sin(angle);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    const render = (now) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, width, height);

      for (let r = 0; r < rows; r++) {
        const offsetX = (r % 2) * (size * 0.5);
        const cy = r * size * 0.86;

        for (let c = 0; c < cols; c++) {
          const cx = c * size + offsetX;
          // Diagonal wave from top-right
          const dist = (cols - 1 - c) + r;
          const delay = (dist / maxDist) * waveDuration;
          const localT = (elapsed - delay) / flipDuration;

          if (localT <= 0 || localT >= 1) continue;

          // Smooth bell-curve opacity & cosine 3D flip width
          const alpha = Math.sin(localT * Math.PI) * 0.92;
          const flipCos = Math.abs(Math.cos(localT * Math.PI));
          const rx = (size * 0.56) * Math.max(0.08, flipCos);
          const ry = size * 0.56;

          ctx.save();
          ctx.globalAlpha = alpha;
          drawHex(cx, cy, rx, ry);

          if (isGoingLight) {
            ctx.fillStyle = localT < 0.5 ? '#1e293b' : '#e2e8f0';
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
          } else {
            ctx.fillStyle = localT < 0.5 ? '#e2e8f0' : '#0f172a';
            ctx.strokeStyle = 'rgba(249, 115, 22, 0.55)';
          }
          ctx.fill();
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        }
      }

      if (elapsed < totalDuration) {
        rafId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [active, targetTheme]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[100] pointer-events-none w-full h-full"
    />
  );
}
