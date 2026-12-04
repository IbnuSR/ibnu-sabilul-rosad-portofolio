import { useEffect, useRef } from 'react';

interface TechBackgroundProps {
  isDark: boolean;
}

interface StarPoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  tint: 'indigo' | 'sky' | 'teal' | 'neutral';
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  alpha: number;
}

export function TechBackground({ isDark }: TechBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -1000,
    y: -1000,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const starCount = Math.min(72, Math.max(36, Math.floor((width * height) / 22000)));
    const stars: StarPoint[] = Array.from({ length: starCount }, (_, idx) => {
      const tintOrder: StarPoint['tint'][] = ['indigo', 'sky', 'teal', 'neutral', 'neutral'];
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        radius: idx % 7 === 0 ? 2.4 : idx % 3 === 0 ? 1.7 : 1.15,
        baseAlpha: 0.32 + Math.random() * 0.45,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.015 + Math.random() * 0.025,
        tint: tintOrder[idx % tintOrder.length],
      };
    });

    const shootingStars: ShootingStar[] = [];

    const handlePointerMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
    };
    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);

    let animationFrameId = 0;

    const drawCelestialGrid = () => {
      const step = 76;
      ctx.strokeStyle = isDark ? 'rgba(129, 140, 248, 0.035)' : 'rgba(59, 91, 219, 0.035)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= width; x += step) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = 0; y <= height; y += step) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();

      // Subtle observatory concentric orbital arc in upper-right quadrant
      ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.07)' : 'rgba(79, 70, 229, 0.055)';
      ctx.lineWidth = 1;
      const cx = width * 0.85;
      const cy = height * 0.18;
      for (const r of [180, 310, 440]) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Soft calming astronomical nebula glow (left & right corners)
      const primaryNebula = ctx.createRadialGradient(
        width * 0.18,
        height * 0.14,
        10,
        width * 0.18,
        height * 0.14,
        Math.max(width, height) * 0.62
      );
      if (isDark) {
        primaryNebula.addColorStop(0, 'rgba(99, 102, 241, 0.14)');
        primaryNebula.addColorStop(0.42, 'rgba(56, 189, 248, 0.065)');
        primaryNebula.addColorStop(1, 'rgba(6, 9, 19, 0)');
      } else {
        primaryNebula.addColorStop(0, 'rgba(99, 102, 241, 0.08)');
        primaryNebula.addColorStop(0.45, 'rgba(14, 165, 233, 0.045)');
        primaryNebula.addColorStop(1, 'rgba(244, 247, 251, 0)');
      }
      ctx.fillStyle = primaryNebula;
      ctx.fillRect(0, 0, width, height);

      const secondaryAurora = ctx.createRadialGradient(
        width * 0.84,
        height * 0.72,
        10,
        width * 0.84,
        height * 0.72,
        Math.max(width, height) * 0.45
      );
      if (isDark) {
        secondaryAurora.addColorStop(0, 'rgba(45, 212, 191, 0.08)');
        secondaryAurora.addColorStop(1, 'rgba(6, 9, 19, 0)');
      } else {
        secondaryAurora.addColorStop(0, 'rgba(13, 148, 136, 0.055)');
        secondaryAurora.addColorStop(1, 'rgba(244, 247, 251, 0)');
      }
      ctx.fillStyle = secondaryAurora;
      ctx.fillRect(0, 0, width, height);

      drawCelestialGrid();

      // Update stars
      if (!prefersReducedMotion) {
        for (const s of stars) {
          s.x += s.vx;
          s.y += s.vy;
          s.twinklePhase += s.twinkleSpeed;

          if (s.x < 0) s.x = width;
          if (s.x > width) s.x = 0;
          if (s.y < 0) s.y = height;
          if (s.y > height) s.y = 0;

          if (pointerRef.current.active) {
            const dx = pointerRef.current.x - s.x;
            const dy = pointerRef.current.y - s.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 175 && dist > 1) {
              s.x -= (dx / dist) * 0.18;
              s.y -= (dy / dist) * 0.18;
            }
          }
        }
      }

      // Draw soft constellations between nearby bright stars
      const maxLinkDist = 148;
      for (let i = 0; i < stars.length; i++) {
        const a = stars[i];
        if (a.tint === 'neutral') continue;
        for (let j = i + 1; j < stars.length; j++) {
          const b = stars[j];
          if (b.tint === 'neutral') continue;
          const dist = Math.hypot(b.x - a.x, b.y - a.y);
          if (dist < maxLinkDist) {
            const alpha = (1 - dist / maxLinkDist) * (isDark ? 0.2 : 0.14);
            ctx.strokeStyle = isDark
              ? `rgba(129, 140, 248, ${alpha})`
              : `rgba(79, 70, 229, ${alpha})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Cursor constellation tether
      if (pointerRef.current.active) {
        for (const s of stars) {
          const dist = Math.hypot(pointerRef.current.x - s.x, pointerRef.current.y - s.y);
          if (dist < 155) {
            const alpha = (1 - dist / 155) * (isDark ? 0.34 : 0.24);
            ctx.strokeStyle = isDark
              ? `rgba(56, 189, 248, ${alpha})`
              : `rgba(2, 132, 199, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(pointerRef.current.x, pointerRef.current.y);
            ctx.lineTo(s.x, s.y);
            ctx.stroke();
          }
        }
      }

      // Draw stars with smooth twinkle
      for (const s of stars) {
        const twinkle = 0.72 + 0.28 * Math.sin(s.twinklePhase);
        const alpha = s.baseAlpha * twinkle;
        if (s.tint === 'indigo') {
          ctx.fillStyle = isDark
            ? `rgba(165, 180, 252, ${alpha})`
            : `rgba(79, 70, 229, ${alpha * 0.75})`;
        } else if (s.tint === 'sky') {
          ctx.fillStyle = isDark
            ? `rgba(125, 211, 252, ${alpha})`
            : `rgba(2, 132, 199, ${alpha * 0.72})`;
        } else if (s.tint === 'teal') {
          ctx.fillStyle = isDark
            ? `rgba(94, 234, 212, ${alpha})`
            : `rgba(13, 148, 136, ${alpha * 0.7})`;
        } else {
          ctx.fillStyle = isDark
            ? `rgba(226, 232, 240, ${alpha * 0.65})`
            : `rgba(71, 85, 105, ${alpha * 0.4})`;
        }

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Occasional serene shooting star
      if (!prefersReducedMotion && shootingStars.length < 2 && Math.random() < 0.008) {
        shootingStars.push({
          x: Math.random() * width * 0.7,
          y: Math.random() * height * 0.35,
          vx: 5.5 + Math.random() * 2.5,
          vy: 2.2 + Math.random() * 1.4,
          length: 55 + Math.random() * 35,
          alpha: 0.75,
        });
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.alpha -= 0.015;
        if (st.alpha <= 0 || st.x > width + 100 || st.y > height + 100) {
          shootingStars.splice(i, 1);
          continue;
        }
        const grad = ctx.createLinearGradient(
          st.x,
          st.y,
          st.x - st.vx * (st.length / 6),
          st.y - st.vy * (st.length / 6)
        );
        grad.addColorStop(
          0,
          isDark ? `rgba(125, 211, 252, ${st.alpha})` : `rgba(79, 70, 229, ${st.alpha * 0.8})`
        );
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * (st.length / 6), st.y - st.vy * (st.length / 6));
        ctx.stroke();
      }

      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [isDark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-95 transition-opacity duration-500 no-print"
    />
  );
}
