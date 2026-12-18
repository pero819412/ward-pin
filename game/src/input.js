import { HAND, PLAY, REMATCH, NEW_NIGHT } from './render.js';

const inside = (point, rect) => point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;

export function installInput(canvas, game) {
  const point = event => {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * 1280 / rect.width, y: (event.clientY - rect.top) * 720 / rect.height };
  };
  const slotAt = p => {
    for (let i = 0; i < game.state.you.hand.length; i++) {
      if (inside(p, { x: HAND.x + i * HAND.step, y: HAND.y - 10, w: HAND.w, h: HAND.h + 10 })) return i;
    }
    return -1;
  };
  canvas.addEventListener('pointermove', event => {
    const p = point(event);
    if (game.ui.screen === 'duel' && game.state.phase === 'duel' && !game.ui.help) {
      const slot = slotAt(p);
      if (slot >= 0 && slot !== game.ui.selected) game.select(slot);
      canvas.style.cursor = slot >= 0 ? 'pointer' : 'default';
    } else canvas.style.cursor = 'pointer';
  });
  canvas.addEventListener('pointerdown', event => {
    event.preventDefault(); canvas.focus(); game.unlock();
    if (game.ui.help) { game.ui.help = false; return; }
    const p = point(event);
    if (p.y > 695 && p.x > 980) { game.ui.help = true; return; }
    if (game.ui.screen === 'title') { if (inside(p, PLAY)) game.start(false); return; }
    if (game.state.phase !== 'duel') {
      if (inside(p, REMATCH)) game.start(false);
      if (inside(p, NEW_NIGHT)) game.start(true);
      return;
    }
    const slot = slotAt(p);
    if (slot >= 0) game.play(slot);
  });
  window.addEventListener('keydown', event => {
    const key = event.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'enter', ' ', 'tab', 'escape'].includes(key) || /^[1-5]$/.test(key)) event.preventDefault();
    if (event.repeat && !key.startsWith('arrow')) return;
    game.unlock();
    if (key === 'm') { game.mute(); return; }
    if (key === 'h') { game.ui.help = !game.ui.help; return; }
    if (key === 'escape') { if (game.ui.help) game.ui.help = false; else game.title(); return; }
    if (game.ui.help) return;
    if (game.ui.screen === 'title') { if (key === 'enter' || key === ' ') game.start(false); return; }
    if (game.state.phase !== 'duel') {
      if (key === 'enter' || key === 'r') game.start(false);
      if (key === 'n') game.start(true);
      return;
    }
    if (/^[1-5]$/.test(key)) game.play(Number(key) - 1);
    else if (key === 'enter' || key === ' ') game.play(game.ui.selected);
    else if (['arrowleft', 'arrowup', 'arrowright', 'arrowdown', 'tab'].includes(key)) {
      const backwards = key === 'arrowleft' || key === 'arrowup' || (key === 'tab' && event.shiftKey);
      game.select((game.ui.selected + (backwards ? 4 : 1)) % 5);
    }
  });
}
