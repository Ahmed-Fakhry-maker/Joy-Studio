<script lang="ts">
  import { onMount } from "svelte";

  let x = $state(0);
  let y = $state(0);
  let dragging = $state(false);
  let hovering = $state(false);
  let actionHovering = $state(false);
  let fired = $state(false);
  type GripControl = "boost" | "shield" | "mode" | "trigger";
  let activeGrip = $state<GripControl | null>(null);
  let shield = $state(false);
  let precision = $state(false);
  let gripMessage = $state("");
  let gripTimer: ReturnType<typeof setTimeout>;
  function activateGrip(control: GripControl) {
    played = true;
    activeGrip = control;
    if (control === "shield") shield = !shield;
    if (control === "mode") precision = !precision;
    gripMessage =
      control === "boost"
        ? "BOOST!"
        : control === "trigger"
          ? "TRIGGER FIRED!"
          : control === "shield"
            ? shield
              ? "SHIELD ON"
              : "SHIELD OFF"
            : precision
              ? "PRECISION MODE"
              : "ARCADE MODE";
    clearTimeout(gripTimer);
    gripTimer = setTimeout(() => {
      activeGrip = null;
      gripMessage = "";
    }, 850);
  }
  let played = $state(false);
  let pad: HTMLButtonElement;
  let timer: ReturnType<typeof setTimeout>;
  const keys = new Set<string>();
  const direction = $derived(
    Math.abs(x) + Math.abs(y) < 0.1
      ? "READY TO PLAY"
      : `${y < -0.25 ? "UP" : y > 0.25 ? "DOWN" : ""} ${x < -0.25 ? "LEFT" : x > 0.25 ? "RIGHT" : ""}`.trim(),
  );

  function move(event: PointerEvent) {
    const rect = pad.getBoundingClientRect();
    const dx =
      (event.clientX - rect.left - rect.width / 2) / (rect.width * 0.32);
    const dy =
      (event.clientY - rect.top - rect.height / 2) / (rect.height * 0.32);
    const length = Math.max(1, Math.hypot(dx, dy));
    const sensitivity = precision ? 0.45 : 1;
    x = (dx / length) * sensitivity;
    y = (dy / length) * sensitivity;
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
      ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)
    ) {
      event.preventDefault();
      keys.add(event.key);
      x = Number(keys.has("ArrowRight")) - Number(keys.has("ArrowLeft"));
      y = Number(keys.has("ArrowDown")) - Number(keys.has("ArrowUp"));
      const length = Math.max(1, Math.hypot(x, y));
      x = (x / length) * (precision ? 0.45 : 1);
      y = (y / length) * (precision ? 0.45 : 1);
    }
  }
  function keyup(event: KeyboardEvent) {
    keys.delete(event.key);
    x = Number(keys.has("ArrowRight")) - Number(keys.has("ArrowLeft"));
    y = Number(keys.has("ArrowDown")) - Number(keys.has("ArrowUp"));
    const length = Math.max(1, Math.hypot(x, y));
    x = (x / length) * (precision ? 0.45 : 1);
    y = (y / length) * (precision ? 0.45 : 1);
  }
  onMount(() => () => {
    clearTimeout(timer);
    clearTimeout(gripTimer);
  });
</script>

<div
  class="joystick-scene"
  class:actionHovering
  class:hovering
  class:dragging
  class:shield
  class:precision
  class:boosting={activeGrip === "boost"}
  class:triggered={activeGrip === "trigger"}
  class:fired
  style={`--jx:${x};--jy:${y}`}
