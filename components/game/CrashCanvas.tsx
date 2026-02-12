"use client";

import { useRef, useEffect } from "react";
import { useGameStore } from "@/stores/gameStore";
import { GamePhase, getTimeFromMultiplier } from "@/lib/game-engine";

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 400;
const PADDING = 60;

export function CrashCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phase = useGameStore((s) => s.phase);
  const multiplier = useGameStore((s) => s.multiplier);
  const round = useGameStore((s) => s.round);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // High-DPI support
    const dpr = window.devicePixelRatio || 1;
    canvas.width = CANVAS_WIDTH * dpr;
    canvas.height = CANVAS_HEIGHT * dpr;
    ctx.scale(dpr, dpr);

    // Clear
    ctx.fillStyle = "#0a0e17";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const plotW = CANVAS_WIDTH - PADDING * 2;
    const plotH = CANVAS_HEIGHT - PADDING * 2;

    // Draw grid
    ctx.strokeStyle = "#1a2035";
    ctx.lineWidth = 1;

    // Horizontal grid lines
    const maxY = Math.max(multiplier * 1.3, 2);
    const yStep = maxY > 10 ? 5 : maxY > 5 ? 2 : maxY > 2 ? 1 : 0.5;
    for (let y = 1; y <= maxY; y += yStep) {
      const py = PADDING + plotH - ((y - 1) / (maxY - 1)) * plotH;
      ctx.beginPath();
      ctx.moveTo(PADDING, py);
      ctx.lineTo(PADDING + plotW, py);
      ctx.stroke();

      // Y-axis label
      ctx.fillStyle = "#4b5563";
      ctx.font = "12px monospace";
      ctx.textAlign = "right";
      ctx.fillText(`${y.toFixed(1)}x`, PADDING - 8, py + 4);
    }

    // Draw axes
    ctx.strokeStyle = "#374151";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(PADDING, PADDING);
    ctx.lineTo(PADDING, PADDING + plotH);
    ctx.lineTo(PADDING + plotW, PADDING + plotH);
    ctx.stroke();

    if (phase === GamePhase.BETTING || phase === GamePhase.COOLDOWN) {
      // Show waiting text
      ctx.fillStyle = phase === GamePhase.BETTING ? "#00ff88" : "#9ca3af";
      ctx.font = "bold 32px monospace";
      ctx.textAlign = "center";
      ctx.fillText(
        phase === GamePhase.BETTING
          ? "PLACE YOUR BETS"
          : "NEXT ROUND...",
        CANVAS_WIDTH / 2,
        CANVAS_HEIGHT / 2 - 10
      );

      ctx.fillStyle = "#6b7280";
      ctx.font = "16px monospace";
      ctx.fillText(
        phase === GamePhase.BETTING
          ? "Round starts soon"
          : "Preparing next round",
        CANVAS_WIDTH / 2,
        CANVAS_HEIGHT / 2 + 20
      );
      return;
    }

    if (phase === GamePhase.RUNNING || phase === GamePhase.CRASHED) {
      const currentMult = round?.multiplier || 1;
      const maxTime = getTimeFromMultiplier(Math.max(currentMult, 1.5));

      // Draw curve
      ctx.beginPath();
      ctx.strokeStyle =
        phase === GamePhase.CRASHED ? "#ff4444" : "#00ff88";
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";

      const steps = 200;
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * maxTime;
        const m = Math.pow(Math.E, 0.00006 * t);

        if (m > currentMult) break;

        const px = PADDING + (t / maxTime) * plotW;
        const py =
          PADDING + plotH - ((m - 1) / (maxY - 1)) * plotH;

        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Draw gradient fill under curve
      const gradient = ctx.createLinearGradient(0, PADDING, 0, PADDING + plotH);
      if (phase === GamePhase.CRASHED) {
        gradient.addColorStop(0, "rgba(255, 68, 68, 0.15)");
        gradient.addColorStop(1, "rgba(255, 68, 68, 0)");
      } else {
        gradient.addColorStop(0, "rgba(0, 255, 136, 0.15)");
        gradient.addColorStop(1, "rgba(0, 255, 136, 0)");
      }

      ctx.lineTo(
        PADDING + plotW,
        PADDING + plotH
      );
      ctx.lineTo(PADDING, PADDING + plotH);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();

      // Big multiplier text
      const displayMult = currentMult.toFixed(2);
      ctx.textAlign = "center";

      if (phase === GamePhase.CRASHED) {
        ctx.fillStyle = "#ff4444";
        ctx.font = "bold 64px monospace";
        ctx.fillText("CRASHED", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 15);
        ctx.font = "bold 36px monospace";
        ctx.fillText(
          `@ ${displayMult}x`,
          CANVAS_WIDTH / 2,
          CANVAS_HEIGHT / 2 + 30
        );
      } else {
        ctx.fillStyle = "#00ff88";
        ctx.font = "bold 72px monospace";
        ctx.fillText(
          `${displayMult}x`,
          CANVAS_WIDTH / 2,
          CANVAS_HEIGHT / 2 + 15
        );
      }
    }
  }, [phase, multiplier, round]);

  return (
    <div className="relative w-full aspect-[2/1] bg-crash-bg rounded-xl border border-crash-border overflow-hidden">
      <canvas
        ref={canvasRef}
        style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
        className="w-full h-full"
      />
    </div>
  );
}
