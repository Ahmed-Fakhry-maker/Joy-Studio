export {};

const frame = document.querySelector<HTMLIFrameElement>('#game-frame');
const player = document.querySelector<HTMLElement>('#game-player');
const fullscreen = document.querySelector<HTMLButtonElement>('#player-fullscreen');
const reload = document.querySelector<HTMLButtonElement>('#player-reload');
const controls = document.querySelector<HTMLButtonElement>('#player-controls');
const instructions = document.querySelector<HTMLElement>('#player-instructions');
const status = document.querySelector<HTMLElement>('#player-status');
const start = document.querySelector<HTMLButtonElement>('#player-start');
const intro = document.querySelector<HTMLElement>('#player-intro');

if (frame && player && fullscreen && reload && controls && instructions && status && start && intro) {
  start.hidden = false;
  start.addEventListener('click', () => {
    if (!frame.dataset.src) return;
    for (const button of [fullscreen, reload, controls]) button.hidden = false;
    // Cross-origin frames can fire load even when the game is unavailable.
    // Keep the instructions and recovery controls independent of that event.
    instructions.hidden = false;
    controls.setAttribute('aria-expanded', 'true');
    intro.hidden = true;
    player.hidden = false;
    status.textContent = 'Opening the game on GameArter…';
    frame.src = frame.dataset.src;
    frame.focus();
  }, { once: true });
  controls.addEventListener('click', () => {
    instructions.hidden = !instructions.hidden;
    controls.setAttribute('aria-expanded', String(!instructions.hidden));
  });
  reload.addEventListener('click', () => {
    if (!window.confirm('Restart this game? Unsaved progress may be lost.')) return;
    // Reassigning src also works for provider frames on another origin.
    frame.src = frame.src;
    status.textContent = 'Restarting game. Unsaved progress may be reset.';
  });
  frame.addEventListener('load', () => {
    if (!player.hidden) status.textContent = 'If the game does not start, use Reload game or choose another title.';
  });
  fullscreen.addEventListener('click', async () => {
    if (!player.requestFullscreen) {
      status.textContent = 'Fullscreen is not supported in this browser.';
      return;
    }
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await player.requestFullscreen();
    } catch {
      status.textContent = 'Fullscreen could not open. Try again or use the game’s own fullscreen control.';
    }
  });
  document.addEventListener('fullscreenchange', () => {
    const active = document.fullscreenElement === player;
    fullscreen.textContent = active ? 'Exit fullscreen' : 'Fullscreen';
    fullscreen.setAttribute('aria-pressed', String(active));
    status.textContent = active ? 'Fullscreen opened. Press Escape to exit.' : 'Fullscreen closed.';
  });
}