>
  <div class="scene-top">
    <span>THE JOY STICK</span><span class="live-label">INTERACTIVE</span>
  </div>
  <div class="scene-halo" aria-hidden="true"></div>
  <div class="scene-ring ring-one" aria-hidden="true"></div>
  <div class="scene-ring ring-two" aria-hidden="true"></div>
  <div class="controller">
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
      <ellipse cx="236" cy="322" rx="159" ry="23" fill="#050408" opacity=".5" />
      <!-- Rounded two-piece shell, sharing the grip's purple ceramic finish. -->
      <path
        d="M68 232 Q62 214 87 204 L241 152 Q261 146 284 156
        L385 202 Q406 212 403 235 L391 278 Q386 295 366 302
        L240 345 Q216 353 193 343 L91 298 Q72 290 70 272Z"
        fill="url(#edge)"
        stroke="#9a84b0"
        stroke-width="1.5"
      />
      <path
        d="M80 212 Q84 204 103 198 L242 153 Q261 147 282 156
        L381 200 Q406 212 388 229 Q379 237 360 243 L242 284
        Q219 292 197 282 L92 237 Q66 227 80 212Z"
        fill="url(#deck)"
        stroke="#d9c8f0"
        stroke-width="2"
      />
      <path
        d="M105 213 L246 167 Q261 163 277 170 L369 210
        Q385 218 365 227 L239 271 Q220 278 203 270 L106 229
        Q88 221 105 213Z"
        fill="#292331"
        stroke="#82708e"
        stroke-width="1.5"
      />
      <path
        d="M89 239 L198 287 Q219 296 241 289 L384 239"
        stroke="#e6d9f5"
        stroke-width="2"
        stroke-linecap="round"
        opacity=".55"
      />
      <path
        class="base-light"
        d="M94 278 L193 321 Q215 332 237 324 L377 276"
        stroke="#c6ff4a"
        stroke-width="2"
        stroke-linecap="round"
        opacity=".7"
      />
      <path
        d="M112 264 L177 292 Q183 295 183 303 L182 313
        L110 282Z"
        fill="#292331"
        stroke="#685675"
      />
      <path
        d="M122 274 L129 277 M139 281 L146 284 M156 288 L163 291"
        class="grip-light"
        stroke="#c6ff4a"
        stroke-width="3"
        stroke-linecap="round"
      />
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
      <ellipse
        class="power-ring"
        cx="183"
        cy="224"
        rx="48"
        ry="23"
        stroke="#c6ff4a"
        stroke-width="3"
      />
      <g class="stick">
        <path
          d="M174 215 L174 182 Q183 176 194 182 L194 215 Q184 223 174 215"
          fill="url(#shaft)"
        />
        <!-- Sculpted flight grip, with a flared heel and sloping control head. -->
        <path
          d="M150 191 Q144 187 149 176 L160 137 L158 98
          Q143 91 145 75 L153 53 Q158 40 176 38 L217 43
          Q237 47 237 64 L230 90 Q226 100 214 101
          L204 153 L209 179 Q218 192 202 198 L168 201Z"
          fill="url(#deck)"
          stroke="#d9c8f0"
          stroke-width="2"
        />
        <path
          d="M174 110 Q186 101 211 106 L200 157 L203 180
          Q188 189 163 185 L172 151Z"
          fill="#292331"
          stroke="#685675"
        />
        <path
          d="M176 124 L201 118 M174 137 L198 131 M171 150 L195 144
          M169 163 L195 157 M168 175 L197 170"
          stroke="#82708e"
          stroke-width="2"
          stroke-linecap="round"
          opacity=".6"
        />
        <g class="grip-cap" class:pressed={activeGrip === "trigger"}>
          <path
            d="M157 99 Q145 97 145 110 L142 132 Q149 139 157 130 L163 110Z"
            fill="#c6ff4a"
            stroke="#efffc1"
          />
        </g>
        <path
          d="M153 54 Q162 43 180 46 L218 51 Q231 55 229 66
          L224 83 Q204 96 166 83 Q150 77 153 54Z"
          fill="#ddd0ec"
          stroke="#f3eafa"
        />
        <ellipse cx="185" cy="61" rx="19" ry="12" fill="#3c3049" />
        <g class="grip-cap" class:pressed={activeGrip === "boost"}>
          <path d="M168 55 L168 62 Q185 76 202 62 L202 55" fill="#82a52c" />
          <ellipse
            cx="185"
            cy="55"
            rx="17"
            ry="10"
            fill="#c6ff4a"
            stroke="#efffc1"
            stroke-width="2"
          />
        </g>
        <g class="grip-cap shield-cap" class:pressed={activeGrip === "shield"}>
          <ellipse
            cx="216"
            cy="65"
            rx="8"
            ry="6"
            fill="#b594ee"
            stroke="#fff1"
          />
        </g>
        <g class="grip-cap mode-cap" class:pressed={activeGrip === "mode"}>
          <ellipse
            cx="210"
            cy="81"
            rx="8"
            ry="5"
            fill="#40344e"
            stroke="#9a84b0"
          />
        </g>
        <path
          d="M153 184 Q177 196 204 186"
          stroke="#e6d9f5"
          stroke-width="3"
          stroke-linecap="round"
        />
        <path
          class="grip-light"
          d="M164 94 L177 97"
          stroke="#c6ff4a"
          stroke-width="3"
          stroke-linecap="round"
        />
        {#each [{ id: "boost", x: 166, y: 39, label: "Boost" }, { id: "shield", x: 205, y: 51, label: "Toggle shield" }, { id: "mode", x: 198, y: 77, label: "Toggle precision mode" }, { id: "trigger", x: 133, y: 101, label: "Fire trigger" }] as control}
          <foreignObject
            x={control.x}
            y={control.y}
            width={control.id === "boost" ? 37 : 28}
            height="28"
          >
            <button
              class="grip-control"
              aria-label={control.label}
              aria-pressed={control.id === "shield"
                ? shield
                : control.id === "mode"
                  ? precision
                  : undefined}
              onclick={() => activateGrip(control.id as GripControl)}
            ></button>
          </foreignObject>
        {/each}
      </g>
      <g class="action-housing">
        <ellipse
          cx="323"
          cy="229"
          rx="34"
          ry="20"
          fill="#292331"
          stroke="#9a84b0"
          stroke-width="2"
        />
        <ellipse
          class="action-light"
          cx="323"
          cy="225"
          rx="30"
          ry="17"
          stroke="#c6ff4a"
          stroke-width="2"
        />
      </g>
      <g class="action-cap">
        <path
          d="M297 212 L297 221 Q298 233 321 237
          Q342 236 350 224 L350 214Z"
          fill="url(#edge)"
          stroke="#9a84b0"
        />
        <path
          d="M298 207 Q300 201 313 199 L335 201
          Q348 204 350 212 L348 217 Q340 228 321 229
          Q303 226 297 217Z"
          fill="url(#deck)"
          stroke="#d9c8f0"
          stroke-width="2"
        />
        <path
          d="M306 208 Q318 201 335 207 L340 212
          Q331 222 318 220 L306 216Z"
          fill="#292331"
          stroke="#82708e"
        />
        <path
          d="M310 211 L317 208 M316 215 L323 211 M323 218 L330 214"
          stroke="#82708e"
          stroke-width="1.5"
          stroke-linecap="round"
        />
        <path
          class="action-light"
          d="M315 203 L331 204"
          stroke="#c6ff4a"
          stroke-width="3"
          stroke-linecap="round"
        />
        <path
          d="M303 220 Q321 232 343 219"
          stroke="#e6d9f5"
          stroke-width="1.5"
          stroke-linecap="round"
          opacity=".7"
        />
      </g>
      <path
        d="M278 288 L278 302 M291 284 L291 298 M304 280 L304 294
        M317 275 L317 289 M330 271 L330 285 M343 267 L343 281"
        stroke="#292331"
        stroke-width="4"
        stroke-linecap="round"
      />
      <path
        d="M107 239 L131 249 M252 160 L270 166"
        stroke="#e6d9f5"
        stroke-width="2"
        stroke-linecap="round"
        opacity=".5"
      />
    </svg>
  </div>
  <button
    bind:this={pad}
    class="stick-control"
    aria-label="Joystick. Drag to move, or use arrow keys when focused. Press Enter or Space for a burst."
    aria-describedby="joystick-help"
    onpointerenter={() => (hovering = true)}
    onpointerleave={() => {
      hovering = false;
      if (!dragging) x = y = 0;
    }}
    onpointerdown={(event) => {
      dragging = true;
      pad.setPointerCapture(event.pointerId);
      move(event);
    }}
    onpointermove={(event) => {
      if (dragging) move(event);
      else if (event.pointerType === "mouse") {
        move(event);
        x *= 0.22;
        y *= 0.22;
      }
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
    aria-label="Press flight stick action button"
    onpointerenter={() => (actionHovering = true)}
    onpointerleave={() => (actionHovering = false)}
    onfocus={() => (actionHovering = true)}
    onblur={() => (actionHovering = false)}
    onclick={fire}
  ></button>
  <div class="burst" aria-hidden="true">
    <i></i><i></i><i></i><i></i><i></i><i></i>
  </div>
  <div class="scene-bottom">
    <span class="direction" aria-live="polite">
      {gripMessage || (fired ? "NICE MOVE!" : direction)}
    </span><span class="coordinates" aria-hidden="true">
      X {x.toFixed(1)} / Y {y.toFixed(1)}
    </span>
  </div>
  <p id="joystick-help" class="joystick-help">
    Drag the stick. Try its buttons. <span>
      {played ? "That’s the spirit." : "Find your joy."}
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
    content: "";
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
  .grip-control {
    pointer-events: auto;
    width: 100%;
    height: 100%;
    padding: 0;
    background: transparent;
    border-radius: 8px;
    display: block;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }
  .grip-control:hover,
  .grip-control:active,
  .grip-control:focus-visible {
    background: transparent;
    box-shadow: none;
    outline: none;
    filter: none;
  }
  .stick:has(.grip-control:focus-visible) {
    filter: drop-shadow(0 0 5px #c6ff4a88);
  }
  .grip-cap {
    transition:
      transform 0.12s,
      filter 0.2s;
  }
  .grip-cap.pressed {
    transform: translateY(3px);
    filter: brightness(1.4);
  }
  .shield .shield-cap {
    filter: drop-shadow(0 0 7px #b594ee) brightness(1.4);
  }
  .precision .mode-cap {
    filter: drop-shadow(0 0 5px #c6ff4a) brightness(2);
  }
  .shield .scene-ring {
    border-color: #b594ee88;
  }
  .boosting .power-ring,
  .triggered .power-ring {
    filter: drop-shadow(0 0 12px #c6ff4a);
    opacity: 1;
  }
  .boosting .scene-halo,
  .triggered .scene-halo {
    opacity: 0.5;
  }
  .controller {
    pointer-events: none;
    z-index: 1;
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
  .base-light {
    transition:
      filter 0.25s,
      opacity 0.25s;
  }
  .hovering .base-light,
  .actionHovering .base-light,
  .dragging .base-light,
  .fired .base-light,
  .boosting .base-light,
  .triggered .base-light {
    filter: drop-shadow(0 0 6px #c6ff4a);
    opacity: 1;
  }
  .power-ring,
  .grip-light {
    filter: drop-shadow(0 0 3px #c6ff4a88);
    transition:
      filter 0.25s,
      opacity 0.25s;
    opacity: 0.65;
  }
  .hovering .power-ring,
  .dragging .power-ring,
  .fired .power-ring,
  .hovering .grip-light {
    filter: drop-shadow(0 0 8px #c6ff4a);
    opacity: 1;
  }
  .hovering .scene-halo,
  .dragging .scene-halo {
    opacity: 0.28;
  }
  .dragging .stick {
    transition: transform 55ms linear;
  }
  .stick-control {
    position: absolute;
    left: 21%;
    top: 9%;
    width: 40%;
    height: 43%;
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
  .action-light {
    opacity: 0.65;
    filter: drop-shadow(0 0 3px #c6ff4a66);
    transition:
      opacity 0.2s,
      filter 0.2s;
  }
  .actionHovering .action-light,
  .fired .action-light {
    opacity: 1;
    filter: drop-shadow(0 0 7px #c6ff4a);
  }
  .actionHovering .action-cap {
    transform: translateY(-2px);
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
    .grip-light {
      animation: indicator-breathe 3s ease-in-out infinite alternate;
    }
    @keyframes indicator-breathe {
      to {
        opacity: 1;
        filter: drop-shadow(0 0 6px #c6ff4a);
      }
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
    .grip-cap,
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
