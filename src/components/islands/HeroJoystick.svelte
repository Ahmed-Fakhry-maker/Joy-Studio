<script lang="ts">
  import { onMount } from 'svelte';

  let x = $state(0);
  let y = $state(0);
  let dragging = $state(false);
  let fired = $state(false);
  let played = $state(false);
  let pad: HTMLButtonElement;
  let timer: ReturnType<typeof setTimeout>;
  const keys = new Set<string>();
  const direction = $derived(
    Math.abs(x) + Math.abs(y) < 0.1
      ? 'READY TO PLAY'
      : `${y < -0.25 ? 'UP' : y > 0.25 ? 'DOWN' : ''} ${x < -0.25 ? 'LEFT' : x > 0.25 ? 'RIGHT' : ''}`.trim(),
  );

  function move(event: PointerEvent) {
    const rect = pad.getBoundingClientRect();
    const dx =
      (event.clientX - rect.left - rect.width / 2) / (rect.width * 0.32);
    const dy =
      (event.clientY - rect.top - rect.height / 2) / (rect.height * 0.32);
    const length = Math.max(1, Math.hypot(dx, dy));
    x = dx / length;
    y = dy / length;
  }
  function release() {
    dragging = false;
    keys.clear();
    x = y = 0;
  }
  function fire() {
    played = true;
    fired = true;
    clearTimeout(timer);
    timer = setTimeout(() => (fired = false), 650);
  }
  function keydown(event: KeyboardEvent) {
    if (
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)
    ) {
      event.preventDefault();
      keys.add(event.key);
      x = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
      y = Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp'));
      const length = Math.max(1, Math.hypot(x, y));
      x /= length;
      y /= length;
    }
  }
  function keyup(event: KeyboardEvent) {
    keys.delete(event.key);
    x = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
    y = Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp'));
    const length = Math.max(1, Math.hypot(x, y));
    x /= length;
    y /= length;
  }
  onMount(() => () => clearTimeout(timer));
</script>

<div
  class="joystick-scene"
  class:dragging
  class:fired
  style={`--jx:${x};--jy:${y}`}
