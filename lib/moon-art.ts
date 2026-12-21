import type { BirthMoon } from "./moon";

// Orthographic projection of the terminator, with north up and waxing light on the right.
export function drawMoon(ctx: CanvasRenderingContext2D, texture: HTMLImageElement, moon: BirthMoon, x: number, y: number, radius: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radius, radius);
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fillStyle = "#17152e";
  ctx.fill();
  ctx.strokeStyle = "#f7dda1a8";
  ctx.lineWidth = 0.006;
  ctx.stroke();
  ctx.clip();
  ctx.globalAlpha = 0.18;
  ctx.drawImage(texture, -1, -1, 2, 2);
  ctx.globalAlpha = 1;
  const side = moon.angle < 180 ? 1 : -1;
  ctx.beginPath();
  ctx.arc(0, 0, 1, -Math.PI / 2, Math.PI / 2, side < 0);
  for (let i = 0; i <= 180; i++) {
    const angle = Math.PI * i / 180;
    ctx.lineTo(side * (1 - 2 * moon.fraction) * Math.sin(angle), Math.cos(angle));
  }
  ctx.clip();
  ctx.drawImage(texture, -1, -1, 2, 2);
  ctx.restore();
}
