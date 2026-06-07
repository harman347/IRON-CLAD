"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";

import { clamp, lerp } from "@/lib/utils";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { isLitePerf } from "@/lib/perf";

/** Mutable weather state the engine reads every frame. 0..1 unless noted. */
export interface WeatherState {
  rain: number;
  hail: number;
  roof: number;
  sun: number;
  darkness: number;
  wind: number;
}

export interface WeatherCanvasHandle {
  set: (partial: Partial<WeatherState>) => void;
  get: () => WeatherState;
  /** Trigger a lightning bolt + screen flash. */
  flash: (intensity?: number) => void;
}

interface WeatherCanvasProps {
  className?: string;
  auto?: boolean;
  skyline?: boolean;
  initial?: Partial<WeatherState>;
  /** Pointer-reactive clouds/rain/hail (hero). */
  interactive?: boolean;
}

interface Drop {
  x: number;
  y: number;
  len: number;
  vy: number;
  vx: number;
}
interface Hail {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  bounced: number;
  life: number;
}
interface Cloud {
  x: number;
  y: number;
  scale: number;
  speed: number;
  alpha: number;
}
interface Bolt {
  points: Array<{ x: number; y: number }>;
  life: number;
  max: number;
}

const MAX_DPR = 1.5;

const DEFAULT_STATE: WeatherState = {
  rain: 0,
  hail: 0,
  roof: 0,
  sun: 0,
  darkness: 1,
  wind: 0.25,
};