>
  <div class="scene-top">
    <span>THE JOY STICK</span><span class="live-label">INTERACTIVE</span>
  </div>
  <div class="scene-halo" aria-hidden="true"></div>
  <div class="scene-ring ring-one" aria-hidden="true"></div>
  <div class="scene-ring ring-two" aria-hidden="true"></div>
  <div class="controller" aria-hidden="true">
    <svg viewBox="0 0 460 360" fill="none">
      <defs>
        <linearGradient
          id="deck"
          x1="110"
          y1="165"
          x2="330"
          y2="330"
          gradientUnits="userSpaceOnUse"
        >
          <stop stop-color="#a38acb" /><stop offset="1" stop-color="#65517f" />
        </linearGradient>
        <linearGradient
          id="edge"
          x1="90"
          y1="270"
          x2="360"
          y2="340"
          gradientUnits="userSpaceOnUse"
        >
          <stop stop-color="#4b395e" /><stop offset="1" stop-color="#241c31" />
        </linearGradient>
        <radialGradient id="ball" cx="0.32" cy="0.22" r="0.8">
          <stop stop-color="#efffc1" /><stop
            offset="0.35"
            stop-color="#c6ff4a"
          /><stop offset="0.78" stop-color="#8fbe27" /><stop
            offset="1"
            stop-color="#527716"
          />
        </radialGradient>
        <linearGradient id="shaft">
          <stop stop-color="#777584" /><stop
            offset="0.4"
            stop-color="#e0deeb"
          /><stop offset="0.65" stop-color="#a6a3b2" /><stop
            offset="1"
            stop-color="#45414e"
          />
        </linearGradient>
      </defs>
      <ellipse cx="236" cy="322" rx="163" ry="25" fill="#050408" opacity=".5" />
      <path
        d="M62 238 Q60 222 80 214 L248 153 Q260 149 274 155 L402 213 Q415 219 408 237 L393 284 Q390 294 377 299 L224 352 Q211 357 195 350 L74 293 Q64 288 63 276Z"
        fill="url(#edge)"
        stroke="#b7a3d2"
        stroke-opacity=".25"
      />
      <path
        d="M74 215 L246 152 Q260 147 275 154 L400 210 Q419 220 398 231 L231 291 Q216 297 201 290 L75 235 Q55 226 74 215Z"
        fill="url(#deck)"
        stroke="#cfbde8"
        stroke-opacity=".65"
      />
      <path
        d="M78 240 L203 296 Q216 302 230 296 L398 236"
        stroke="#cbb4e5"
        stroke-opacity=".2"
      />
      <path d="M214 304 L214 339" stroke="#18121f" stroke-opacity=".5" />
      <ellipse
        cx="183"
        cy="229"
        rx="58"
        ry="27"
        fill="#4c3c60"
        stroke="#c8b2e4"
        stroke-opacity=".4"
      />
      <ellipse
        cx="183"
        cy="224"
        rx="46"
        ry="21"
        fill="#1e182a"
        stroke="#9983b5"
        stroke-width="3"
      />
      <ellipse cx="183" cy="221" rx="29" ry="13" fill="#383040" />
      <g class="stick">
        <path
          d="M174 215 L174 126 Q183 119 192 126 L192 215 Q184 223 174 215"
          fill="url(#shaft)"
        />
        <ellipse cx="183" cy="125" rx="12" ry="5" fill="#292031" />
        <circle cx="183" cy="102" r="47" fill="url(#ball)" />
        <ellipse
          cx="168"
          cy="80"
          rx="17"
          ry="9"
          transform="rotate(-30 168 80)"
          fill="#fff"
          opacity=".23"
        />
      </g>
      <g class="action-cap">
        <ellipse
          cx="323"
          cy="226"
          rx="30"
          ry="17"
          fill="#34243f"
          stroke="#bda3d5"
          stroke-opacity=".6"
        />
        <path
          d="M299 214 L299 224 C299 240 347 240 347 224 L347 214"
          fill="#623aa2"
        />
        <ellipse
          cx="323"
          cy="214"
          rx="24"
          ry="13"
          fill="#c1a0ff"
          stroke="#e3d1ff"
        />
        <path
          d="M317 214 H329 M323 208 V220"
          stroke="#55337e"
          stroke-width="2"
        />
      </g>
      <path
        d="M102 222 L112 218 M264 173 L274 177 M95 264 L105 268 M367 267 L377 263"
        stroke="#d6c3eb"
        stroke-width="3"
        stroke-linecap="round"
        opacity=".6"
      />
      <path
        d="M246 318 L275 308"
        stroke="#c6ff4a"
        stroke-width="4"
        stroke-linecap="round"
      />
    </svg>
  </div>
  <button
    bind:this={pad}
    class="stick-control"
    aria-label="Joystick. Drag to move, or use arrow keys when focused. Press Enter or Space for a burst."
    aria-describedby="joystick-help"
    onpointerdown={(event) => {
      dragging = true;
      pad.setPointerCapture(event.pointerId);
      move(event);
    }}
    onpointermove={(event) => {
      if (dragging) move(event);
    }}
    onpointerup={release}
    onpointercancel={release}
    onlostpointercapture={release}
    onkeydown={keydown}
    onkeyup={keyup}
    onblur={release}
    onclick={(event) => {
      if (event.detail === 0) fire();
    }}
  >
  </button>
  <button
    class="fire-control"
    aria-label="Press arcade action button"
    onclick={fire}
  ></button>
  <div class="burst" aria-hidden="true">
    <i></i><i></i><i></i><i></i><i></i><i></i>
  </div>
  <div class="scene-bottom">
    <span class="direction" aria-live="polite">
      {fired ? 'NICE MOVE!' : direction}
    </span><span class="coordinates" aria-hidden="true">
      X {x.toFixed(1)} / Y {y.toFixed(1)}
    </span>
  </div>
  <p id="joystick-help" class="joystick-help">
    Drag the stick. Press the button. <span>
      {played ? 'That’s the spirit.' : 'Find your joy.'}
    </span>
  </p>
</div>

