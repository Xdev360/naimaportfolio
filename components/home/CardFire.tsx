"use client";

import { useEffect, useRef } from "react";
import { flareFire, holdFire, playSfx } from "@/lib/sfx";

/** The vivre card's burnt bottom edge, in card pixels (410 × 337). Flames lick along it. */
const EDGE: [number, number][] = [
  [5, 213], [31, 220], [67, 213], [102, 231], [123, 256], [144, 279], [164, 302], [184, 328], [202, 333], [195, 302], [200, 284], [220, 277], [241, 287], [256, 308], [261, 331], [272, 308], [279, 287], [279, 261], [297, 251], [308, 266], [323, 246], [338, 236], [359, 215], [377, 211],
];
const CARD_W = 410;
const CARD_H = 337;
const PAD = 70;

type Flame = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; smoke: boolean };
type Scorch = { x: number; y: number; r: number; life: number; max: number };

function edgePoint(): [number, number] {
  const i = Math.floor(Math.random() * (EDGE.length - 1));
  const t = Math.random();
  const [x1, y1] = EDGE[i];
  const [x2, y2] = EDGE[i + 1];
  return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
}

/**
 * Fire for a vivre card: small flames always burn along the charred edge, and moving the
 * pointer over the card sets it alight where it passes (flames, embers, smoke and scorch
 * marks that fade so the words stay readable).
 */
export default function CardFire({ rotate }: { rotate: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const card = canvas?.parentElement;
    if (!canvas || !card) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const g = canvas.getContext("2d");
    if (!g) return;

    const W = CARD_W + PAD * 2;
    const H = CARD_H + PAD * 2;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    g.scale(dpr, dpr);

    const flames: Flame[] = [];
    const scorches: Scorch[] = [];
    let raf = 0;
    let visible = false;
    let lastScorch = 0;

    const spawn = (x: number, y: number, n: number, spread: number, power: number) => {
      for (let i = 0; i < n; i++) {
        const smoke = Math.random() < 0.12;
        const max = (smoke ? 50 : 16) + Math.random() * 16;
        flames.push({
          x: x + (Math.random() - 0.5) * spread,
          y: y + (Math.random() - 0.5) * spread * 0.5,
          vx: (Math.random() - 0.5) * 0.6,
          vy: -(0.6 + Math.random() * 1.2) * power,
          life: 0,
          max,
          size: (smoke ? 9 : 6) + Math.random() * 7 * power,
          smoke,
        });
      }
    };

    const draw = () => {
      g.clearRect(0, 0, W, H);

      // Scorch marks: dark char with a glowing rim, fading out.
      for (let i = scorches.length - 1; i >= 0; i--) {
        const s = scorches[i];
        s.life++;
        const a = 1 - s.life / s.max;
        if (a <= 0) {
          scorches.splice(i, 1);
          continue;
        }
        const grad = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
        grad.addColorStop(0, `rgba(43, 18, 4, ${0.55 * a})`);
        grad.addColorStop(0.55, `rgba(92, 40, 10, ${0.35 * a})`);
        grad.addColorStop(0.78, `rgba(255, 120, 20, ${0.45 * a})`);
        grad.addColorStop(1, "rgba(255, 120, 20, 0)");
        g.fillStyle = grad;
        g.beginPath();
        g.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        g.fill();
      }

      // Glowing ember line along the charred edge
      const flicker = 0.55 + Math.random() * 0.35;
      g.save();
      g.lineJoin = "round";
      g.lineCap = "round";
      g.shadowColor = "rgba(255, 110, 10, 0.95)";
      g.shadowBlur = 14;
      g.strokeStyle = `rgba(255, ${Math.round(120 + Math.random() * 60)}, 30, ${flicker})`;
      g.lineWidth = 2.5;
      g.beginPath();
      EDGE.forEach(([x, y], i) => (i ? g.lineTo(x + PAD, y + PAD - 1) : g.moveTo(x + PAD, y + PAD - 1)));
      g.stroke();
      g.restore();

      // Flames + smoke
      g.globalCompositeOperation = "lighter";
      for (let i = flames.length - 1; i >= 0; i--) {
        const f = flames[i];
        f.life++;
        const t = f.life / f.max;
        if (t >= 1) {
          flames.splice(i, 1);
          continue;
        }
        f.x += f.vx + Math.sin((f.life + i) * 0.35) * 0.35;
        f.y += f.vy;
        f.vy *= 0.985;
        const r = f.size * (f.smoke ? 0.6 + t : 1 - t * 0.7);
        const grad = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
        if (f.smoke) {
          const a = 0.22 * (1 - t);
          grad.addColorStop(0, `rgba(70, 52, 40, ${a})`);
          grad.addColorStop(1, "rgba(70, 52, 40, 0)");
        } else {
          const a = 1 - t;
          grad.addColorStop(0, `rgba(255, 236, 150, ${0.95 * a})`);
          grad.addColorStop(0.4, `rgba(255, ${Math.round(150 - t * 80)}, 20, ${0.75 * a})`);
          grad.addColorStop(0.8, `rgba(200, 40, 0, ${0.35 * a})`);
          grad.addColorStop(1, "rgba(160, 20, 0, 0)");
        }
        g.fillStyle = grad;
        g.beginPath();
        if (f.smoke) g.arc(f.x, f.y, r, 0, Math.PI * 2);
        else g.ellipse(f.x, f.y - r * 0.5, r * 0.75, r * 1.6, f.vx * 0.4, 0, Math.PI * 2);
        g.fill();
      }
      g.globalCompositeOperation = "source-over";
    };

    const tick = () => {
      // Edge flames, always burning while the card is on screen.
      for (let i = 0; i < 3; i++) {
        const [x, y] = edgePoint();
        spawn(x + PAD, y + PAD + 3, 1, 3, 0.7);
      }
      if (Math.random() < 0.05) {
        const [x, y] = edgePoint();
        scorches.push({ x: x + PAD, y: y + PAD - 2, r: 8 + Math.random() * 8, life: 0, max: 70 });
      }
      draw();
      raf = visible || flames.length || scorches.length ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    // Pointer → card coordinates (undo the card's small rotation).
    const toLocal = (e: PointerEvent): [number, number] => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const a = (-rotate * Math.PI) / 180;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      return [dx * Math.cos(a) - dy * Math.sin(a) + CARD_W / 2, dx * Math.sin(a) + dy * Math.cos(a) + CARD_H / 2];
    };

    const onMove = (e: PointerEvent) => {
      const [x, y] = toLocal(e);
      spawn(x + PAD, y + PAD, 5, 10, 1);
      const now = performance.now();
      if (now - lastScorch > 35) {
        lastScorch = now;
        scorches.push({ x: x + PAD, y: y + PAD, r: 14 + Math.random() * 10, life: 0, max: 95 });
      }
      playSfx("crackle", { minGapMs: 140, volume: 0.8 });
      flareFire();
      start();
    };

    // The card crackles like a campfire while it is on screen.
    let releaseFire: (() => void) | null = null;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        start();
        releaseFire ??= holdFire();
      } else {
        releaseFire?.();
        releaseFire = null;
      }
    });
    io.observe(card);
    card.addEventListener("pointermove", onMove);

    return () => {
      io.disconnect();
      releaseFire?.();
      card.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [rotate]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute z-10"
      style={{ left: -PAD, top: -PAD, width: CARD_W + PAD * 2, height: CARD_H + PAD * 2 }}
    />
  );
}
