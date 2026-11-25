"use client";

import { useEffect, useRef } from "react";

type Shape = "ribbon" | "flake" | "star";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vr: number;
  color: string;
  shape: Shape;
};

const COLORS = ["#b91c1c", "#15803d", "#d4a017", "#e8c766", "#f8fafc"];
const DURATION = 1600;
const PARTICLE_COUNT = 110;

function drawFlake(ctx: CanvasRenderingContext2D, radius: number) {
  ctx.lineWidth = Math.max(1.2, radius / 5);
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const angle = (i * Math.PI) / 3;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    ctx.moveTo(0, 0);
    ctx.lineTo(x, y);
    ctx.moveTo(x * 0.55, y * 0.55);
    ctx.lineTo(
      x * 0.55 + Math.cos(angle + Math.PI / 4) * radius * 0.3,
      y * 0.55 + Math.sin(angle + Math.PI / 4) * radius * 0.3,
    );
    ctx.moveTo(x * 0.55, y * 0.55);
    ctx.lineTo(
      x * 0.55 + Math.cos(angle - Math.PI / 4) * radius * 0.3,
      y * 0.55 + Math.sin(angle - Math.PI / 4) * radius * 0.3,
    );
  }
  ctx.stroke();
}

function drawStar(ctx: CanvasRenderingContext2D, radius: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? radius : radius * 0.44;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

/**
 * Confetti de Noël dessiné sur canvas : rubans, flocons et étoiles.
 * Aucune dépendance, animation unique, cleanup complet.
 */
export function ChristmasConfetti({ fire }: { fire: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    if (!fire) {
      return;
    }

    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = canvas.getContext("2d");

    if (!ctx) {
      return;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const particles: Particle[] = Array.from(
      { length: PARTICLE_COUNT },
      (_, index) => {
        const shapeRoll = Math.random();
        const shape: Shape =
          shapeRoll < 0.2
            ? "flake"
            : shapeRoll < 0.3
              ? "star"
              : "ribbon";

        const originX = width / 2 + (Math.random() - 0.5) * width * 0.55;
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
        const speed = 9 + Math.random() * 8;

        return {
          x: originX,
          y: height * 0.8,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size:
            shape === "ribbon"
              ? 6 + Math.random() * 7
              : 8 + Math.random() * 7,
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.36,
          color: COLORS[index % COLORS.length]!,
          shape,
        };
      },
    );

    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, width, height);

      const fadeStart = DURATION * 0.6;
      const opacity = Math.max(
        0,
        1 - Math.max(0, (elapsed - fadeStart) / (DURATION - fadeStart)),
      );

      for (const particle of particles) {
        particle.vy += 0.34;
        particle.vx *= 0.992;
        particle.vy *= 0.996;
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.rotation += particle.vr;

        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.translate(particle.x, particle.y);
        ctx.rotate(particle.rotation);
        ctx.fillStyle = particle.color;
        ctx.strokeStyle = particle.color;

        if (particle.shape === "ribbon") {
          ctx.fillRect(
            -particle.size / 2,
            -particle.size / 4,
            particle.size,
            particle.size / 2,
          );
        } else if (particle.shape === "flake") {
          drawFlake(ctx, particle.size / 2);
        } else {
          drawStar(ctx, particle.size / 2);
        }

        ctx.restore();
      }

      if (elapsed < DURATION) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    frameRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", resize);
      ctx.clearRect(0, 0, width, height);
    };
  }, [fire]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}
