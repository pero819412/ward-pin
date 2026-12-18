export const INK = '#233531';
export const PAPER = '#eee1bc';
export const GOLD = '#dfb66c';
export const SEA = '#8cd0bd';
export const METALS = {
  copper: { name: 'COPPER', job: 'HOLD', color: '#bd6b36', light: '#edb477' },
  tin: { name: 'TIN', job: 'FEED', color: '#7b9693', light: '#e1e8da' },
  iron: { name: 'IRON', job: 'JAM', color: '#516f82', light: '#b9d6df' },
  pearl: { name: 'PEARL', job: 'SPRING', color: '#b47c83', light: '#ffead5' },
};

export function text(ctx, value, x, y, size = 18, color = PAPER, align = 'left', family = 'sans', weight = 'normal') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${family === 'serif' ? 'Georgia, serif' : family === 'mono' ? 'ui-monospace, Consolas, monospace' : 'Arial, sans-serif'}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(String(value), x, y);
}

export function box(ctx, x, y, w, h, radius = 10, fill = '#102825', stroke = '#776345') {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, radius);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
}

export function rule(ctx, x, y, w, color = '#a9854f') {
  ctx.strokeStyle = color; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  for (const end of [x, x + w]) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(end, y - 3); ctx.lineTo(end + 3, y); ctx.lineTo(end, y + 3); ctx.lineTo(end - 3, y); ctx.closePath(); ctx.fill();
  }
}

export function button(ctx, label, x, y, w, h, hot = false) {
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, hot ? '#e8c37e' : '#30433b'); grad.addColorStop(1, hot ? '#aa7736' : '#142c29');
  box(ctx, x, y, w, h, 4, grad, hot ? '#f7daa2' : '#a98b57');
  box(ctx, x + 4, y + 4, w - 8, h - 8, 2, null, hot ? '#86602e' : '#57664c');
  text(ctx, label, x + w / 2, y + h / 2 + 7, 20, hot ? '#17241d' : PAPER, 'center', 'sans', 'bold');
}

export function wrap(ctx, value, x, y, width, size = 20, color = PAPER, lineHeight = 28, align = 'left') {
  ctx.font = `${size}px Arial, sans-serif`;
  const lines = []; let line = '';
  for (const word of value.split(' ')) {
    if (ctx.measureText(line + word).width > width && line) { lines.push(line.trim()); line = ''; }
    line += word + ' ';
  }
  if (line) lines.push(line.trim());
  lines.forEach((s, i) => text(ctx, s, x, y + i * lineHeight, size, color, align));
  return lines.length * lineHeight;
}
