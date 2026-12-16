(() => {
  'use strict';
  let host;
  const style = `
    :host { all: initial; }
    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    [hidden] { display:none !important; }
    dialog {
      position: fixed; inset: 0; padding: 0; margin: 0; border: 0;
      width: 100%; height: 100%; height: 100dvh; max-width: none; max-height: none;
      color: #fff; background: #040e22; font: 15px/1.5 "PingFang SC","Microsoft YaHei",sans-serif;
      overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none;
    }
    dialog::backdrop { background: #040e22; }
    .sky {
      position: absolute; inset: 0; overflow: hidden;
      background:
        radial-gradient(ellipse at 50% 95%, #74bcdd6e, transparent 54%),
        radial-gradient(ellipse at 18% 33%, #507ba128, transparent 48%),
        linear-gradient(#030e27, #103565 58%, #275e86);
    }
    .hills { position:absolute; bottom:0; width:100%; height:36%; left: 0; }
    .sky, .field, .reward { position:absolute; inset:0; }
    .moon {
      position:absolute; right:12%; top:21%; width:clamp(36px,9vmin,80px); aspect-ratio:1;
      border-radius:50%; box-shadow:inset -10px -7px 0 2px #ffedbc;
      transform:rotate(21deg); filter:drop-shadow(0 0 12px #f9eab58c);
    }
    .snow { position:absolute; top:-100%; left:-6%; width:112%; height:200%; will-change:transform; }
    .field { overflow:hidden; cursor:ew-resize; touch-action:none; }
    .bag,.stocking {
      position:absolute; top:0; left:0; pointer-events:none; transform-origin:50% 48%; will-change:transform;
    }
    .bag { width:var(--bag); height:var(--bag); }
    .stocking { width:var(--sock); height:var(--sock); }
    .bag svg, .stocking svg { display:block; width:100%; height:100%; overflow:visible; }
    .stocking svg { filter:drop-shadow(0 5px 5px #0b21444a); transform-origin:50% 28%; }
    .bag svg { filter:drop-shadow(0 3px 4px #10193288); }
    .spark { position:absolute; top:0; left:0; pointer-events:none; width:8px; height:8px; background:#fff8bc; clip-path:polygon(50% 0,63% 36%,100% 50%,63% 64%,50% 100%,37% 64%,0 50%,37% 36%); }
    header {
      position:absolute; left:0; right:0; top:env(safe-area-inset-top); padding:18px max(18px,env(safe-area-inset-right)) 8px max(21px,env(safe-area-inset-left));
      display:flex; align-items:center; gap:16px; background:linear-gradient(#03112ae8, transparent); pointer-events:none;
    }
    h1 { margin:0; font:600 clamp(20px, 5.6vw, 26px)/1.25 "Kaiti SC","KaiTi","Songti SC",serif; letter-spacing:.12em; color:#fff4d8; }
    .counter { display:flex; gap:8px; align-items:center; margin-left:auto; font:600 17px/1.2 Georgia, serif; color:#fff2c9; }
    .counter small { color:#e1eaffb5; font-size:15px; }
    .stars { display:flex; gap:4px; }
    .stars b { color:#ffffff3b; font-size:17px; }
    .stars b.on { color:#ffdc7d; text-shadow:0 0 9px #ffc355bf; }
    button { border:0; font:inherit; cursor:pointer; color:inherit; border-radius:32px; min-height:44px; min-width:44px; pointer-events:auto; }
    button:focus-visible { outline:2px solid #ffc973; outline-offset:3px; }
    .quit { display:grid; place-items:center; background:#e6f1ff12; border:1px solid #c4dff83b; }
    .hint { position:absolute; pointer-events:none; left:0; right:0; text-align:center; margin:0; top:calc(77px + env(safe-area-inset-top)); color:#c9e3fb; font-size:clamp(12px,3.4vw,15px); letter-spacing:.06em; text-shadow:0 1px 4px #081432; }
    .reward { display:grid; place-items:center; padding:18px; background:#031126a8; overflow:auto; }
    .letter { width:min(356px,100%); text-align:center; background:radial-gradient(ellipse at top,#fffef6,#fff3d9); border-radius:14px; border:1px solid #ffd684; outline:1px solid #d3a55b; outline-offset:-9px; padding:30px 20px 27px; color:#8e2824; box-shadow:0 16px 68px #0005; }
    .ribbon { width:80px; height:43px; }
    .kicker { font-size:13px; letter-spacing:.19em; color:#97641c; }
    h2 { font:700 32px/1.25 "Kaiti SC","KaiTi",serif; margin:12px 0; letter-spacing:.14em; text-indent:.14em; }
    .letter p { margin:0 0 22px; color:#773927; line-height:1.85; font-size:16px; }
    .actions { display:flex; justify-content:center; gap:8px; }
    .actions button { min-width:104px; border:1px solid #ae483541; background:transparent; }
    .actions .again { background:linear-gradient(#d44934,#9e231d); color:#fff9d9; }
    .safe { position:absolute; bottom:env(safe-area-inset-bottom); visibility:hidden; }
    @media (max-width:360px) { .stars { gap:1px; } .stars b { font-size:14px; } header { gap:9px; } }
    @media (max-height:465px) {
      header { padding-block:6px; }
      .hint { top:calc(52px + env(safe-area-inset-top)); font-size:12px; }
      .ribbon { display:none; } .letter { padding:20px; } .letter p { margin-bottom:10px; } h2 { margin:8px 0; }
    }
    @media (prefers-reduced-motion:no-preference) {
      .letter { animation:present .35s ease-out; }
      @keyframes present { from { transform:translateY(20px) scale(.9); opacity:0; } }
    }
  `;

  function pouch(id) {
    return `<div class="bag" aria-hidden="true"><svg viewBox="0 0 80 80">
      <defs>
        <radialGradient id="silk${id}" cx=".35" cy=".3" r=".75">
          <stop stop-color="#ff8260"/><stop offset=".53" stop-color="#eb302d"/><stop offset="1" stop-color="#9b0c29"/>
        </radialGradient>
        <linearGradient id="gold${id}" x2=".4" y2="1"><stop stop-color="#fff7b3"/><stop offset="1" stop-color="#ffb83d"/></linearGradient>
      </defs>
      <g stroke="#ffd174" stroke-width="1.55" stroke-linejoin="round" fill="url(#silk${id})">
        <path d="M31 22 21 9Q27 4 32 7Q39 0 46 7Q52 4 60 9L49 22Z"/>
        <path d="M29 23C19 30 7 43 8 55Q9 75 40 75Q71 75 72 55C73 44 61 30 51 23Z"/>
      </g>
      <path d="m28 9 9 13-4-13m8 12 4-13 3 2m-14 14-12 16 7-15m16 0 13 14-8-14" fill="#850718" opacity=".52"/>
      <path fill="none" stroke="#ffb269" stroke-width="1.8" stroke-linecap="round" d="M15 49q-2 7 3 12m45-1q-4 8-17 9"/>
      <path d="M28 21q12 3 24 0M28 24q12 3 24 0M51 23q17-14 15-4-3 6-15 4 13 0 14 10m-14-10q4 10 2 11"
        fill="none" stroke="url(#gold${id})" stroke-width="3.2" stroke-linecap="round"/>
      <g fill="url(#gold${id})">
        <circle cx="65" cy="33" r="3"/><circle cx="53" cy="34" r="2.5"/>
        <rect x="25" y="35" width="30" height="30" rx="4" transform="rotate(45 40 50)"/>
      </g>
      <text x="40" y="58" text-anchor="middle" font-family="KaiTi,SimSun,serif" font-size="22" font-weight="bold" fill="#9a101d">福</text>
    </svg></div>`;
  }

  const sock = `<div class="stocking" aria-hidden="true">
    <svg viewBox="0 0 120 120">
      <defs>
        <linearGradient id="wool"><stop stop-color="#a70e2a"/><stop offset=".46" stop-color="#f1464c"/><stop offset="1" stop-color="#bc102d"/></linearGradient>
        <linearGradient id="fleece" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".55" stop-color="#fffaf0"/><stop offset="1" stop-color="#d1dded"/></linearGradient>
        <pattern id="knit" width="6" height="7" patternUnits="userSpaceOnUse"><path d="m1 1 2 3 2-3" fill="none" stroke="#fff" stroke-width="1" opacity=".15"/></pattern>
        <path id="boot" d="M27 24H91V66C113 67 122 89 109 103C97 117 75 111 54 109C34 108 22 99 24 80Z"/>
      </defs>
      <path d="M28 29C-2 3 30-8 31 20" stroke="#ef4958" fill="none" stroke-width="6" stroke-linecap="round"/>
      <use href="#boot" fill="url(#wool)" stroke="#800c20" stroke-width="1.4"/>
      <use href="#boot" fill="url(#knit)"/>
      <path d="M24 78Q48 79 45 107Q20 103 24 78M91 66C113 67 122 89 109 103Q100 112 85 111Q75 85 91 66" fill="url(#fleece)"/>
      <g fill="none" stroke="#fff2ce" stroke-width="2.4" stroke-linecap="round">
        <path d="M58 42V76M43 50 73 68M43 68 73 50M53 46 58 51 63 46M53 72 58 67 63 72M44 56 51 55 49 48M67 70 65 63 72 62M44 62 51 63 49 70M67 48 65 55 72 56"/>
        <path d="M30 43h54M30 77h54" stroke-dasharray="3 6"/>
      </g>
      <path d="M19 14Q21 6 32 8H87Q102 7 101 20V30Q101 38 89 37Q82 42 74 37Q66 42 58 37Q49 42 42 37Q34 42 27 37Q18 37 18 28Z" fill="url(#fleece)"/>
      <ellipse cx="60" cy="14" rx="34" ry="5.5" fill="#81192c" stroke="#fff" stroke-width="2"/>
      <path d="M84 26Q75 16 65 19L72 24 72 29 79 26Z M84 26Q91 14 100 17L95 22 96 27 89 25Z" fill="#126750"/>
      <g fill="#cd1c31"><circle cx="81" cy="27" r="4"/><circle cx="86" cy="23" r="3.8"/><circle cx="88" cy="29" r="3.5"/></g>
    </svg>
  </div>`;

  const markup = `<style>${style}</style><dialog id="catchGame" aria-labelledby="gameTitle" aria-describedby="gameHint" lang="zh-CN">
    <div class="sky" aria-hidden="true"><div class="moon"></div>
      <svg viewBox="0 0 640 220" preserveAspectRatio="none" class="hills">
        <path d="M0 40 Q128 70 229 121 T640 55V220H0Z" fill="#577fa0"/>
        <path d="M0 113Q102 75 301 146T640 84V220H0Z" fill="#9fbcd6"/>
        <path d="M0 128Q97 100 323 156T640 125V220H0Z" fill="#d7eafe"/>
        <path d="M0 185Q210 198 380 177T640 165V220H0Z" fill="#f5faff"/>
      </svg><canvas class="snow"></canvas><canvas class="snow"></canvas>
    </div>
    <div class="field">${[0,1,2,3].map(pouch).join('')}${sock}</div>
    <header><h1 id="gameTitle">接福袋</h1>
      <div class="counter"><span class="stars" aria-hidden="true">${'<b>★</b>'.repeat(5)}</span>
        <output id="score" aria-live="polite">0</output><small>/ 5</small>
      </div>
      <button type="button" class="quit" aria-label="关闭游戏" autofocus>
        <svg width="21" height="21" viewBox="0 0 24 24"><path d="M5 5 19 19M5 19 19 5" stroke="currentColor" stroke-linecap="round" stroke-width="1.7"/></svg>
      </button>
    </header>
    <p class="hint" id="gameHint">点按或拖动圣诞袜，接满 5 个福袋拆祝福</p>
    <div class="safe"></div>
    <div class="reward" hidden>
      <article class="letter" role="status">
        <svg viewBox="0 0 96 52" class="ribbon" aria-hidden="true">
          <path d="M47 26C-2-28-6 46 42 30L22 48 37 45 43 51 48 30 56 51 62 45 77 48 54 30C100 46 96-28 47 26" fill="#bb2731"/>
          <path d="M42 28Q13 10 13 21T42 28M54 28Q83 10 83 21T54 28" fill="#7a1522"/>
          <circle cx="48" cy="27" r="8" fill="#edac48"/>
        </svg>
        <div class="kicker">✦　五福集齐　✦</div>
        <h2>圣诞快乐</h2>
        <p>愿你许下的五个心愿，<br>都在来年的春天悄悄发芽。</p>
        <div class="actions"><button type="button" class="done">关闭</button><button type="button" class="again">再来一次</button></div>
      </article>
    </div>
  </dialog>`;

  function open(onClose) {
    if (host?.isConnected) return;
    host = document.createElement('div');
    host.id = 'catch-snow';
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = markup;
    document.body.appendChild(host);
    const get = s => root.querySelector(s);
    const dialog = get('dialog'), field = get('.field'), reward = get('.reward');
    const sockNode = get('.stocking'), score = get('#score');
    const stars = [...root.querySelectorAll('.stars b')];
    const bags = [...root.querySelectorAll('.bag')].map(el => ({el}));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp = (n, a, b) => Math.max(a, Math.min(b,n));
    const listen = new AbortController();
    let w, h, sockSize, bagSize, cuffY, edge, last, nextFrame, pointer = null;
    let played = 0, count = 0, center = .5, dir = 0, nextLane = .5;
    let finished = false;

    function setupSnow(c, near) {
      const ctx = c.getContext('2d');
      const scale = Math.min(devicePixelRatio || 1, 1.6, 1850 / Math.max(w,h));
      c.width = Math.ceil(w * 1.12 * scale);
      c.height = Math.ceil(h * scale) * 2;
      const n = Math.min(300, Math.max(32, Math.round(w * h / (near ? 10300 : 4550))));
      for (let i = 0; i < n; i++) {
        const x = Math.random() * c.width, y = Math.random() * c.height / 2;
        const radius = (.6 + 1.2 * Math.random()) * scale * (near ? 1.67 : .83);
        ctx.fillStyle = 'rgba(245,252,255,' + (.24 + .65 * Math.random()) + ')';
        for (let k = -1; k <= 2; k++) {
          const row = y + k * c.height / 2;
          if (row < -radius || row > c.height + radius) continue;
          ctx.beginPath();
          ctx.arc(x, row, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      c.getAnimations().forEach(a => a.cancel());
      c.animate([{transform:'translate3d(0,0,0)'}, {transform:'translate3d('+(near ? 4 : -3)+'%,25%,0)'}, {transform:'translate3d(0,50%,0)'}],
        {duration:Math.max(5000, h * (near ? 12 : 25)) * (reduced ? 2 : 1), iterations:Infinity});
    }
    function resize(){
      w = field.clientWidth;
      h = field.clientHeight;
      const unit = Math.min(w, h);
      sockSize = clamp(unit * .24, 68, 128);
      bagSize = clamp(unit * .147, 39, 76);
      cuffY = h - sockSize * .88 - 12 - (parseFloat(getComputedStyle(get('.safe')).bottom) || 0);
      edge = sockSize * .5;
      field.style.setProperty('--sock',sockSize+'px');
      field.style.setProperty('--bag',bagSize+'px');
      root.querySelectorAll('.snow').forEach((c,i) => setupSnow(c, i === 1));
    }

    function assign(b, initial = false) {
      let x = .12 + Math.random() * .76;
      if (Math.abs(x - nextLane) < .14) x = nextLane < .5 ? .68 + Math.random() * .2 : .12 + Math.random() * .2;
      nextLane = b.u = initial ? .5 : x;
      b.wobble = Math.random() * 6.28;
      b.caught = false;
    }

    function reset() {
      reward.hidden = true;
      get('.quit').focus({preventScroll:true});
      played = count = dir = last = 0;
      center = .5;
      score.textContent = '0';
      stars.forEach(el => el.classList.remove('on'));
      for (let i = 0; i < bags.length; i++) {
        assign(bags[i], i === 0);
        bags[i].progress = .24 - i * .32;
        bags[i].el.hidden = true;
      }
      nextFrame = requestAnimationFrame(frame);
    }
    function collect(b, x) {
      b.caught = true;
      b.el.hidden = true;
      stars[count++].classList.add('on');
      score.textContent = String(count);
      if (!reduced) {
        sockNode.firstElementChild.animate([{transform:'scale(1)'},{transform:'scale(1.14,.91)'},{transform:'scale(1)'}],{duration:310});
        for (let i = 0; i < 10; i++) {
          const spark = document.createElement('i');
          spark.className = 'spark';
          field.appendChild(spark);
          const theta = (i + .5) * Math.PI / 10;
          const d = sockSize * (.4 + .5 * Math.random());
          const tr = 'translate('+(x - 4)+'px,'+(cuffY - 8)+'px)';
          const anim = spark.animate([
            {transform:tr + ' scale(1.5)',opacity:1},
            {transform:tr + ' translate('+(Math.cos(theta)*d)+'px,'+(-Math.sin(theta)*d)+'px) scale(.4)',opacity:0}
          ],{duration:500,easing:'ease-out'});
          anim.onfinish = () => spark.remove();
        }
      }
      if (count === 5) {
        pointer = null;
        dir = 0;
        reward.hidden = false;
        get('.again').focus({preventScroll:true});
      }
    }
    function frame(now) {
      if (finished || !dialog.open || count === 5) return;
      const dt = last ? clamp((now - last) / 1000, 0, .067) : 0;
      last = now;
      played += dt;
      center = clamp(center + dir * dt * .8, edge / w, 1 - edge / w);
      const cx = center * w;
      sockNode.style.transform = 'translate3d('+(cx - edge)+'px,'+(cuffY - sockSize * .12)+'px,0)';
      const flight = Math.max(2.8, 3.36 - count * .1);
      for (const b of bags) {
        b.progress += dt / flight;
        if (b.progress >= 1.22) {
          b.progress -= 1.28;
          b.el.hidden = true;
          assign(b);
        }
        if (b.caught || b.progress < 0) continue;
        const phase = b.wobble + played * 1.98;
        const x = clamp(b.u * w + Math.sin(phase) * bagSize * .22, edge, w - edge);
        const y = (cuffY + bagSize * .75) * b.progress - bagSize * .75;
        const half = bagSize / 2;
        if (b.el.hidden) b.el.hidden = false;
        b.el.style.transform = 'translate3d('+(x - half)+'px,'+(y - half)+'px,0) rotate('+(8*Math.sin(phase))+ 'deg)';
        if (y + half * .7 >= cuffY && y < cuffY + half * .72 && Math.abs(x - cx) <= sockSize * .32 + half * .58) {
          collect(b, x);
          if (count === 5) return;
        }
      }
      nextFrame = requestAnimationFrame(frame);
    }

    function move(e) {
      center = clamp(e.clientX, edge, w - edge) / w;
      dir = 0;
    }
    field.addEventListener('pointerdown', e => {
      if (pointer !== null || e.button !== 0 || count === 5) return;
      pointer = e.pointerId;
      field.setPointerCapture(pointer);
      move(e);
    });
    field.addEventListener('pointermove', e => { if (e.pointerId === pointer) move(e); });
    for (const type of ['pointerup','pointercancel','lostpointercapture']) {
      field.addEventListener(type, e => { if (pointer === e.pointerId) pointer = null; });
    }
    for (const type of ['pointerdown','pointermove','pointerup','pointercancel','click','touchstart','touchmove','touchend','keydown','keyup']) {
      dialog.addEventListener(type, e => e.stopPropagation());
    }
    dialog.addEventListener('keydown', e => {
      if (count === 5 || e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        dir = e.key === 'ArrowLeft' ? -1 : 1;
        if (!e.repeat) center += .035 * dir;
      }
    });
    dialog.addEventListener('keyup', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') dir = 0; });
    get('.again').addEventListener('click', reset);
    get('.quit').addEventListener('click', () => dialog.close());
    get('.done').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      finished = true;
      cancelAnimationFrame(nextFrame);
      listen.abort();
      host.remove();
      host = null;
      if (typeof onClose === 'function') onClose();
    }, {once:true});
    window.addEventListener('resize', resize, {signal:listen.signal,passive:true});
    window.addEventListener('blur', () => { pointer = null; dir = 0; }, {signal:listen.signal});
    dialog.showModal();
    resize();
    reset();
  }
  window.CatchSnow = {open};
})();
