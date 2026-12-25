<script lang="ts">
  import { onDestroy } from 'svelte';

  type Control = 'boost' | 'shield' | 'mode' | 'trigger' | 'fire';
  const controls = [
    { id: 'boost', label: 'Boost', x: 159, y: 50, width: 54, height: 35 },
    {
      id: 'shield',
      label: 'Toggle shield',
      x: 222,
      y: 48,
      width: 31,
      height: 23,
    },
    {
      id: 'mode',
      label: 'Toggle precision mode',
      x: 210,
      y: 80,
      width: 28,
      height: 20,
    },
    {
      id: 'trigger',
      label: 'Fire trigger',
      x: 118,
      y: 115,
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
  let timer: ReturnType<typeof setTimeout>;

  const travel = $derived(Math.hypot(dx, dy));
  const gain = $derived((precision ? 0.45 : 1) / Math.max(1, travel));
  const x = $derived(dx * gain);
  const y = $derived(dy * gain);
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
>
  <div class="scene-top">
    <span>THE JOY STICK</span><span class="live-label">INTERACTIVE</span>
  </div>
  <div class="stage">
    <div class="controller">
      <div class="socket" aria-hidden="true"></div>
      <div class="stick">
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
                  <path fill="currentColor" d="M11 1h10l-7 9h7L5 23l5-10H3Z" />
                </svg>
              {:else if control.id === 'shield'}
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.8"
                >
                  <path d="M12 2 3 6v6q1 6 9 10 8-4 9-10V6Z" />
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
  /* Both VectorCraft layers and the controls share one 460 by 360 artboard. */
  .controller {
    position: relative;
    width: min(100cqw, 127.778cqh);
    aspect-ratio: 460/360;
    background: url('/joystick/deck.svg') center / contain no-repeat;
    filter: drop-shadow(0 16px 12px #06030c99);
    container-type: inline-size;
  }
  .stick {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: url('/joystick/grip.svg') center / contain no-repeat;
    transform-origin: 37.174% 57.222%;
    transform: rotate(calc(var(--jx) * 23deg)) scaleY(1.133)
      rotateX(calc(-28deg - var(--jy) * 19deg));
    transition: transform 340ms cubic-bezier(0.19, 1.55, 0.4, 1);
    filter: drop-shadow(calc(1cqw + var(--jx) * 2cqw) 1.6cqw 1.3cqw #06041470);
  }
  .steering .stick {
    transition: transform 85ms ease-out;
  }
  .dragging .stick {
    transition: none;
  }
  .dragging .stick-control:focus-visible {
    outline: none;
    box-shadow: none;
  }
  .socket,
  .ripple {
    position: absolute;
    left: 37.174%;
    top: 61.67%;
    width: 26.52%;
    height: 15.56%;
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
    left: 70%;
    top: 60.8%;
    width: 17%;
    height: 11%;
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
    left: 23%;
    top: 5%;
    width: 32%;
    height: 49%;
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
  .cap span {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    background: var(--surface);
    box-shadow:
      inset 0.25cqw 0.35cqw 0.35cqw #ffffffbc,
      inset -0.2cqw -0.45cqw 0.55cqw #0003,
      0 1.1cqw var(--side),
      0 1.4cqw 0.45cqw #050510;
    transition:
      transform 115ms ease-out,
      filter 110ms;
    pointer-events: none;
  }
  .cap svg {
    width: 64%;
    height: 72%;
  }
  .cap.shield {
    --surface: radial-gradient(
      ellipse at 35% 15%,
      #f0e9ff,
      #b291ff 55%,
      #744dca
    );
    --side: #56399b;
    color: #342051;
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
  .trigger span {
    background:
      repeating-linear-gradient(transparent 0 16%, #3349034d 16% 20%),
      var(--surface);
    box-shadow:
      inset 0.45cqw 0 0.55cqw #ffffff99,
      0.9cqw 0.3cqw #658911;
  }
  .fire-control {
    left: 70%;
    top: 56%;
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
    box-shadow:
      inset 0 0.5cqw 0.5cqw #fff9,
      inset 0 -0.35cqw 0.4cqw #6b50b1,
      0 1cqw #8068bd,
      0 2.2cqw #56438d,
      0 2.7cqw 0.5cqw #0a061a;
  }
  .cap[aria-pressed='true'] span {
    color: var(--accent);
    background: #28223e;
    filter: drop-shadow(0 0 0.9cqw currentColor);
    transform: translateY(0.65cqw);
  }
  @media (hover: hover) {
    .cap:hover span {
      filter: brightness(1.18) drop-shadow(0 0 1.3cqw #e3dcff88);
    }
  }
  .cap:active span {
    transition-duration: 25ms;
    transform: translateY(0.9cqw);
    filter: brightness(1.25);
  }
  .fire-control:active span {
    transform: translateY(1.65cqw);
    box-shadow: inset 0 .4cqw .4cqw #fff9, 0 .65cqw #56438d;
  }
  .trigger:active span {
    transform: translateX(0.95cqw);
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