<style>
  .joystick-scene {
    position: relative;
    isolation: isolate;
    width: 100%;
    aspect-ratio: 1.12;
    min-height: 370px;
    border: 1px solid #bda0ff26;
    border-radius: 28px;
    background:
      radial-gradient(ellipse at 50% 45%, #322342 0, transparent 65%), #15111d;
    overflow: hidden;
  }
  .joystick-scene::before {
    content: '';
    position: absolute;
    inset: 0;
    opacity: 0.32;
    background-image: radial-gradient(#bda0ff55 1px, transparent 1px);
    background-size: 22px 22px;
    mask-image: linear-gradient(transparent, #000);
  }
  .scene-top,
  .scene-bottom {
    position: absolute;
    left: 26px;
    right: 26px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    font-family: monospace;
    font-size: 11px;
    letter-spacing: 1.5px;
  }
  .scene-top {
    top: 25px;
    color: #c0b2d1;
  }
  .live-label {
    font-size: 10px;
    color: #c6ff4a;
    border: 1px solid #c6ff4a40;
    border-radius: 20px;
    padding: 5px 8px;
    letter-spacing: 1px;
  }
  .scene-bottom {
    bottom: 63px;
    letter-spacing: 1px;
  }
  .direction {
    color: #c6ff4a;
  }
  .coordinates {
    color: #9f8fb2;
    font-size: 10px;
    font-variant-numeric: tabular-nums;
  }
  .scene-halo {
    position: absolute;
    width: 60%;
    aspect-ratio: 1;
    left: 20%;
    top: 20%;
    background: #a777ff;
    filter: blur(75px);
    opacity: 0.12;
    transition: opacity 0.3s;
  }
  .scene-ring {
    position: absolute;
    width: 76%;
    height: 40%;
    top: 36%;
    left: 12%;
    border: 1px solid #b18cfa20;
    border-radius: 50%;
    transform: rotate(-20deg);
  }
  .ring-two {
    transform: rotate(25deg);
    width: 85%;
    left: 7.5%;
  }
  .controller {
    position: absolute;
    width: 90%;
    left: 5%;
    top: 4%;
    filter: drop-shadow(0 24px 20px #0005);
  }
  svg {
    width: 100%;
    overflow: visible;
  }
  .stick {
    transform: translate(calc(var(--jx) * 24px), calc(var(--jy) * 15px))
      rotate(calc(var(--jx) * 12deg));
    transform-origin: 183px 220px;
    transition: transform 0.5s cubic-bezier(0.2, 1.8, 0.4, 1);
  }
  .dragging .stick {
    transition: transform 55ms linear;
  }
  .stick-control {
    position: absolute;
    left: 21%;
    top: 12%;
    width: 40%;
    height: 40%;
    background: transparent;
    padding: 0;
    border-radius: 50%;
    cursor: grab;
    touch-action: none;
    -webkit-tap-highlight-color: transparent;
  }
  .stick-control:active {
    cursor: grabbing;
  }
  .fire-control {
    position: absolute;
    width: 16%;
    height: 14%;
    top: 44%;
    left: 60%;
    background: transparent;
    border-radius: 50%;
    padding: 0;
    -webkit-tap-highlight-color: transparent;
  }
  .stick-control:hover,
  .fire-control:hover {
    filter: none;
  }
  .action-cap {
    transition: transform 0.12s;
  }
  .fired .action-cap {
    transform: translateY(6px);
  }
  .fired .scene-halo {
    opacity: 0.4;
  }
  .joystick-help {
    position: absolute;
    bottom: 24px;
    left: 0;
    width: 100%;
    margin: 0;
    text-align: center;
    font-size: 12px;
    color: #b5a7c5;
  }
  .joystick-help span {
    color: #e1d5ef;
  }
  .burst {
    position: absolute;
    left: 69%;
    top: 49%;
    pointer-events: none;
  }
  .burst i {
    position: absolute;
    width: 5px;
    height: 5px;
    background: #c6ff4a;
    border-radius: 1px;
    opacity: 0;
    --angle: 0deg;
  }
  .burst i:nth-child(2) {
    --angle: 60deg;
  }
  .burst i:nth-child(3) {
    --angle: 120deg;
  }
  .burst i:nth-child(4) {
    --angle: 180deg;
  }
  .burst i:nth-child(5) {
    --angle: 240deg;
  }
  .burst i:nth-child(6) {
    --angle: 300deg;
  }
  @media (prefers-reduced-motion: no-preference) {
    .controller {
      animation: controller-arrive 1s cubic-bezier(0.2, 0.7, 0.3, 1) both;
    }
    .scene-ring {
      animation: orbit-breathe 6s ease-in-out infinite alternate;
    }
    .ring-two {
      animation-delay: -3s;
    }
    .fired .burst i {
      animation: spark 0.6s ease-out both;
    }
    @keyframes spark {
      0% {
        opacity: 1;
        transform: rotate(var(--angle)) translateX(15px);
      }
      100% {
        opacity: 0;
        transform: rotate(var(--angle)) translateX(90px) rotate(140deg);
      }
    }
    @keyframes controller-arrive {
      from {
        opacity: 0;
        transform: translateY(28px) rotate(-6deg);
      }
      to {
        opacity: 1;
        transform: translateY(0) rotate(0);
      }
    }
    @keyframes orbit-breathe {
      to {
        opacity: 0.3;
        translate: 0 -8px;
      }
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .stick,
    .action-cap,
    .scene-halo {
      transition: none;
    }
  }
  @media (max-width: 900px) {
    .joystick-scene {
      min-height: 330px;
    }
    .scene-top,
    .scene-bottom {
      left: 20px;
      right: 20px;
      font-size: 10px;
    }
  }
  @media (max-width: 680px) {
    .joystick-scene {
      min-height: 340px;
      max-width: 500px;
      margin-inline: auto;
    }
  }
</style>
