(() => {
  'use strict';
  let active = false;
  let paused = false;
  let lean=0, gustSpeed=0, driftOffset=0;
  const blocked = () => active || paused;
  let heavy = false;
  let ui = null;
  const random = (a, b) => a + Math.random() * (b - a);

  const styles = `
    :host {
      all: initial; position: fixed; inset: 0; overflow: hidden;
      z-index: var(--christmas-weather-z, 5); pointer-events: none;
      user-select: none; -webkit-user-select: none;
    }
    canvas { position: absolute; top: 0; left: 0; pointer-events: none; will-change: transform }
    .lanes { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none }
    [hidden] { display: none !important }
    button {
      box-sizing: border-box; display: grid; place-items: center; cursor: pointer;
      border: 0; background: transparent; padding: 0; -webkit-tap-highlight-color: transparent;
      touch-action: manipulation; pointer-events: auto; border-radius: 50%;
    }
    button:focus-visible { outline: 2px solid #ffe39d; outline-offset: 3px }
    .bag {
      position: absolute; top: 0; left: 0; will-change: transform;
      width: var(--size); aspect-ratio: 1;
    }
    .bag svg {
      width: 89%; height: 89%; overflow: visible; transition: transform .18s;
      filter: drop-shadow(0 3px 4px #30080366) drop-shadow(0 0 7px #ffb34b45);
    }
    .bag.gold svg {
      width: 100%; height: 100%;
      filter: drop-shadow(0 1px 3px #8948128a) drop-shadow(0 0 9px #ffcb4eac);
    }
    .bag.gold stop:nth-child(1) { stop-color: #fffbd1 }
    .bag.gold stop:nth-child(2) { stop-color: #ffd657 }
    .bag.gold stop:nth-child(3) { stop-color: #e99912 }
    .bag.gold stop:nth-child(4) { stop-color: #a5480a }
    .bag.gold g:first-of-type { stroke: #fff4a3; stroke-width: 2 }
    .bag.gold g:nth-of-type(2) { stroke: #af351a }
    .bag.gold rect { fill: #bc2717; stroke: #fff0a0; stroke-width: 1.6 }
    .bag.gold text, .bag.gold g:nth-of-type(3) path { fill: #fff7b4 }
    .bag.gold svg > path:first-of-type { fill: #bf690c }
    .bag.gold svg > path:nth-of-type(2) { stroke: #fff7b4 }
    .bag.gold::before {
      content: ""; position: absolute; inset: -33%; pointer-events: none;
      background: radial-gradient(circle, #ffd57244 10%, #ffbc3215 47%, transparent 68%);
    }
    .bag:focus-visible svg { transform: scale(1.14) }
    @media (hover:hover) { .bag:hover svg { transform: scale(1.14) } }
    .bag:active svg { transform: scale(.92) }
    dialog {
      color: #8e181f; background: radial-gradient(ellipse at top, #fffef5, #fff4d8 70%, #edd4a2);
      border: 1px solid #ffe5aa; border-radius: 6px; padding: 0; margin: auto;
      width: min(350px, 83vw); pointer-events: auto; overflow: visible; line-height: 1;
      box-shadow: 0 15px 70px #15070666, inset 0 0 16px #c1873224; text-align: center;
    }
    dialog[open] { animation: unseal .38s cubic-bezier(.2,.88,.33,1.12) }
    dialog::backdrop { background: #100c0b57; pointer-events: auto }
    @keyframes unseal {
      from { transform: translateY(16px) rotate(-4deg) scale(.78); opacity: 0 }
      to { transform: translateY(0) rotate(0) scale(1); opacity: 1 }
    }
    article {
      margin: 8px; border: 1px solid #c2954e; padding: 22px 0 26px;
      outline: 1px solid #c2954e66; outline-offset: -4px;
    }
    h2 {
      margin: 12px 0 15px; font: bold clamp(30px, 9vw, 42px)/1.2 "STKaiti","KaiTi","Songti SC","SimSun",serif;
      letter-spacing: .18em; text-indent: .18em;
    }
    .wish {
      font: 500 clamp(15px, 4vw, 18px)/1.6 "KaiTi", "STKaiti", "SimSun", serif;
      margin: 0 12px 14px; letter-spacing: .05em; color: #73371e;
    }
    .replay {
      border: 1px solid #cc9957; border-radius: 25px; color: #8e311a;
      margin: 14px auto 0; padding: 8px 14px; font: 14px/1.1 "Microsoft YaHei",sans-serif;
    }
    .replay:hover { background: #ffdf935e }
    .replay:focus-visible { outline-color: #ae6f29 }
    .sprig { width: 94px; height: 32px }
    .rule {
      display: flex; gap: 12px; align-items: center; justify-content: center;
      font: normal 15px/1 serif; color: #b27c30;
    }
    .rule::before, .rule::after {
      content: ""; width: 48px; height: 1px; background: linear-gradient(90deg, transparent, #b27c30)
    }
    .rule::after { transform: rotate(180deg) }
    .close { position: absolute; right: 10px; top: 10px; width: 42px; height: 42px; color: #8e4434 }
    .close:focus-visible { outline-color: #8e4434; outline-offset: -5px }
    @media (prefers-reduced-motion: reduce) {
      dialog[open] { animation: none }
      .bag svg { transition: none }
    }
  `;

  // Each pouch has its own gradient IDs so that either lane can be hidden independently.
  function pouch(id) {
    return `<svg aria-hidden="true" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="silk${id}" cx=".35" cy=".28" r=".76">
          <stop stop-color="#ff7651"/><stop offset=".46" stop-color="#eb3028"/>
          <stop offset=".84" stop-color="#b10b1d"/><stop offset="1" stop-color="#750a1b"/>
        </radialGradient>
        <linearGradient id="gold${id}" x2=".32" y2="1">
          <stop stop-color="#fff8bc"/><stop offset=".42" stop-color="#ffd471"/>
          <stop offset=".75" stop-color="#e99b34"/><stop offset="1" stop-color="#ffdc83"/>
        </linearGradient>
      </defs>
      <g stroke="#ffcf77" stroke-width="1.4" stroke-linejoin="round" fill="url(#silk${id})">
        <path d="M31 24 20 10 Q24 6 32 9 Q39 1 46 8 Q55 5 60 10 L49 24Z"/>
        <path d="M30 22C25 26 10 37 10 53Q10 75 40 74Q70 75 70 53C70 37 55 26 50 22Z"/>
      </g>
      <path fill="#76051e" opacity=".42" d="m27 10 10 12-5-13m9 12 4-13 3 2m-14 14-12 16 8-15m15 0 13 14-8-14"/>
      <path fill="none" stroke="#ffaf67" stroke-width="1.5" stroke-linecap="round" opacity=".88"
        d="M16 49q-1 7 3 12m43-1q-5 9-17 9"/>
      <g fill="none" stroke="url(#gold${id})" stroke-width="3" stroke-linecap="round">
        <path d="M29 21q11 3 22 0M29 24q11 3 22 0M50 23q18-13 15-3-3 5-15 3 13 0 14 10m-14-10q4 10 2 11"/>
      </g>
      <g fill="url(#gold${id})">
        <circle cx="64" cy="33" r="3"/><circle cx="52" cy="34" r="2.5"/>
        <rect x="26" y="36" width="28" height="28" rx="3" transform="rotate(45 40 50)"/>
        <path d="m7 29 2 6 5 2-5 1-2 6-1-6-5-1 5-2zm64 29 1 5 5 1-5 2-1 5-2-5-4-2 4-1z"/>
      </g>
      <text x="40" y="57.4" text-anchor="middle" font-family="STKaiti,KaiTi,SimSun,serif"
        font-size="19.5" font-weight="bold" fill="#9b081d">福</text>
    </svg>`;
  }

  const greeting = `
    <dialog aria-labelledby="xmas-greeting" aria-describedby="xmas-wish" lang="zh-CN">
      <article>
        <svg class="sprig" aria-hidden="true" viewBox="0 0 94 32">
          <g fill="#245845" stroke="#245845" stroke-linejoin="round">
            <path d="M45 24Q29 5 8 6q9 6 7 11 13-2 14 8 7-5 16-1Z"/>
            <path d="M49 24Q65 5 86 6q-9 6-7 11-13-2-14 8-7-5-16-1Z"/>
          </g>
          <path d="M18 10 47 24 76 10" fill="none" stroke="#d7b363"/>
          <circle cx="47" cy="15" r="6" fill="#e23b2c"/>
          <circle cx="41" cy="23" r="6" fill="#c21d25"/>
          <circle cx="53" cy="23" r="6" fill="#a7121c"/>
          <path d="M46 12h-1m-6 9h1m10 0h1" stroke="#ffc395" stroke-width="2.5" stroke-linecap="round"/>
        </svg>
        <h2 id="xmas-greeting">圣诞快乐</h2>
        <p class="wish" id="xmas-wish"></p>
        <div class="rule" aria-hidden="true">✦</div>
        <button type="button" class="replay" hidden>再听一次</button>
      </article>
      <button type="button" class="close" aria-label="关闭祝福" autofocus>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20">
          <path d="m5 5 10 10M5 15 15 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </button>
    </dialog>`;

  const wishes = [
    '愿你回家的路上，盏盏灯都暖。',
    '愿你在初雪里，遇见想见的人。',
    '愿你的心愿，都有好消息。',
    '愿你今晚好梦，醒来有惊喜。',
    '愿你一抬头，就看见满天星光。',
    '愿平安和好运，陪你走过四季。',
    '愿你和喜欢的人，一起看雪。',
    '愿每一份努力，都结出甜甜的果。',
    '愿你的每个清晨，都有好心情。',
    '愿你惦记的人，也正惦记着你。',
    '愿你有热茶暖手，有知己相伴。',
    '愿新的一年，常有欢笑相随。'
  ];

  function makePlayer(replay) {
    let context, audio, gain, token = 0;
    function stop() {
      token++;
      if (audio) {
        audio.onerror = null;
        audio.pause();
        audio = null;
      }
      if (gain) {
        gain.disconnect();
        gain = null;
      }
    }

    function ring() {
      if (!context) return;
      replay.textContent = '♫  再听一次铃声';
      const start = context.currentTime + .025;
      const out = gain = context.createGain();
      out.gain.value = .14;
      out.connect(context.destination);
      // A short original phrase with a quiet, quickly fading overtone.
      for (const [offset, hz, length] of [
        [0, 392, 1.4], [.24, 523.25, 1.2], [.52, 659.26, 1.4],
        [.95, 587.33, 1.2], [1.26, 783.99, 1.6], [1.78, 523.25, 2.05]
      ]) {
        for (const ratio of [1, 2.014]) {
          const osc = context.createOscillator();
          const env = context.createGain();
          const when = start + offset;
          const tail = ratio === 1 ? length : length * .46;
          osc.frequency.value = hz * ratio;
          env.gain.setValueAtTime(0, when);
          env.gain.linearRampToValueAtTime(ratio === 1 ? .81 : .16, when + .018);
          env.gain.exponentialRampToValueAtTime(.0001, when + tail);
          osc.connect(env).connect(out);
          osc.start(when);
          osc.stop(when + tail + .01);
        }
      }
    }

    function play() {
      stop();
      const current = token;
      const VoiceContext = window.AudioContext || window.webkitAudioContext;
      if (VoiceContext) {
        try {
          context ||= new VoiceContext();
          if (context.state === 'suspended') context.resume().catch(() => {});
        } catch { /* A local recording can still play. */ }
      }
      const file = typeof window.WINTER?.voice === 'string' ? window.WINTER.voice.trim() : '';
      if (!file || /^(?:[a-z][a-z\d+.-]*:|[/\\])/i.test(file)) return ring();
      const fallback = () => {
        if (token !== current) return;
        stop();
        ring();
      };
      try {
        const url = new URL(file, location.href);
        if (url.origin !== location.origin || url.protocol !== location.protocol || url.host !== location.host) return ring();
        replay.textContent = '♫  再听一次语音';
        audio = new Audio();
        audio.onerror = fallback;
        audio.src = url.href;
        audio.play().catch(fallback);
      } catch { fallback(); }
    }
    replay.addEventListener('click', play);
    return { play, stop };
  }

  function snowSprite(soft) {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 48;
    const ctx = sprite.getContext('2d');
    const g = ctx.createRadialGradient(24, 24, 0, 24, 24, 24);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(soft ? .12 : .37, soft ? '#edf7ffbb' : '#fafcffed');
    g.addColorStop(.56, soft ? '#ecf6ff39' : '#f2faff4b');
    g.addColorStop(1, '#d6edff00');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 48, 48);
    return sprite;
  }

  function snowCrystal() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const pen = c.getContext('2d');
    pen.translate(32,32);
    pen.strokeStyle = '#eaf7ff';
    pen.lineWidth = 3.3;
    pen.lineCap = 'round';
    pen.shadowColor = '#9bd3ff';
    pen.shadowBlur = 4;
    pen.beginPath();
    for (let i = 0; i < 6; i++) {
      pen.moveTo(0, 0);
      pen.lineTo(0,-27);
      pen.moveTo(-7,-21);
      pen.lineTo(0,-14);
      pen.lineTo(7,-21);
      pen.rotate(Math.PI / 3);
    }
    pen.stroke();
    return c;
  }

  // Draw each snow plane once. The lower strip repeats the upper strip, so
  // translating by exactly one period is seamless even with fractional DPR.
  function snowPlane(canvas, width, height, near, storm, sprites) {
    const margin = near ? 78 : 48;
    const period = (storm ? 663 : 527) + (near ? 114 : 0);
    const w = width + margin * 2;
    const h = height + period;
    const scale = Math.min(devicePixelRatio || 1, width < 650 ? 1 : 1, 2200 / w, 2350 / h);
    const repeat = Math.max(1, Math.round(period * scale));
    const dpr = repeat / period;
    canvas.width = Math.ceil(w * dpr);
    canvas.height = Math.ceil(h * dpr);
    canvas.style.width = canvas.width / dpr + 'px';
    canvas.style.height = canvas.height / dpr + 'px';
    const c = canvas.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const density = storm ? (near ? 2550 : 900) : (near ? 15700 : 8050);
    const count = Math.min(1820, Math.ceil(w * period / density * (width < 650 ? 1.28 : 1)));
    for (let i = 0; i < count; ++i) {
      const x = random(0, w), y = random(0, period);
      const crystal = near && i % (storm ? 8 : 5) === 0;
      const extent = crystal ? random(12, storm ? 26 : 19)
        : near ? random(6, storm ? 17 : 11) : random(2.6, storm ? 7.8 : 5.8);
      const sprite = crystal ? sprites[2] : sprites[near && i % 3 !== 0 ? 1 : 0];
      c.globalAlpha = near ? random(.5, .94) : random(.32, .76);
      const theta = crystal ? random(0, Math.PI) : 0;
      for (let top = y - period; top < h + extent; top += period) {
        if (top < -extent) continue;
        if (crystal) {
          c.save();
          c.translate(x, top);
          c.rotate(theta);
          c.drawImage(sprite, -extent / 2, -extent / 2, extent, extent);
          c.restore();
        } else c.drawImage(sprite, x, top - extent / 2, extent, extent);
      }
    }
    return { canvas, margin, period, offset: 0, storm, near };
  }

  function startWeather(layer, dialog, nodes) {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const sprites = [snowSprite(false), snowSprite(true), snowCrystal()];
    const canvases = Array.from(layer.querySelectorAll('canvas'));
    const bags = nodes.map((el, id) => ({
      el, id, lane: id % 2, row: Math.floor(id / 2),
      hover: false, pressed: false, focused: false, opened: false, opacity: -1,
      phase: random(0, Math.PI * 2)
    }));
    const lanes = [.055, .208];
    const wish = dialog.querySelector('.wish');
    const replay = dialog.querySelector('.replay');
    const player = makePlayer(replay);
    dialog.addEventListener('close', player.stop);
    let gold = null, gap = 0, previousId = -1;
    function refreshBag(b, special) {
      b.gold = special;
      if (special) gold = b;
      b.el.classList.toggle('gold', special);
      b.el.setAttribute('aria-label', special ? '打开金色福袋，听祝福' : '打开福袋');
      const available = wishes.filter(w => !bags.some(other => other.wish === w));
      b.wish = available[Math.floor(Math.random() * available.length)];
    }
    function recycle(b) {
      if (b === gold) {
        gold = null;
        previousId = b.id;
        gap = 1 + Math.floor(Math.random() * 3);
      }
      refreshBag(b, !gold && b.id !== previousId && --gap <= 0);
      b.opened = false;
      b.opacity = -1;
    }
    const lateral = [.09, .195, .162, .097, .221, .152];
    let width, height, size, top, travel, compact, rows, layers;
    let t = 0, last = 0, intensity = 0;
    const stop = e => e.stopPropagation();
    for (const name of ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','click','dblclick','keydown','keyup']) {
      layer.addEventListener(name, stop);
    }
    for (const b of bags) {
      const el = b.el;
      el.addEventListener('pointerenter', e => { b.hover = e.pointerType === 'mouse'; });
      el.addEventListener('pointerleave', () => { b.hover = b.pressed = false; });
      el.addEventListener('pointerdown', () => { b.pressed = true; });
      el.addEventListener('pointerup', () => { b.pressed = false; });
      el.addEventListener('pointercancel', () => { b.pressed = b.hover = false; });
      el.addEventListener('focus', () => { b.focused = el.matches(':focus-visible'); });
      el.addEventListener('blur', () => { b.focused = false; });
      el.addEventListener('click', () => {
        if (blocked() || dialog.open || b.opened || b.el.hidden) return;
        b.opened = true;
        b.pressed = b.hover = b.focused = false;
        el.style.visibility = 'hidden';
        wish.textContent = b.wish;
        replay.hidden = !b.gold;
        dialog.classList.toggle('gold', b.gold);
        dialog.showModal();
        if (b.gold) player.play();
      });
    }
    dialog.querySelector('.close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      if (e.target === dialog) dialog.close();
    });

    function resize() {
      width = innerWidth;
      height = innerHeight;
      compact = width < 720 || height < 430;
      const previousRows = rows;
      rows = compact ? 2 : 3;
      if (previousRows !== rows) {
        gold = null;
        const firstGold = Math.random() < .5 ? 1 : 2;
        for (const b of bags) {
          b.lastPos = undefined;
          refreshBag(b, b.id === firstGold);
        }
      }
      size = Math.min(73, Math.max(46, Math.min(width, height) * (compact ? .123 : .076)));
      layer.host.style.setProperty('--size', size + 'px');
      top = Math.min(77, height * .14) + size * .32;
      travel = Math.max(1, height - top - size * .4);
      for (const b of bags) {
        b.el.hidden = b.row >= rows;
        b.opened = b.pressed = b.hover = b.focused = false;
        b.opacity = -1;
      }
      layers = canvases.map((canvas, i) => snowPlane(canvas, width, height, i % 2, i > 1, sprites));
    }

    function drawBags(dt) {
      // Keep each side evenly spaced, including after a hover or click.
      for (let lane = 0; lane < 2; lane++) {
        let hold = false;
        for (let j = lane; j < rows * 2; j += 2) {
          const b = bags[j];
          if (!b.opened && (b.hover || b.pressed || b.focused)) hold = true;
        }
        if (!hold) lanes[lane] = (lanes[lane] + dt * (lane ? .074 : .081)) % 1;
        for (let j = lane; j < rows * 2; j += 2) {
          const b = bags[j];
          const pos = (lanes[lane] + b.row / rows) % 1;
          if (pos < b.lastPos) recycle(b);
          b.lastPos = pos;
          if (b.opened || b.pressed || b.hover || b.focused) continue;
          const fade = Math.min(1, pos * 24, (1 - pos) * 22);
          if (fade !== b.opacity) {
            b.el.style.opacity = fade;
            b.el.style.visibility = fade < .08 ? 'hidden' : 'visible';
            b.opacity = fade;
          }
          const wave = Math.sin(t * 1.44 + b.phase);
          const side = compact ? Math.max(size * .57, Math.min(width * .105, 63) + wave * 5)
            : width * lateral[j] + wave * 12;
          const x = (lane ? width - side : side) - size / 2;
          const y = top + travel * pos - size / 2;
          const tilt = Math.round(wave * 70) / 10;
          b.el.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) rotate(' + tilt + 'deg)';
        }
      }
    }

    function tick(now) {
      const dt = (last ? Math.min(.08, Math.max(0, (now - last) / 1000)) : 0) * (motion.matches ? .34 : 1);
      last = now;
      t += dt;
      gustSpeed *= Math.exp(-dt*1.5);
      driftOffset += (Math.max(-1,Math.min(1,lean+gustSpeed))-driftOffset)*(1-Math.exp(-8*dt));
      const next = heavy ? Math.min(1, intensity + dt * 1.65) : Math.max(0, intensity - dt * 2.7);
      for (const p of layers) {
        if (p.storm) {
          if (next !== intensity || p.canvas.hidden !== (next === 0)) {
            p.canvas.hidden = next === 0;
            p.canvas.style.opacity = next;
          }
          if (next === 0) continue;
        }
        const speed = p.storm ? (p.near ? 152 : 77) : (p.near ? 54 : 24) * (1 + next * .5);
        p.offset = (p.offset + speed * dt) % p.period;
        const gust = Math.sin(t * (p.near ? .53 : .38) + (p.storm ? .8 : 0));
        const drift = Math.sin(t * (p.storm ? 1.13 : .87) + p.period);
        const x = p.margin * (-1 + (.25 + next * .08) * gust + .09 * drift + .55 * driftOffset);
        p.canvas.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + (p.offset - p.period).toFixed(2) + 'px,0)';
      }
      intensity = next;
      if (!blocked() && !dialog.open) drawBags(dt);
    }

    resize();
    let resizeTimer=0;
    window.addEventListener('resize',()=>{
      clearTimeout(resizeTimer);
      resizeTimer=setTimeout(resize,125);
    },{passive:true});
    const resetBags = () => {
      for (const b of bags) {
        b.hover = b.pressed = b.focused = false;
        b.opacity = -1;
      }
    };
    return { tick, resetBags };
  }

  function syncBags() {
    if (!ui || ui.lanes.hidden === blocked()) return;
    ui.lanes.hidden = blocked();
    if (blocked() && ui.dialog.open) ui.dialog.close();
    ui.resetBags();
  }

  function setCameraActive(value) {
    active = Boolean(value);
    syncBags();
  }

  function setPaused(value) {
    paused = Boolean(value);
    syncBags();
  }

  function setHeavy(value) {
    heavy = Boolean(value);
  }

  function frame(now) {
    if (ui) ui.tick(now);
  }

  function mount() {
    if (ui) return;
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', mount, {once: true});
      return;
    }
    const host = document.createElement('div');
    host.id = 'christmas-weather';
    const layer = host.attachShadow({mode: 'open'});
    layer.innerHTML = '<style>' + styles + '</style>' +
      '<canvas aria-hidden="true"></canvas>'.repeat(2) +
      '<canvas aria-hidden="true" hidden></canvas>'.repeat(2) +
      '<div class="lanes" hidden>' + [0, 1, 2, 3, 4, 5].map(id =>
        '<button type="button" class="bag" style="visibility:hidden" aria-label="打开福袋">' +
        pouch(id) + '</button>').join('') + '</div>' + greeting;
    document.body.appendChild(host);
    const dialog = layer.querySelector('dialog');
    const weather = startWeather(layer, dialog, Array.from(layer.querySelectorAll('.bag')));
    ui = { lanes: layer.querySelector('.lanes'), dialog, ...weather };
    setCameraActive(active);
  }

  window.ChristmasWeather = {mount, setCameraActive, setPaused, setHeavy, frame, gust(v){gustSpeed=Math.max(-2,Math.min(2,v))}, tilt(v){lean=v}};
})();


