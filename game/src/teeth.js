import { text, GOLD, SEA } from './drawing.js';
import { drawCost } from './cards.js';

export function drawTeeth(ctx, side, x, y, label, color = GOLD) {
  text(ctx, label, x, y, 20, color, 'left', 'sans', 'bold');
  text(ctx, side.teeth, x, y + 66, 66, '#f5e6c5', 'left', 'mono', 'bold');
  text(ctx, '/ 14 TEETH', x + 89, y + 62, 18, '#a4b6a2');
  for (let i = 0; i < 14; i++) {
    const bx = x + i * 13;
    ctx.fillStyle = i < side.teeth ? color : '#233a34';
    ctx.beginPath(); ctx.moveTo(bx, y + 81); ctx.lineTo(bx + 8, y + 81); ctx.lineTo(bx + 7, y + 94); ctx.lineTo(bx + 1, y + 94); ctx.closePath(); ctx.fill();
    if (i >= side.teeth) {
      ctx.strokeStyle = '#647065'; ctx.beginPath(); ctx.moveTo(bx, y + 85); ctx.lineTo(bx + 7, y + 90); ctx.stroke();
    }
  }
  drawCost(ctx, 6, x + 4, y + 116, false);
  drawCost(ctx, side.clicks, x + 4, y + 116, true, color);
  text(ctx, `${side.clicks} / 6 CLICKS`, x, y + 146, 18, '#c4d0b9');
}

export function drawLockRing(ctx, x, y, you, ivo, t = 0, shattered = false) {
  ctx.save(); ctx.translate(x, y);
  const metal = ctx.createRadialGradient(-35, -40, 15, 0, 0, 137);
  metal.addColorStop(0, '#e9c786'); metal.addColorStop(.48, '#8f713c'); metal.addColorStop(.72, '#2d3023'); metal.addColorStop(.85, '#b58d4c'); metal.addColorStop(1, '#403c29');
  ctx.fillStyle = metal; ctx.beginPath(); ctx.ellipse(0, 0, 130, 120, 0, 0, Math.PI * 2); ctx.fill();
  for (const r of [127, 116, 108, 96]) {
    ctx.strokeStyle = r % 2 ? '#e2bd7188' : '#1c2923'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * .92, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#061612'; ctx.beginPath(); ctx.ellipse(0, 0, 85, 81, 0, 0, Math.PI * 2); ctx.fill();
  for (let side = 0; side < 2; side++) {
    const life = side ? ivo : you;
    for (let n = 0; n < 14; n++) {
      const a = (side ? -.5 : .5) * Math.PI + (n + .7) / 14 * Math.PI;
      const radius = 101 + (side && shattered ? 12 + (n % 4) * 5 : 0);
      ctx.save(); ctx.rotate(a);
      ctx.fillStyle = n < life ? side ? SEA : GOLD : '#172824';
      ctx.shadowColor = n < life ? side ? SEA : GOLD : '#0000'; ctx.shadowBlur = n < life ? 6 : 0;
      ctx.fillRect(radius - 7, -4, 13, 8);
      if (n >= life) { ctx.strokeStyle = '#bbb18466'; ctx.beginPath(); ctx.moveTo(radius - 6, -4); ctx.lineTo(radius, 0); ctx.lineTo(radius - 2, 5); ctx.stroke(); }
      ctx.restore();
    }
  }
  for (let n = 0; n < 4; n++) {
    const a = Math.PI / 4 + n * Math.PI / 2;
    const sx = Math.cos(a) * 119, sy = Math.sin(a) * 110;
    ctx.fillStyle = '#d1ac61'; ctx.beginPath(); ctx.arc(sx, sy, 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#403721'; ctx.beginPath(); ctx.moveTo(sx - 2, sy + 1); ctx.lineTo(sx + 2, sy - 1); ctx.stroke();
  }
  ctx.restore();
}
