<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { playSound, setMuted } from '../../lib/arcade-sound';

  type Control = 'boost' | 'shield' | 'mode' | 'trigger' | 'fire';
  // Centres and sizes on the 460 by 360 artboard, seated in the grip's wells.
  const controls = [
    { id: 'boost', label: 'Boost', x: 150, y: 54, width: 46, height: 30 },
    {
      id: 'shield',
      label: 'Toggle shield',
      x: 208,
      y: 46,
      width: 28,
      height: 20,
    },
    {
      id: 'mode',
      label: 'Toggle precision mode',
      x: 204,
      y: 77,
      width: 26,
      height: 18,
    },
    {
      id: 'trigger',
      label: 'Fire trigger',
      x: 132,
      y: 119,
      width: 20,
      height: 36,
    },
  ] as const;
  const arrows = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'];
  const keys = new Set<string>();
  let pad: HTMLButtonElement;
  let drag = $state<{
    id: number;
    x: number;
    y: number;
    radius: number;
  } | null>(null);
  let dx = $state(0);
  let dy = $state(0);
  let precision = $state(false);
  let shield = $state(false);
  let effect = $state<Control | null>(null);
  let pulse = $state(0);
  // Arcade sound effects, on by default; the choice is remembered.
  const SOUND_KEY = 'joy-studio:sound';
  let sound = $state(true);
  let timer: ReturnType<typeof setTimeout>;

  const travel = $derived(Math.hypot(dx, dy));
  const gain = $derived((precision ? 0.45 : 1) / Math.max(1, travel));
  const x = $derived(dx * gain);
  const y = $derived(dy * gain);
  // The stick is one solid piece: it never stretches, squashes or telescopes.
  // Forward and back shift it toward or away from the viewer while the rubber
  // boot's base stays fixed to the panel and its folds bend. It leans further
  // toward the viewer (down) than away from them, in artboard units.
  const ROOM_TOWARD = 10;
  const ROOM_AWAY = 6;
  const lift = $derived(y * (y > 0 ? ROOM_TOWARD : ROOM_AWAY));
  const directions = [
    'RIGHT',
    'DOWN RIGHT',
    'DOWN',
    'DOWN LEFT',
    'LEFT',
    'UP LEFT',
    'UP',
    'UP RIGHT',
  ];
  const direction = $derived(
    travel < 0.06
      ? 'READY TO PLAY'
      : directions[(Math.round((Math.atan2(dy, dx) * 4) / Math.PI) + 8) % 8],
  );
  const messages = $derived({
    boost: 'BOOST!',
    shield: shield ? 'SHIELD ON' : 'SHIELD OFF',
    mode: precision ? 'PRECISION MODE' : 'ARCADE MODE',
    trigger: 'TRIGGER FIRED!',
    fire: 'NICE MOVE!',
  });

  function activate(control: Control) {
    if (control === 'shield') shield = !shield;
    if (control === 'mode') precision = !precision;
    playSound(
      control === 'shield'
        ? shield
          ? 'shieldOn'
          : 'shieldOff'
        : control === 'mode'
          ? precision
            ? 'modeOn'
            : 'modeOff'
          : control,
    );
    effect = control;
    pulse++;
    clearTimeout(timer);
    timer = setTimeout(() => (effect = null), 650);
  }

  function reset() {
    const pointer = drag?.id;
    drag = null;
    keys.clear();
    dx = dy = 0;
    if (pointer !== undefined && pad.hasPointerCapture(pointer))
      pad.releasePointerCapture(pointer);
  }

  function grab(event: PointerEvent) {
    if (drag || event.button !== 0) return;
    reset();
    effect = null;
    pad.setPointerCapture(event.pointerId);
    // Measure once, before the grip tilts. Grabbing off-center must not steer.
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      radius: pad.offsetWidth * 0.56,
    };
  }

  function move(event: PointerEvent) {
    if (drag?.id !== event.pointerId) return;
    dx = (event.clientX - drag.x) / drag.radius;
    dy = (event.clientY - drag.y) / drag.radius;
  }

  function release(event: PointerEvent) {
    if (drag?.id === event.pointerId) reset();
  }

  function steer(event: KeyboardEvent) {
    if (!arrows.includes(event.key) || drag) return;
    event.preventDefault();
    if (event.type === 'keydown') {
      if (!event.repeat) effect = null;
      keys.add(event.key);
    } else keys.delete(event.key);
    dx = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
    dy = Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp'));
  }

  function toggleSound() {
    sound = !sound;
    setMuted(!sound);
    try {
      localStorage.setItem(SOUND_KEY, sound ? 'on' : 'off');
    } catch {
      // Storage can be blocked; the toggle still works for this visit.
    }
    if (sound) playSound('modeOn');
  }

  onMount(() => {
    try {
      sound = localStorage.getItem(SOUND_KEY) !== 'off';
    } catch {
      sound = true;
    }
    setMuted(!sound);
  });

  // The stick's micro-switch clicks each time it snaps into a new direction
  // and again when it springs back to the centre.
  let lastDirection = '';
  $effect(() => {
    const now = travel < 0.06 ? 'CENTRE' : direction;
    if (lastDirection && now !== lastDirection) playSound('click');
    lastDirection = now;
  });

  onDestroy(() => clearTimeout(timer));
