import { section, canBrowse } from './section';
import { message, translate } from './language';
import { rememberPlay } from '../lib/recent';

const frame = document.querySelector<HTMLIFrameElement>('#game-frame');
const player = document.querySelector<HTMLElement>('#game-player');
const fullscreen = document.querySelector<HTMLButtonElement>('#player-fullscreen');
const reload = document.querySelector<HTMLButtonElement>('#player-reload');
const controls = document.querySelector<HTMLButtonElement>('#player-controls');
const instructions = document.querySelector<HTMLElement>('#player-instructions');
const status = document.querySelector<HTMLElement>('#player-status');
const start = document.querySelector<HTMLButtonElement>('#player-start');
const intro = document.querySelector<HTMLElement>('#player-intro');
const bar = document.querySelector<HTMLElement>('#expanded-controls');
const label = document.querySelector<HTMLElement>('#expanded-label');
const exit = document.querySelector<HTMLButtonElement>('#player-exit');

if (frame && player && fullscreen && reload && controls && instructions && status && start && intro && bar && label && exit) {
  start.hidden = false;
  start.addEventListener('click', () => {
    if (!canBrowse() || !frame.dataset.src) return;
    rememberPlay(start.dataset.slug, section);
    for (const button of [fullscreen, reload, controls]) button.hidden = false;
    // Cross-origin frames can fire load even when the game is unavailable.
    // Keep the instructions and recovery controls independent of that event.
    instructions.hidden = false;
    controls.setAttribute('aria-expanded', 'true');
    intro.hidden = true;
    player.hidden = false;
    message(status!, 'Opening the game on GameArter…');
    frame.src = frame.dataset.src;
    frame.focus();
  }, { once: true });
  controls.addEventListener('click', () => {
    instructions.hidden = !instructions.hidden;
    controls.setAttribute('aria-expanded', String(!instructions.hidden));
  });
  reload.addEventListener('click', () => {
    if (!window.confirm(translate('Restart this game? Unsaved progress may be lost.'))) return;
    // Reassigning src also works for provider frames on another origin.
    frame.src = frame.src;
    message(status!, 'Restarting game. Unsaved progress may be reset.');
    frame.focus();
  });
  frame.addEventListener('load', () => {
    if (!player.hidden) message(status!, 'If the game does not start, use Reload game or choose another title.');
  });
  // Keep the frame mounted. Moving it into a dialog would restart the game.
  const background: HTMLElement[] = [];
  const setExpanded = (mode: 'native' | 'window' | null) => {
    const fallback = mode === 'window';
    const active = mode !== null;
    player.classList.toggle('window-player', fallback);
    document.documentElement.classList.toggle('window-playing', fallback);
    if (fallback) {
      for (let node: HTMLElement | null = player; node?.parentElement && node !== document.body; node = node.parentElement) {
        for (const sibling of node.parentElement.children) {
          if (sibling instanceof HTMLElement && sibling !== node && !sibling.inert) {
            sibling.inert = true;
            background.push(sibling);
          }
        }
      }
    } else {
      for (const sibling of background.splice(0)) sibling.inert = false;
    }
    bar.hidden = !active;
    message(label!, fallback ? 'Fullscreen unavailable. Fitting to window.' : 'Fullscreen');
    message(exit!, fallback ? 'Exit expanded view' : 'Exit fullscreen');
    fullscreen.setAttribute('aria-pressed', String(active));
    message(status!, active ? label.dataset.message! : 'Back to the game page.');
    (active ? exit : fullscreen).focus();
  };
  const closeExpanded = async () => {
    if (player.classList.contains('window-player')) setExpanded(null);
    else if (document.fullscreenElement === player) {
      try { await document.exitFullscreen(); }
      catch { message(label!, 'Press Escape to exit fullscreen.'); }
    }
  };
  exit.addEventListener('click', closeExpanded);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !bar.hidden) void closeExpanded();
  });
  fullscreen.addEventListener('click', async () => {
    if (!bar.hidden) return closeExpanded();
    try {
      if (!player.requestFullscreen || !document.fullscreenEnabled) return setExpanded('window');
      await player.requestFullscreen();
    } catch {
      setExpanded('window');
    }
  });
  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement === player) setExpanded('native');
    else if (!document.fullscreenElement && !bar.hidden && !player.classList.contains('window-player')) {
      setExpanded(null);
    }
  });
}