export const WeatherCanvas = forwardRef<WeatherCanvasHandle, WeatherCanvasProps>(
  function WeatherCanvas(
    { className, auto = false, skyline = true, initial, interactive = false },
    ref
  ) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const stateRef = useRef<WeatherState>({ ...DEFAULT_STATE, ...initial });
    const flashReq = useRef<number>(0);

    useImperativeHandle(ref, () => ({
      set: (partial) => {
        stateRef.current = { ...stateRef.current, ...partial };
      },
      get: () => ({ ...stateRef.current }),
      flash: (intensity = 1) => {
        flashReq.current = intensity;
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      let width = 0;
      let height = 0;
      let dpr = 1;
      let drops: Drop[] = [];
      let hails: Hail[] = [];
      let clouds: Cloud[] = [];
      let bolts: Bolt[] = [];
      let flashAlpha = 0;
      let raf = 0;
      let running = false;
      let startTime = 0;
      let autoStart = 0;
      let hailAccumulator = 0;
      const reduced = prefersReducedMotion();
      const lite = isLitePerf();
      const q = lite ? 0.45 : 0.7; // particle quality scale (lighter overall)
      const frameMin = lite ? 1 / 32 : 0; // fps cap on low-power devices
      let lastFrame = 0;
      const pointer = { x: 0.5, y: 0.3, active: false, tx: 0.5, ty: 0.3 };

      const resize = () => {
        const rect = canvas.getBoundingClientRect();
        width = Math.max(1, rect.width);
        height = Math.max(1, rect.height);
        dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.25 : MAX_DPR);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        seed();
      };

      const dropCount = () => clamp(Math.floor((width / 6) * q), 40, 180);
      const cloudCount = () => clamp(Math.floor(width / 280), 3, lite ? 5 : 8);

      const seed = () => {
        drops = Array.from({ length: dropCount() }, () => makeDrop(true));
        const cc = cloudCount();
        clouds = Array.from({ length: cc }, (_, i) => ({
          x: (width / cc) * i + Math.random() * 120,
          y: Math.random() * height * 0.45,
          scale: 0.6 + Math.random() * 1.1,
          speed: 6 + Math.random() * 12,
          alpha: 0.5 + Math.random() * 0.4,
        }));
      };

      const makeDrop = (anywhere: boolean): Drop => ({
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : -20,
        len: 12 + Math.random() * 22,
        vy: 700 + Math.random() * 500,
        vx: 0,
      });

      const spawnHail = (count: number) => {
        for (let i = 0; i < count; i += 1) {
          hails.push({
            x: Math.random() * width,
            y: -10,
            r: 2 + Math.random() * 3.5,
            vy: 480 + Math.random() * 320,
            vx: (Math.random() - 0.5) * 60,
            bounced: 0,
            life: 0,
          });
        }
      };

      const makeBolt = () => {
        const startX = width * (0.2 + Math.random() * 0.6);
        const pts = [{ x: startX, y: -10 }];
        let x = startX;
        let y = 0;
        const endY = height * (0.45 + Math.random() * 0.25);
        while (y < endY) {
          y += endY / (6 + Math.random() * 5);
          x += (Math.random() - 0.5) * width * 0.12;
          pts.push({ x, y });
        }
        bolts.push({ points: pts, life: 0, max: 0.45 });
      };

      const roofTopY = (s: WeatherState) =>
        height - lerp(0, height * 0.42, s.roof);

      const drawClouds = (s: WeatherState) => {
        for (const c of clouds) {
          const cx = c.x;
          const cy = c.y + 20;
          const r = 120 * c.scale;
          const g = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
          const dark = lerp(70, 12, s.darkness);
          const tint = lerp(0, 30, s.sun);
          const flashBoost = flashAlpha * 90;
          const col = `${Math.floor(dark + tint + flashBoost)}, ${Math.floor(dark + tint * 0.7 + flashBoost)}, ${Math.floor(dark + tint * 0.3 + flashBoost)}`;
          g.addColorStop(0, `rgba(${col}, ${0.55 * c.alpha})`);
          g.addColorStop(1, `rgba(${col}, 0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      };

      const drawSun = (s: WeatherState) => {
        if (s.sun <= 0.01) return;
        const cx = width * 0.72;
        const cy = height * 0.26;
        const r = Math.max(width, height) * 0.6;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, `rgba(255, 221, 150, ${0.55 * s.sun})`);
        g.addColorStop(0.4, `rgba(255, 170, 60, ${0.22 * s.sun})`);
        g.addColorStop(1, "rgba(255, 170, 60, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
        const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 80 * s.sun + 10);
        cg.addColorStop(0, `rgba(255, 245, 220, ${0.9 * s.sun})`);
        cg.addColorStop(1, "rgba(255, 245, 220, 0)");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(cx, cy, 90 * s.sun + 10, 0, Math.PI * 2);
        ctx.fill();
      };

      const drawRoof = (s: WeatherState) => {
        if (s.roof <= 0.001) return;
        const topY = roofTopY(s);
        const peakX = width / 2;
        const warmth = s.sun;
        const base = lerp(26, 60, warmth);
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(0, topY + height * 0.12);
        ctx.lineTo(peakX, topY);
        ctx.lineTo(width, topY + height * 0.12);
        ctx.lineTo(width, height);
        ctx.closePath();
        const rg = ctx.createLinearGradient(0, topY, 0, height);
        rg.addColorStop(0, `rgb(${base + 18}, ${base + 8}, ${base})`);
        rg.addColorStop(1, `rgb(${base - 8}, ${base - 10}, ${base - 12})`);
        ctx.fillStyle = rg;
        ctx.fill();
        ctx.strokeStyle = `rgba(255,255,255,${0.05 + warmth * 0.08})`;
        ctx.lineWidth = 1;
        for (let i = 1; i < 6; i += 1) {
          const yy = lerp(topY, height, i / 6) + height * 0.04;
          ctx.beginPath();
          ctx.moveTo(0, yy);
          ctx.lineTo(width, yy);
          ctx.stroke();
        }
        ctx.strokeStyle = `rgba(255, 210, 130, ${0.15 + warmth * 0.4})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, topY + height * 0.12);
        ctx.lineTo(peakX, topY);
        ctx.lineTo(width, topY + height * 0.12);
        ctx.stroke();
      };

      const drawSkyline = (s: WeatherState) => {
        if (!skyline) return;
        const baseY = height;
        ctx.fillStyle = `rgba(${lerp(6, 20, s.sun)}, ${lerp(9, 14, s.sun)}, ${lerp(16, 18, s.sun)}, 0.9)`;
        const unit = width / 16;
        let x = 0;
        let i = 0;
        ctx.beginPath();
        ctx.moveTo(0, baseY);
        while (x < width) {
          const h = (0.12 + ((i * 37) % 11) / 36) * height;
          const w = unit * (0.6 + ((i * 13) % 7) / 8);
          ctx.lineTo(x, baseY - h);
          ctx.lineTo(x + w, baseY - h);
          x += w;
          i += 1;
        }
        ctx.lineTo(width, baseY);
        ctx.closePath();
        ctx.fill();
      };

      const drawRain = (s: WeatherState, dt: number) => {
        if (s.rain <= 0.001) return;
        const active = Math.floor(drops.length * s.rain);
        ctx.strokeStyle = `rgba(180, 200, 230, ${0.35 + 0.35 * s.rain - s.sun * 0.3})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        // Pointer pulls the rain angle toward the cursor when interactive.
        const pointerPull = interactive && pointer.active ? (pointer.x - 0.5) * 320 : 0;
        const angle = s.wind * 220 + pointerPull;
        for (let i = 0; i < active; i += 1) {
          const d = drops[i];
          d.y += d.vy * dt * (0.6 + s.rain);
          d.x += angle * dt;
          if (d.y > height) {
            d.y = -d.len;
            d.x = Math.random() * width;
          }
          if (d.x > width) d.x = 0;
          if (d.x < 0) d.x = width;
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - angle * 0.03, d.y + d.len);
        }
        ctx.stroke();
      };

      const drawHail = (s: WeatherState, dt: number) => {
        const topY = roofTopY(s);
        ctx.fillStyle = "rgba(225, 235, 250, 0.92)";
        const px = pointer.x * width;
        const py = pointer.y * height;
        for (let i = hails.length - 1; i >= 0; i -= 1) {
          const h = hails[i];
          h.life += dt;
          h.vy += 900 * dt;
          h.y += h.vy * dt;
          h.x += (h.vx + s.wind * 120) * dt;

          // Pointer repels hail when interactive.
          if (interactive && pointer.active) {
            const dx = h.x - px;
            const dy = h.y - py;
            const d2 = dx * dx + dy * dy;
            if (d2 < 18000 && d2 > 1) {
              const f = (1 - d2 / 18000) * 900;
              const inv = 1 / Math.sqrt(d2);
              h.vx += dx * inv * f * dt;
              h.vy += dy * inv * f * dt;
            }
          }

          if (s.roof > 0.05 && h.bounced < 2) {
            const peakX = width / 2;
            const slope = (height * 0.12) / (width / 2);
            const roofYAtX = topY + Math.abs(h.x - peakX) * slope;
            if (h.y >= roofYAtX && h.y < roofYAtX + 24) {
              h.y = roofYAtX - 1;
              h.vy = -Math.abs(h.vy) * 0.42;
              h.vx = (h.x < peakX ? -1 : 1) * (60 + Math.random() * 160);
              h.bounced += 1;
              ctx.save();
              ctx.fillStyle = "rgba(255,255,255,0.5)";
              ctx.beginPath();
              ctx.arc(h.x, roofYAtX, h.r * 1.6, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }

          ctx.beginPath();
          ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
          ctx.fill();
          if (h.y > height + 20 || h.life > 6) hails.splice(i, 1);
        }
      };

      const drawBolts = (dt: number) => {
        for (let i = bolts.length - 1; i >= 0; i -= 1) {
          const b = bolts[i];
          b.life += dt;
          const t = b.life / b.max;
          if (t >= 1) {
            bolts.splice(i, 1);
            continue;
          }
          const alpha = (1 - t) * (0.6 + Math.random() * 0.4);
          ctx.save();
          ctx.shadowColor = "rgba(190,210,255,0.9)";
          ctx.shadowBlur = 24;
          ctx.strokeStyle = `rgba(225, 235, 255, ${alpha})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(b.points[0].x, b.points[0].y);
          for (const p of b.points.slice(1)) ctx.lineTo(p.x, p.y);
          ctx.stroke();
          ctx.restore();
        }
      };

      const render = (now: number) => {
        if (!running) return;
        // fps cap on low-power devices to keep things buttery and cool.
        if (frameMin > 0 && lastFrame && (now - lastFrame) / 1000 < frameMin) {
          raf = requestAnimationFrame(render);
          return;
        }
        lastFrame = now;
        const dt = startTime ? Math.min((now - startTime) / 1000, 0.05) : 0.016;
        startTime = now;
        const s = stateRef.current;

        // Smooth pointer follow.
        pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 6);
        pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 6);

        // Consume a flash request.
        if (flashReq.current > 0) {
          flashAlpha = Math.min(1, 0.6 + flashReq.current * 0.4);
          makeBolt();
          if (Math.random() > 0.5) makeBolt();
          flashReq.current = 0;
        }
        flashAlpha = Math.max(0, flashAlpha - dt * 3.2);

        const pointerDrift = interactive && pointer.active ? (pointer.x - 0.5) * 18 : 0;
        if (auto) {
          const elapsed = now / 1000 - autoStart;
          const tt = clamp(elapsed / 3, 0, 1);
          s.rain = lerp(0.04, 0.55, tt);
          s.darkness = lerp(0.75, 1, tt);
          for (const c of clouds) c.x -= (c.speed * (0.6 + tt) - pointerDrift) * dt;
        } else {
          for (const c of clouds)
            c.x -= (c.speed * (0.5 + s.darkness * 0.5) - pointerDrift) * dt;
        }
        for (const c of clouds) {
          if (c.x < -160 * c.scale) c.x = width + 120;
          if (c.x > width + 160 * c.scale) c.x = -120;
        }

        const bg = ctx.createLinearGradient(0, 0, 0, height);
        const topR = lerp(8, 20, s.sun) + flashAlpha * 80;
        const topG = lerp(11, 14, s.sun) + flashAlpha * 80;
        const topB = lerp(18, 30, s.sun) + flashAlpha * 90;
        const midWarm = s.sun;
        bg.addColorStop(0, `rgb(${topR}, ${topG}, ${topB})`);
        bg.addColorStop(
          0.55,
          `rgb(${lerp(20, 150, midWarm) + flashAlpha * 60}, ${lerp(27, 90, midWarm) + flashAlpha * 60}, ${lerp(45, 40, midWarm) + flashAlpha * 60})`
        );
        bg.addColorStop(
          1,
          `rgb(${lerp(30, 255, midWarm)}, ${lerp(40, 180, midWarm)}, ${lerp(64, 90, midWarm)})`
        );
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        drawSun(s);
        drawClouds(s);
        drawBolts(dt);
        drawSkyline(s);
        drawRoof(s);
        drawRain(s, dt);

        if (s.hail > 0.02) {
          hailAccumulator += s.hail * dt * 60;
          if (hailAccumulator >= 1) {
            spawnHail(Math.floor(hailAccumulator));
            hailAccumulator -= Math.floor(hailAccumulator);
          }
        }
        if (hails.length) drawHail(s, dt);
        const hailCap = lite ? 140 : 320;
        if (hails.length > hailCap) hails = hails.slice(-hailCap);

        // Full-screen flash overlay.
        if (flashAlpha > 0.001) {
          ctx.fillStyle = `rgba(220, 230, 255, ${flashAlpha * 0.7})`;
          ctx.fillRect(0, 0, width, height);
        }

        raf = requestAnimationFrame(render);
      };

      const drawStaticFrame = () => {
        const s = stateRef.current;
        s.sun = Math.max(s.sun, auto ? 0.15 : 0.85);
        s.roof = Math.max(s.roof, auto ? 0.18 : 0.6);
        s.rain = 0;
        s.hail = 0;
        seed();
        const bg = ctx.createLinearGradient(0, 0, 0, height);
        bg.addColorStop(0, "rgb(20,18,30)");
        bg.addColorStop(0.6, `rgb(${lerp(20,150,s.sun)}, ${lerp(27,90,s.sun)}, 60)`);
        bg.addColorStop(1, `rgb(${lerp(40,255,s.sun)}, ${lerp(50,180,s.sun)}, 90)`);
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);
        drawSun(s);
        drawClouds(s);
        drawSkyline(s);
        drawRoof(s);
      };

      const start = () => {
        if (running || reduced) return;
        running = true;
        startTime = 0;
        autoStart = performance.now() / 1000;
        raf = requestAnimationFrame(render);
      };
      const stop = () => {
        running = false;
        cancelAnimationFrame(raf);
      };

      const onPointer = (e: MouseEvent) => {
        const rect = canvas.getBoundingClientRect();
        pointer.tx = clamp((e.clientX - rect.left) / rect.width, 0, 1);
        pointer.ty = clamp((e.clientY - rect.top) / rect.height, 0, 1);
        pointer.active = true;
      };
      const onLeave = () => {
        pointer.active = false;
        pointer.tx = 0.5;
        pointer.ty = 0.3;
      };

      resize();
      if (reduced) drawStaticFrame();

      const onResize = () => {
        resize();
        if (reduced) drawStaticFrame();
      };
      window.addEventListener("resize", onResize);
      if (interactive && !reduced) {
        window.addEventListener("mousemove", onPointer);
        window.addEventListener("mouseout", onLeave);
      }

      const io = new IntersectionObserver(
        (entries) => {
          if (reduced) return;
          if (entries[0]?.isIntersecting) start();
          else stop();
        },
        { threshold: 0.01 }
      );
      io.observe(canvas);

      return () => {
        stop();
        io.disconnect();
        window.removeEventListener("resize", onResize);
        window.removeEventListener("mousemove", onPointer);
        window.removeEventListener("mouseout", onLeave);
      };
    }, [auto, skyline, interactive]);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden
        className={className}
        style={{ display: "block", width: "100%", height: "100%" }}
      />
    );
  }
);
