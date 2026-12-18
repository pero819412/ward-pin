import { METALS, text, box, INK } from './drawing.js';
import { drawPin } from './art.js';

export function drawCost(ctx, clicks, x, y, filled = true, color = '#b28a46') {
  for (let i = 0; i < clicks; i++) {
    ctx.beginPath(); ctx.arc(x + i * 13, y, 4, 0, Math.PI * 2);
    ctx.fillStyle = filled ? color : '#4d5545'; ctx.fill();
    ctx.strokeStyle = filled ? '#78572a' : '#6d7565'; ctx.lineWidth = 1; ctx.stroke();
  }
}

function drawVignette(ctx, depth, x, y, w) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#8c7957'; ctx.fillStyle = '#b3a181'; ctx.lineWidth = 1.2;
  if (depth <= 3) {
    // An opera fan, drawn below the price, away from the depth numeral.
    for (let i = 0; i < 7; i++) {
      const a = -2.75 + i * .37;
      ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(Math.cos(a) * w * .24, 10 + Math.sin(a) * 21); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, 10, w * .23, -2.8, -.5); ctx.stroke();
  } else if (depth <= 6) {
    // The strongroom's abandoned silver goblet.
    ctx.beginPath(); ctx.moveTo(-12, -14); ctx.quadraticCurveTo(-14, 6, 0, 7); ctx.quadraticCurveTo(14, 6, 12, -14); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 7); ctx.lineTo(0, 16); ctx.moveTo(-10, 17); ctx.lineTo(10, 17); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -14, 12, 3, 0, 0, Math.PI * 2); ctx.stroke();
  } else {
    // A little crown, adrift from the council's music box.
    ctx.beginPath(); ctx.moveTo(-19, -9); ctx.lineTo(-14, 10); ctx.lineTo(14, 10); ctx.lineTo(19, -9); ctx.lineTo(7, 0); ctx.lineTo(0, -15); ctx.lineTo(-7, 0); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, 14); ctx.lineTo(14, 14); ctx.stroke();
  }
  ctx.restore();
}

export function drawCard(ctx, card, x, y, w = 142, h = 172, options = {}) {
  if (!card) return;
  const m = METALS[card.metal]; const tiny = w < 85; const selected = options.selected;
  ctx.save();
  if (options.angle) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(options.angle); x = -w / 2; y = -h / 2; }
  if (selected) { ctx.shadowColor = '#f8d38e'; ctx.shadowBlur = 22; }
  else { ctx.shadowColor = '#000a'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 5; }
  const p = ctx.createLinearGradient(x, y, x + w, y + h);
  p.addColorStop(0, '#fff0c9'); p.addColorStop(.47, '#e6d9b5'); p.addColorStop(1, '#bca880');
  box(ctx, x, y, w, h, 7, p, selected ? '#ffe1a1' : '#9e8965');
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  box(ctx, x + 5, y + 5, w - 10, h - 10, 4, null, '#b8a37c');
  ctx.fillStyle = m.color; ctx.fillRect(x + 1, y + 9, 5, h - 18);
  for (let n = 0; n < 12; n++) {
    ctx.strokeStyle = `rgba(100,74,38,${n % 3 === 0 ? .08 : .035})`;
    ctx.beginPath(); ctx.moveTo(x + 12, y + 14 + n * (h - 28) / 12); ctx.lineTo(x + w - 12, y + 14 + n * (h - 28) / 12 + 1); ctx.stroke();
  }
  const numberSize = tiny ? 38 : (w >= 170 ? 76 : 54);
  text(ctx, card.depth, x + 13, y + (tiny ? 46 : 60), numberSize, INK, 'left', 'mono', 'bold');
  drawCost(ctx, Math.ceil(card.depth / 3), x + 18, y + (tiny ? 59 : 76), true, '#b38740');
  drawPin(ctx, card.metal, x + w * .73, y + h * .20, tiny ? .50 : h / 175 * .77, card.depth);
  if (!tiny) {
    drawVignette(ctx, card.depth, x + w * .28, y + h * .67, w);
    text(ctx, m.name, x + w / 2, y + h - 34, 18, '#4a5245', 'center', 'sans');
  }
  text(ctx, m.job, x + w / 2, y + h - 12, tiny ? 18 : 19, INK, 'center', 'sans', 'bold');
  if (options.disabled) {
    box(ctx, x + 1, y + 1, w - 2, h - 2, 7, '#071b1ca6', null);
    text(ctx, 'NEED ' + Math.ceil(card.depth / 3), x + w / 2, y + h / 2, 18, '#f4d0a3', 'center', 'sans', 'bold');
  }
  if (options.dim) box(ctx, x + 1, y + 1, w - 2, h - 2, 7, '#071b1c42', null);
  if (options.slot !== undefined) {
    box(ctx, x - 2, y - 14, 27, 27, 3, selected ? '#e3b86c' : '#16312d', '#aa8c54');
    text(ctx, options.slot + 1, x + 11, y + 7, 19, selected ? '#142822' : '#eedcb5', 'center', 'mono', 'bold');
  }
  ctx.restore();
}

export function drawWard(ctx, ward, x, y, owner, t = 0) {
  text(ctx, owner + ' WARD', x, y - 14, 18, '#d3bd8c');
  if (!ward.length) {
    box(ctx, x, y, 200, 104, 4, '#07201c88', '#677151');
    text(ctx, 'Lay the first pin', x + 100, y + 57, 18, '#9ea98c', 'center');
    return;
  }
  const shown = ward.slice(-3);
  for (let i = 0; i < shown.length - 1; i++) {
    const a = shown[i], b = shown[i + 1];
    const same = a.metal === b.metal; const near = Math.abs(a.depth - b.depth) === 1;
    ctx.save(); ctx.strokeStyle = same && near ? '#ffe2a3' : '#6ce0c3'; ctx.lineWidth = same && near ? 4 : 2;
    ctx.shadowColor = '#eab668'; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.moveTo(x + i * 85 + 65, y + 50); ctx.quadraticCurveTo(x + i * 85 + 82, y + 20, x + (i + 1) * 85 + 8, y + 50); ctx.stroke(); ctx.restore();
  }
  shown.forEach((c, i) => drawCard(ctx, c, x + i * 85, y, 73, 104));
  if (ward.length > 1) {
    const a = ward[ward.length - 2], b = ward[ward.length - 1];
    const label = a.metal === b.metal && Math.abs(a.depth - b.depth) === 1 ? 'TRUE WARD' : a.metal === b.metal ? 'SEAM' : 'NOTCH';
    text(ctx, label, x + 2, y + 129, 18, '#e7cc8f', 'left', 'sans', 'bold');
  } else text(ctx, '1 / 4 PINS', x, y + 129, 18, '#a5b29a');
}
