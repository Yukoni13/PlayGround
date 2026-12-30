import { Game } from './game.js';

const canvas = document.getElementById('scene');
const game = new Game(canvas);

// Expose for debugging / automated checks
window.__thor = game;

function loop(now) {
  requestAnimationFrame(loop);
  try { game.frame(now); }
  catch (err) { console.error('Frame error', err); }
}
requestAnimationFrame(loop);
