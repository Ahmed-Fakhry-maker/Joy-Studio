export {};

const frame = document.querySelector<HTMLIFrameElement>('#game-frame');
const player = document.querySelector<HTMLElement>('#game-player');
const fullscreen = document.querySelector<HTMLButtonElement>('#player-fullscreen');
const reload = document.querySelector<HTMLButtonElement>('#player-reload');
const controls = document.querySelector<HTMLButtonElement>('#player-controls');
const instructions = document.querySelector<HTMLElement>('#player-instructions');
const status = document.querySelector<HTMLElement>('#player-status');

if (frame && player && fullscreen && reload && controls && instructions && status) {
  for (const button of [fullscreen, reload, controls]) button.hidden = false;
  instructions.hidden = true;
  controls.addEventListener('click', () => {
    instructions.hidden = !instructions.hidden;
    controls.setAttribute('aria-expanded', String(!instructions.hidden));
  });
  reload.addEventListener('click', () => {
    // Reassigning src also works for provider frames on another origin.
    frame.src = frame.src;
    status.textContent = 'Restarting game. Unsaved progress may be reset.';
  });
  frame.addEventListener('load', () => { status.textContent = 'Game loaded.'; });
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