</script>

<svelte:window onblur={reset} />

<div
  class="joystick-scene"
  class:shield
  class:precision
  class:dragging={!!drag}
  class:steering={travel > 0}
  class:lit={!!effect}
  style:--jx={x}
  style:--jy={y}
  style:--lift={lift}
>
  <div class="scene-top">
    <span>THE JOY STICK</span>
    <span class="top-actions">
      <button
        type="button"
        class="sound-toggle"
        aria-label="Sound effects"
        aria-pressed={sound}
        title={sound ? 'Turn sound effects off' : 'Turn sound effects on'}
        onclick={toggleSound}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3Z" />
          {#if sound}
            <path
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"
            />
          {:else}
            <path
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              d="m16 9 6 6m0-6-6 6"
            />
          {/if}
        </svg>
        <span class="sound-text">{sound ? 'SOUND ON' : 'SOUND OFF'}</span>
      </button>
      <span class="live-label">INTERACTIVE</span>
    </span>
  </div>
  <div class="stage">
    <div class="controller">
      <div class="socket" aria-hidden="true"></div>
      {#each [0, 1, 2, 3] as fold}
        <div
          class="fold"
          style:--f={fold / 4}
          style:background-image="url('/joystick/boot-{fold}.svg')"
          aria-hidden="true"
        ></div>
      {/each}
      <div class="stick">
        <div class="head">
          <button
            bind:this={pad}
            type="button"
            class="stick-control"
            aria-label="Joystick. Drag to move, or use arrow keys when focused. Press Enter or Space for a burst."
            aria-describedby="joystick-help"
            onpointerdown={grab}
            onpointermove={move}
            onpointerup={release}
            onpointercancel={release}
            onlostpointercapture={release}
            onkeydown={steer}
            onkeyup={steer}
            onblur={() => {
              if (!drag) reset();
            }}
            onclick={(event) => {
              if (event.detail === 0) activate('fire');
            }}
          ></button>
          {#each controls as control}
            <button
              type="button"
              class="cap {control.id}"
              style:left={(control.x / 460) * 100 + '%'}
              style:top={(control.y / 360) * 100 + '%'}
              style:width={(control.width / 460) * 100 + '%'}
              style:height={(control.height / 360) * 100 + '%'}
              aria-label={control.label}
              aria-pressed={control.id === 'shield'
                ? shield
                : control.id === 'mode'
                  ? precision
                  : undefined}
              title={control.label}
              onclick={() => activate(control.id)}
            >
              <span aria-hidden="true">
                {#if control.id === 'boost'}
                  <svg viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M11 1h10l-7 9h7L5 23l5-10H3Z"
                    />
                  </svg>
                {:else if control.id === 'shield'}
                  <!-- A raised shield: its thickness below, then the body,
                       a lit left bevel and a shaded right bevel meeting at
                       a centre ridge, and a highlight along the top rim. -->
                  <svg class="emblem" viewBox="0 0 24 26">
                    <path
                      class="emblem-side"
                      d="M12 2.6 3 6.3v6.2c0 5.7 3.8 9.5 9 11.7 5.2-2.2 9-6 9-11.7V6.3Z"
                    />
                    <path
                      class="emblem-body"
                      d="M12 1 3 4.7v6.2c0 5.7 3.8 9.5 9 11.7 5.2-2.2 9-6 9-11.7V4.7Z"
                    />
                    <path
                      class="emblem-lit"
                      d="M12 3.6 5.4 6.3v4.6c0 4.3 2.7 7.3 6.6 9.1Z"
                    />
                    <path
                      class="emblem-shade"
                      d="M12 3.6v16.4c3.9-1.8 6.6-4.8 6.6-9.1V6.3Z"
                    />
                    <path class="emblem-rim" d="M3.7 10.6V5.2L12 1.8l8.3 3.4" />
                  </svg>
                {:else if control.id === 'mode'}
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.5"
                  >
                    <circle cx="12" cy="12" r="7" /><path
                      d="M12 0v8m0 8v8M0 12h8m8 0h8"
                    />
                  </svg>
                {/if}
              </span>
            </button>
          {/each}
        </div>
      </div>
      <button
        type="button"
        class="cap fire-control"
        aria-label="Press flight stick action button"
        title="Action"
        onclick={() => activate('fire')}
      >
        <span aria-hidden="true">
          <svg viewBox="0 0 32 24">
            <path
              fill="currentColor"
              d="M6 2Q6 0 9 1L29 10Q33 12 29 14L9 23Q6 24 6 22Z"
            />
          </svg>
        </span>
      </button>
      {#key pulse}
        {#if effect}
          <div
            aria-hidden="true"
            class="ripple"
            class:from-action={effect === 'fire'}
          ></div>
        {/if}
      {/key}
    </div>
  </div>
  <div class="scene-bottom">
    <span class="direction" aria-live="polite">
      {effect ? messages[effect] : direction}
    </span>
    <span class="coordinates" aria-hidden="true">
      X {x.toFixed(1)} / Y {y.toFixed(1)}
    </span>
  </div>
  <p id="joystick-help" class="joystick-help">
    Drag the stick or use the arrow keys. <span>Try the buttons.</span>
  </p>
</div>

<style>
  .joystick-scene {
    --accent: #c6ff4a;
    position: relative;
    isolation: isolate;
    width: 100%;
    aspect-ratio: 1.12;
    min-height: 350px;
    border: 1px solid #bda0ff30;
    border-radius: 28px;
    background:
      radial-gradient(ellipse at 50% 46%, #3a2856, transparent 69%), #15111d;
    overflow: hidden;
    display: grid;
    grid-template-rows: auto 1fr auto auto;
    padding: clamp(16px, 2vw, 26px) 0 18px;
    user-select: none;
  }
  .joystick-scene.shield {
    --accent: #c1a3ff;
  }
  .joystick-scene::before {
    content: '';
    position: absolute;
    z-index: -1;
    inset: 0;
    background: radial-gradient(#bda0ff22 1px, transparent 1px) center / 21px
      21px;
    mask-image: linear-gradient(transparent, #000);
  }
  .scene-top,
  .scene-bottom {
    margin-inline: clamp(16px, 2vw, 26px);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    color: #c0b2d1;
    font: 11px monospace;
    letter-spacing: 1.4px;
  }
  .top-actions {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  /* Sits in the header row, unlike the controls placed on the artboard. */
  .sound-toggle {
    position: static;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-height: 24px;
    padding: 4px 9px 4px 7px;
    border: 1px solid #c1a3ff40;
    border-radius: 20px;
    color: #d9ccff;
    font: inherit;
    font-size: 10px;
    letter-spacing: 1px;
    cursor: pointer;
  }
  .sound-toggle[aria-pressed='false'] {
    color: #8f84a6;
  }
  .sound-text {
    white-space: nowrap;
  }
  /* Narrow screens keep just the speaker icon; the label stays for readers. */
  @media (max-width: 420px) {
    .sound-toggle {
      padding-inline: 6px;
    }
    .sound-text {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
  }
  .sound-toggle svg {
    width: 14px;
    height: 14px;
  }
  .live-label {
    font-size: 10px;
    color: var(--accent);
    border: 1px solid #c6ff4a40;
    border-radius: 20px;
    padding: 5px 8px;
    letter-spacing: 1px;
  }
  .scene-bottom {
    letter-spacing: 1px;
    margin-top: 5px;
  }
  .direction {
    color: var(--accent);
  }
  .coordinates {
    color: #bcadd0;
    font-size: 10px;
    white-space: nowrap;
  }
  .joystick-scene .joystick-help {
    max-width: none;
    margin: 14px 12px 0;
    text-align: center;
    font-size: 12px;
    line-height: 1.4;
    color: #b5a7c5;
  }
  .joystick-help span {
    color: #e1d5ef;
    white-space: nowrap;
  }
  .stage {
    container-type: size;
    display: grid;
    place-items: center;
    position: relative;
  }
  .stage::before,
  .stage::after {
    content: '';
    position: absolute;
    width: 82%;
    height: 52%;
    border: 1px solid #b18cfa24;
    border-radius: 50%;
    transform: rotate(-23deg);
    pointer-events: none;
  }
  .stage::after {
    transform: rotate(22deg);
    z-index: -1;
  }
  .shield .stage::before,
  .shield .stage::after {
    border-color: #b594eeb0;
    box-shadow:
      0 0 24px #9a68ff55,
      inset 0 0 22px #9169fa55;
  }
  /* The VectorCraft layers (deck, shaft, head) and the controls share one 460 by 360 artboard. */
  .controller {
    position: relative;
    width: min(100cqw, 127.778cqh);
    aspect-ratio: 460/360;
    background: url('/joystick/deck.svg') center / contain no-repeat;
    filter: drop-shadow(0 16px 12px #06030c99);
    container-type: inline-size;
  }
  /* The shaft and head VectorCraft layers move together as one rigid stick:
     it leans sideways about the ball joint and shifts forward and back at
     the top of the boot. Nothing in it is ever scaled or moved on its own. */
  .stick,
  .head {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .stick {
    background: url('/joystick/shaft.svg') center / contain no-repeat;
    transform-origin: 35.652% 57.222%; /* ball joint at (164, 206) */
    /* --lift is in artboard units; 460 of them span the controller. */
    transform: translateY(calc(var(--lift) * 100cqw / 460))
      rotate(calc(var(--jx) * 23deg));
    transition: transform 340ms cubic-bezier(0.19, 1.55, 0.4, 1);
    filter: drop-shadow(calc(1cqw + var(--jx) * 2cqw) 1.6cqw 1.3cqw #06041470);
  }
  .head {
    background: url('/joystick/head.svg') center / contain no-repeat;
  }
  /* The rubber boot's folds: the bottom one is fixed to the panel and each
     one above follows a larger share (--f) of the stick's movement, so the
     boot bends between the panel and the shaft. */
  .fold {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background-position: center;
    background-size: contain;
    background-repeat: no-repeat;
    transform-origin: 35.652% 57.222%;
    transform: translateY(calc(var(--f) * var(--lift) * 100cqw / 460))
      rotate(calc(var(--f) * var(--jx) * 23deg));
    transition: transform 340ms cubic-bezier(0.19, 1.55, 0.4, 1);
  }
  .steering .stick,
  .steering .fold {
    transition: transform 85ms ease-out;
  }
  .dragging .stick,
  .dragging .fold {
    transition: none;
  }
  .dragging .stick-control:focus-visible {
    outline: none;
    box-shadow: none;
  }
  .socket,
  .ripple {
    position: absolute;
    left: 35.652%;
    top: 59.444%;
    width: 26.957%;
    height: 15.278%;
    border-radius: 50%;
    translate: -50% -50%;
    pointer-events: none;
    color: var(--accent);
    box-shadow:
      0 0 1.5cqw currentColor,
      inset 0 0 1cqw currentColor;
    border: 0.5cqw solid;
  }
  .socket {
    opacity: 0.28;
    transition: opacity 110ms;
    background: radial-gradient(
      ellipse at calc(50% + 50% * var(--jx)) calc(50% + 50% * var(--jy)),
      currentColor,
      transparent 36%
    );
  }
  .lit .socket,
  .steering .socket,
  .controller:focus-within .socket,
  .controller:has(button:hover) .socket {
    opacity: 1;
  }
  .precision .socket {
    border-style: dashed;
  }
  .ripple {
    opacity: 0;
    animation: pulse 460ms ease-out;
  }
  .from-action {
    left: 68.696%;
    top: 58.889%;
    width: 18.696%;
    height: 10.833%;
  }
  @keyframes pulse {
    from {
      opacity: 1;
      scale: 0.9;
    }
    to {
      opacity: 0;
      scale: 2.1;
    }
  }
  button {
    position: absolute;
    padding: 0;
    border: none;
    background: transparent;
    pointer-events: auto;
    -webkit-tap-highlight-color: transparent;
  }
  button:focus-visible {
    outline: 3px solid #efffc8;
    outline-offset: 3px;
    box-shadow: 0 0 0 3px #14101c;
  }
  .stick-control {
    left: 23.913%;
    top: 5.556%;
    width: 29.13%;
    height: 54.167%;
    border-radius: 32%;
    cursor: grab;
    touch-action: none;
  }
  .stick-control:active {
    cursor: grabbing;
  }
  .cap {
    --side: #618716;
    --surface: radial-gradient(
      ellipse at 35% 15%,
      #f6ffc0,
      #ccff49 48%,
      #96cb21 88%,
      #73951f
    );
    translate: -50% -50%;
    border-radius: 50%;
    touch-action: manipulation;
    color: #29360d;
  }
  .cap::after {
    content: '';
    position: absolute;
    inset: 50% auto auto 50%;
    translate: -50% -50%;
    width: max(115%, 26px);
    height: max(125%, 26px);
    border-radius: inherit;
  }
  /* Expand the two adjacent targets away from each other on small screens. */
  .cap.shield::after {
    top: min(50%, 100% - 13px);
  }
  .cap.mode::after {
    top: max(50%, 13px);
  }
  /* A cap is a face on top of a side --depth tall. Pressing sinks the face by
     --press and shortens the side by the same amount, so the cap's bottom edge
     stays seated in its well instead of sliding out of it. */
  .cap span {
    --depth: 1.1cqw;
    --press: 0cqw;
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    background: var(--surface);
    transform: translateY(var(--press));
    box-shadow:
      inset 0.25cqw 0.35cqw 0.35cqw #ffffffbc,
      inset -0.2cqw -0.45cqw 0.55cqw #0003,
      0 calc(var(--depth) - var(--press)) var(--side),
      0 calc(var(--depth) + 0.3cqw - var(--press)) 0.45cqw #050510;
    transition:
      transform 115ms ease-out,
      box-shadow 115ms ease-out,
      filter 110ms;
    pointer-events: none;
  }
  .cap svg {
    width: 64%;
    height: 72%;
  }
  /* The shield is a full cylinder cap: a domed face kept lighter than its
     side all the way to the rim, a lit rim edge, and a two-tone side. */
  .cap.shield {
    --surface: radial-gradient(
      ellipse at 38% 24%,
      #fdfbff,
      #ddd0ff 32%,
      #ad8efc 70%,
      #9572ef 94%
    );
    --side: #452a86;
    color: #3a2361;
  }
  .cap.shield span {
    --depth: 1.4cqw;
    box-shadow:
      inset 0 0 0 0.14cqw #f6f0ff99,
      inset 0.25cqw 0.4cqw 0.4cqw #ffffffd0,
      inset -0.2cqw -0.5cqw 0.6cqw #4b2d9440,
      0 calc((var(--depth) - var(--press)) * 0.5) #6c4cc4,
      0 calc(var(--depth) - var(--press)) var(--side),
      0 calc(var(--depth) + 0.35cqw - var(--press)) 0.5cqw #050510;
  }
  /* Switched on: still a lavender cap, lit from inside with a glowing icon. */
  .cap.shield[aria-pressed='true'] span {
    background: radial-gradient(
      ellipse at 38% 24%,
      #f3edff,
      #b598ff 40%,
      #7b52ea 92%
    );
    color: #f7ffe0;
    filter: drop-shadow(0 0 0.9cqw #b896ff);
  }
  /* The shield emblem's faces, raised off the cap with a soft shadow. */
  .cap.shield .emblem {
    --emblem-side: #2a1458;
    --emblem-body: #4b2a9c;
    --emblem-lit: #9f7cff;
    --emblem-shade: #5d37c2;
    --emblem-rim: #efe7ff;
    width: 66%;
    height: 80%;
    filter: drop-shadow(0 0.25cqw 0.2cqw #2a145880);
  }
  .emblem-side {
    fill: var(--emblem-side);
  }
  .emblem-body {
    fill: var(--emblem-body);
  }
  .emblem-lit {
    fill: var(--emblem-lit);
  }
  .emblem-shade {
    fill: var(--emblem-shade);
  }
  .emblem-rim {
    fill: none;
    stroke: var(--emblem-rim);
    stroke-width: 0.9;
    stroke-linecap: round;
    stroke-linejoin: round;
    opacity: 0.85;
  }
  /* Switched on, the emblem lights up lime. */
  .cap.shield[aria-pressed='true'] .emblem {
    --emblem-side: #3f5c0b;
    --emblem-body: #6f9d16;
    --emblem-lit: #e4ff9a;
    --emblem-shade: #a5dc2c;
    --emblem-rim: #fbffe8;
    filter: drop-shadow(0 0 0.5cqw #d7ff8a)
      drop-shadow(0 0.2cqw 0.15cqw #2a1458);
  }
  .mode {
    --surface: linear-gradient(#645f7f, #343145);
    --side: #201633;
    color: #efe6ff;
  }
  .trigger {
    border-radius: 45% 20% 50% 45%;
    rotate: -10deg;
  }
  /* The trigger travels sideways, into the handle. */
  .trigger span {
    --depth: 0.9cqw;
    background:
      repeating-linear-gradient(transparent 0 16%, #3349034d 16% 20%),
      var(--surface);
    transform: translateX(var(--press));
    box-shadow:
      inset 0.45cqw 0 0.55cqw #ffffff99,
      calc(var(--depth) - var(--press)) 0.3cqw #658911;
  }
  .fire-control {
    left: 68.696%;
    top: 55.5%;
    width: 15%;
    height: 10%;
    --side: #71609e;
    --surface: radial-gradient(
      ellipse at 36% 20%,
      #fffaff,
      #d5c4ff 46%,
      #9976ee 90%
    );
    color: #35255c;
  }
  .fire-control span {
    --depth: 2.2cqw;
    box-shadow:
      inset 0 0.5cqw 0.5cqw #fff9,
      inset 0 -0.35cqw 0.4cqw #6b50b1,
      0 calc((var(--depth) - var(--press)) * 0.45) #8068bd,
      0 calc(var(--depth) - var(--press)) #56438d,
      0 calc(var(--depth) + 0.5cqw - var(--press)) 0.5cqw #0a061a;
  }
  /* A toggle that is on stays latched halfway down. */
  .cap[aria-pressed='true'] span {
    --press: 0.55cqw;
    color: var(--accent);
    background: #28223e;
    filter: drop-shadow(0 0 0.9cqw currentColor);
  }
  @media (hover: hover) {
    .cap:hover span {
      filter: brightness(1.18) drop-shadow(0 0 1.3cqw #e3dcff88);
    }
  }
  /* Held down: the face bottoms out, leaving a sliver of side showing. */
  .cap:active span {
    --press: calc(var(--depth) - 0.2cqw);
    transition-duration: 25ms;
    filter: brightness(1.25);
  }
  @media (prefers-reduced-motion: reduce) {
    .joystick-scene * {
      transition: none !important;
      animation: none !important;
    }
  }
  @media (max-width: 900px) {
    .scene-top,
    .scene-bottom {
      font-size: 10px;
      letter-spacing: 0.7px;
    }
    .coordinates {
      letter-spacing: 0;
    }
  }
  @media (max-width: 680px) {
    .joystick-scene {
      max-width: 500px;
      margin-inline: auto;
    }
  }
</style>
