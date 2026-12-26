(function () {
  const { AIMS, TYPES, FIX, SCENES, STEPS, WHITES } = GUIDE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = { masters: [0, 0, 0], faders: Array(10).fill(0), page: null, bank: null, dbo: false, solo: null, pick: 'r18', curtain: false, screen: 'up', panel: false };
  let step = 0, done = STEPS.map(() => false), good = '', held = false, msg = '', hall = null;
  const bank = () => S.page && S.bank ? S.page + S.bank : null;
  const sceneAt = i => SCENES.find(s => s.bank === bank() && s.f === i + 1);
  const active = () => S.faders.map((v, i) => ({ v, s: sceneAt(i) })).filter(x => x.v > .01 && x.s);

  const api = {
    get masters() { return S.masters; }, get faders() { return S.faders; }, get page() { return S.page; }, get bank() { return S.bank; },
    set(o) { Object.assign(S, JSON.parse(JSON.stringify(o))); S.dbo = false; S.solo = null; msg = ''; update(); }
  };

  /* ---------- panels ---------- */
  const fader = (id, label, name, cls) => `<div class="fader ${cls}" id="${id}" role="slider" tabindex="0" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="10" aria-label="${name}"><div class="track"><div class="cap"></div></div><span>${label}</span></div>`;
  $('#p-console').innerHTML = `
    <div class="task"><h2 id="tk-h"></h2><button class="btn" id="tk-b"></button><p id="tk-p" aria-live="polite"></p></div>
    <div class="desk">
      <div class="keys"><div class="grid">
        ${[1, 2, 3].map(n => `<button class="key" id="p${n}" aria-label="Page ${n}">${n}</button>`).join('')}
        <button class="key r" id="dbo" aria-label="DBO, blackout" title="Blackout">DBO</button><button class="key w" id="bA" aria-label="Page A">A</button><button class="key w" id="bB" aria-label="Page B">B</button>
      </div><div class="lcd" id="lcd"></div></div>
      <div class="slots">${fader('m0', 'G', 'Grand master', 'm')}${fader('m1', 'F', 'Fixture master', 'm')}${fader('m2', 'P', 'Playback master', 'm')}<i></i>${S.faders.map((_, i) => fader('f' + i, i + 1, 'Scene fader ' + (i + 1), '')).join('')}</div>
      <div class="cap-l"><span>3 masters</span><span>Scene faders 1 to 10</span></div>
    </div>
    <div class="msg" id="msg" role="status" hidden></div><ol class="list" id="list"></ol>`;

  const BANKS = ['1A', '1B', '2A', '2B'], FILT = { all: 'All', white: 'White', colour: 'Colour', blink: 'Blinking' };
  let filt = 'all';
  $('#p-scenes').innerHTML = `<div class="find"><input id="q" type="search" placeholder="Search, for example rostrum" aria-label="Search scenes">${Object.keys(FILT).map(k => `<button class="chip" data-f="${k}">${FILT[k]}</button>`).join('')}</div><div id="sc"></div>`;
  function drawScenes() {
    const q = $('#q').value.trim().toLowerCase();
    $$('#p-scenes .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.f === filt));
    const hit = SCENES.filter(s => (filt === 'all' || s.kind === filt) && (s.name + ' ' + s.manual).toLowerCase().includes(q));
    const swatch = l => `<i style="background:${/rain/.test(l.fx) ? 'linear-gradient(90deg,red,#fd0,#2d5,#25f,#c2f)' : l.color}"></i>`;
    const tail = hit.length ? (q || filt !== 'all' ? '' : '<h3>Page 3, A and B</h3><p>Empty in the manual.</p>') : '<p>No scene matches. Try another word, or choose All.</p>';
    $('#sc').innerHTML = BANKS.map(b => {
      const r = hit.filter(s => s.bank === b); if (!r.length) return '';
      return `<h3>Page ${b[0]}, ${b[1]}</h3>` + r.map(s => `<div class="scene"><div class="sw">${s.looks.map(swatch).join('')}</div>
        <div><h4>Fader ${s.f}: ${s.name}</h4><p>Manual: ${s.manual}</p>${s.kind === 'blink' ? '<p class="warn">Flashing lights. Ask your teacher first.</p>' : ''}${s.check ? `<p class="flag">To confirm: ${s.check}</p>` : ''}</div>
        <button class="btn" data-try="${SCENES.indexOf(s)}" aria-label="Try ${s.name}">Try it</button></div>`).join('');
    }).join('') + tail;
  }
  $('#p-scenes').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.f) { filt = b.dataset.f; drawScenes(); }
    if (b.dataset.try) tryScene(SCENES[b.dataset.try]);
  });
  function tryScene(s) { api.set({ masters: [1, 1, 1], page: +s.bank[0], bank: s.bank[1], faders: S.faders.map((_, i) => i + 1 === s.f ? 1 : 0) }); }
  $('#q').addEventListener('input', drawScenes);

  const dot = f => `<button class="dot ${f.type}" data-id="${f.id}" aria-label="${f.row}, light ${f.n}, ${TYPES[f.type].name}">${f.n}</button>`;
  const row = r => `<div class="r">${FIX.filter(f => f.row === r).map(dot).join('')}</div>`;
  const count = t => FIX.filter(f => f.type === t).length;
  const typeCard = ([k, t]) => `<div class="type"><img src="${t.photo}" alt=""><div><h4>${t.name}</h4><p>${t.use}</p>
    <dl><dt>How many</dt><dd>${t.where}</dd><dt>Colours</dt><dd>${t.colour}</dd><dt>On the console</dt><dd>${t.pages}</dd></dl>
    <button class="btn" data-type="${k}">Show all ${count(k)} in the hall</button></div></div>`;
  $('#p-lights').innerHTML = `<h2 class="sec">Types of light</h2><p>The hall has 28 lights of 4 types. Each type does a different job.</p>
    ${Object.entries(TYPES).map(typeCard).join('')}
    <h2 class="sec">Warm or cool?</h2><p>Every wall spotlight has two whites. These scenes use all 8 wall spotlights and nothing else. Press Page 2, then B.</p>
    <table class="whites"><thead><tr><th>White</th><th>Fader</th><th>Good for</th><th></th></tr></thead><tbody>${WHITES.map((w, i) => `<tr><th><i style="background:${w.color}"></i>${w.name}<small>${w.look}</small></th><td>${w.f}</td><td>${w.good}</td><td><button class="btn" data-white="${i}" aria-label="Try ${w.name} white">Try it</button></td></tr>`).join('')}</tbody></table>
    <p class="note">"Good for" is general stage advice, not from the manual. Follow your teacher's choice for each event.</p>
    <h2 class="sec">Find a light</h2><p>Tap a light on this plan, or in the 3D hall, to see what it is and how to switch it on.</p><div class="plan"><p>Back of stage</p>${row('Stage row 3')}${row('Stage row 2')}${row('Stage row 1')}<p>Front of stage</p><div class="walls">${row('Left wall')}${row('Right wall')}</div></div><div id="info"></div>`;
  function drawInfo() {
    const f = FIX.find(x => x.id === S.pick), t = TYPES[f.type];
    $('#info').innerHTML = `<div class="info"><img src="${t.photo}" alt="${t.name}"><div><h2>${f.row}, light ${f.n}</h2><p>${t.name}. ${t.job} ${f.note || ''}</p></div></div>
      <dl>${f.aim ? `<dt>Position</dt><dd>${f.row}, ${f.place}</dd><dt>Aimed at</dt><dd>${AIMS[f.aim]}</dd>` : ''}<dt>On the console</dt><dd>Page of Fixture ${f.page}, fader ${f.n} or button ${f.n}</dd><dt>DMX address</dt><dd>${f.dmx[0]} to ${f.dmx[1]}</dd><dt>Model</dt><dd>ABtUS ${t.model}</dd></dl>
      ${f.check ? `<p class="flag">To confirm: ${f.check}</p>` : ''}<button class="btn fill" id="solo">${soloIs([f.id]) ? 'Turn it off' : 'Find it in the hall'}</button>`;
    $$('.dot').forEach(d => d.setAttribute('aria-pressed', d.dataset.id === S.pick));
    if (hall) hall.select(S.pick);
  }
  const soloIs = ids => !!S.solo && S.solo.join() === ids.join();
  function pick(id) { S.pick = id; S.solo = null; update(); drawInfo(); }
  $('#p-lights').addEventListener('click', e => {
    const d = e.target.closest('.dot');
    if (d) pick(d.dataset.id);
    if (e.target.id === 'solo') { S.solo = soloIs([S.pick]) ? null : [S.pick]; update(); drawInfo(); $('#solo').focus(); }
    const wh = WHITES[e.target.dataset.white];
    if (wh) tryScene(SCENES.find(s => s.bank === wh.bank && s.f === wh.f));
    const ty = e.target.dataset.type;
    if (ty) {
      const ids = FIX.filter(f => f.type === ty).map(f => f.id); S.solo = soloIs(ids) ? null : ids; update();
      $$('[data-type]').forEach(b => { b.textContent = (soloIs(FIX.filter(f => f.type === b.dataset.type).map(f => f.id)) ? 'Turn them off' : `Show all ${count(b.dataset.type)} in the hall`); });
    }
  });

  const fig = (m, t, c) => `<figure>${m}<figcaption><b>${t}</b>${c}</figcaption></figure>`;
  const vid = (poster, src, label) => `<video controls loop muted playsinline preload="none" poster="${poster}" src="${src}" aria-label="${label}"></video>`;
  $('#p-hall').innerHTML =
    fig(vid('media/stage.jpg', 'media/stage.mp4', 'Coloured lights on the stage'), 'The stage with colours running', 'PAR lights colour the floor. Cyclorama lights colour the back wall.') +
    fig('<img src="media/screen.jpg" alt="The stage with the screen down and the back wall lit purple">', 'Screen down, back wall lit', 'The centre lights of rows 1 and 2 are off, so the picture stays clear. Row 3 lights the back wall around the screen.') +
    fig('<img src="media/screenside.jpg" alt="The screen seen from the side of the stage, with a row of lights above">', 'The screen from the side of the stage', 'The screen hangs just behind stage row 2.') +
    fig('<img src="media/fromstage.jpg" alt="The hall seen from the stage, with a wall spotlight shining towards the camera">', 'From the stage, spotlight on', 'This is what a presenter sees. The wall spotlight shines straight at the stage, so it dazzles.') +
    fig('<img src="media/rostrumview.jpg" alt="The hall seen from beside the rostrum">', 'From the rostrum', 'The view a speaker has across the hall.') +
    fig('<img src="media/wallcolumn.jpg" alt="A column of four spotlights on a pillar of the side wall">', 'Wall spotlights', 'Each side wall has a column of 4 spotlights on a pillar, high above the doors.') +
    fig('<img src="media/rig2.jpg" alt="Looking up at stage rows 1 and 2 next to the screen">', 'Rows 1 and 2 beside the screen', 'You can see how close the lights are to the screen.') +
    fig('<img src="media/rig.jpg" alt="Looking up at two rows of lights above the stage">', 'Stage rows 1 and 2, from below', 'Each row has 6 square panels and 2 round PAR lights. The PARs are lit in this photo.') +
    fig('<img src="media/console.jpg" alt="Labelled photo of the lighting console">', 'The console', 'This guide shows only the part you need for scenes: the page buttons and the bottom row of faders.') +
    fig(vid('media/touchpanel.jpg', 'media/touchpanel.mp4', 'Wall touch panel changing between scenes'), 'Wall touch panel', 'It has All On, All Off and Scenes 1 to 8. <span class="flag">To confirm: the manual does not explain this panel.</span>') +
    fig('<img src="media/dmx.jpg" alt="Printed sheet of DMX addresses">', 'DMX address sheet', 'Each light listens on its own channel numbers. You only need these when setting up or fixing a light.');

  const one = OneLight($('#p-one'), () => { update(); wide(); if (hall) hall.select(one.id); });
  const save = SaveScene($('#p-save'), () => { update(); wide(); });
  const wide = () => { $('main').classList.toggle('wide', byHand() && one.real || saving() && save.real); lower(saving() && save.screen); }; // the drawn console needs a wider panel
  let before = null; // where the screen was before the podium example lowered it
  function lower(on) {
    if (on === (before !== null)) return;
    if (on) { before = S.screen; S.screen = 'full'; } else { if (S.screen === 'full') S.screen = before; before = null; }
    $('#screen').value = S.screen;
  }
  const byHand = () => !$('#p-one').hidden, saving = () => !$('#p-save').hidden;

  /* ---------- tabs ---------- */
  const tabs = $$('[role=tab]');
  function tab(n, focus) {
    tabs.forEach(t => {
      const on = t.id === 't-' + n; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      $('#p-' + t.id.slice(2)).hidden = !on; if (on && focus) t.focus();
      if (on) { const nv = t.parentNode, a = t.getBoundingClientRect(), b = nv.getBoundingClientRect(); nv.scrollLeft += a.left - b.left - (b.width - a.width) / 2; } // on a phone the tabs scroll sideways
    });
    wide();
    if (n === 'lights') { update(); return drawInfo(); }
    S.solo = null; update(); if (hall) hall.select(n === 'one' ? one.id : null);
  }
  tabs.forEach((t, i) => {
    t.onclick = () => tab(t.id.slice(2));
    t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) tab(tabs[(i + d + tabs.length) % tabs.length].id.slice(2), true); };
  });

  /* ---------- console controls ---------- */
  const get = id => (id[0] === 'm' ? S.masters : S.faders)[id[1]];
  function put(id, v) {
    v = Math.min(1, Math.max(0, v)); v = v < .03 ? 0 : v > .97 ? 1 : v;
    (id[0] === 'm' ? S.masters : S.faders)[id[1]] = v; S.solo = null; msg = ''; update();
  }

  // On a touch screen, a finger on a fader or wheel must move the control, not scroll the page.
  // CSS touch-action is not enough: some phones and tablets ignore it, above all on drawn (SVG) parts.
  const grip = e => { if (e.cancelable) e.preventDefault(); };
  $$('.fader').forEach(el => {
    el.addEventListener('touchstart', grip, { passive: false }); el.addEventListener('touchmove', grip, { passive: false });
    ['selectstart', 'dragstart'].forEach(t => el.addEventListener(t, e => e.preventDefault())); // a mouse drag must not select text
    const tr = el.querySelector('.track');
    const at = e => { const r = tr.getBoundingClientRect(); put(el.id, 1 - (e.clientY - r.top - 12) / (r.height - 24)); };
    el.onpointerdown = e => { if (e.button) return; el.setPointerCapture(e.pointerId); held = true; at(e); };
    el.onpointermove = e => { if (el.hasPointerCapture(e.pointerId)) at(e); };
    el.onpointerup = el.onpointercancel = () => { if (held) { held = false; update(); } };
    el.onkeydown = e => {
      const v = get(el.id), k = { ArrowUp: v + .1, ArrowRight: v + .1, ArrowDown: v - .1, ArrowLeft: v - .1, PageUp: v + .3, PageDown: v - .3, Home: 0, End: 1 }[e.key];
      if (k !== undefined) { e.preventDefault(); put(el.id, k); }
    };
  });
  function choose(o) {
    const same = Object.keys(o).every(k => S[k] === o[k]);
    if (!same && S.faders.some(v => v > 0)) { msg = 'Bring every scene fader down to 0 before you change page. It avoids lights changing suddenly during an event.'; return update(); }
    Object.assign(S, o); msg = ''; update();
  }
  [1, 2, 3].forEach(n => { $('#p' + n).onclick = () => choose({ page: n }); });
  ['A', 'B'].forEach(b => { $('#b' + b).onclick = () => choose({ bank: b }); });
  $('#dbo').onclick = () => { S.dbo = !S.dbo; update(); };

  /* ---------- curtain and screen (not on the lighting console) ---------- */
  const CENTRE = ['r13', 'r14', 'r15', 'r16', 'r23', 'r24', 'r25', 'r26'];
  $('#curtain').onclick = () => { S.curtain = !S.curtain; update(); };
  $('#screen').onchange = e => { S.screen = e.target.value; update(); };
  $('#panel').onclick = () => { S.panel = !S.panel; update(); };
  function stage(out) {
    $('#curtain').textContent = S.curtain ? 'Open curtain' : 'Close curtain'; $('#curtain').setAttribute('aria-pressed', S.curtain);
    $('#panel').setAttribute('aria-pressed', S.panel);
    if (hall) hall.stage(S);
    const lit = id => out[id] && Math.max(...out[id]) > .08;
    const w = S.screen === 'full' && !S.curtain && CENTRE.some(lit) ? 'The screen is washed out. Turn off the centre of rows 1 and 2 (lights 3 to 6), and use row 3 as back light.'
      : S.curtain && FIX.some(f => f.type !== 'spot' && f.id !== 'r18' && lit(f.id)) ? 'The curtain is closed, so the stage lights are hidden. Only the wall spotlights reach the front of the stage.' : '';
    if ($('#warn').textContent !== w) { $('#warn').textContent = w; $('#warn').hidden = !w; }
  }

  /* ---------- lesson ---------- */
  $('#steps').innerHTML = STEPS.map((s, i) => `<li><button data-i="${i}"><small></small>${s.title}</button></li>`).join('');
  $('#steps').onclick = e => { const b = e.target.closest('button'); if (b) { step = +b.dataset.i; good = ''; done[step] = false; tab('console'); } };
  $('#tk-b').onclick = () => {
    if (step < STEPS.length) return STEPS[step].show(api);
    step = 0; done = done.map(() => false); good = '';
    api.set({ masters: [0, 0, 0], faders: Array(10).fill(0), page: null, bank: null });
  };
  function lesson() {
    // A step completes when you let go of the fader, so passing through "half" does not count.
    if (!held && step < STEPS.length && !$('#p-console').hidden && STEPS[step].ok(api)) { done[step] = true; good = STEPS[step].done; step++; }
    const n = done.filter(Boolean).length, s = STEPS[step];
    $('#count').textContent = n + '/' + STEPS.length; $('#bar').style.width = n / STEPS.length * 100 + '%';
    $('#tk-h').textContent = s ? `${step + 1}. ${s.title}` : 'Lesson complete';
    const html = (good ? `<span class="good">${good}</span> ` : '') + (s ? s.text : 'Open Scenes to try the others.');
    if ($('#tk-p').dataset.h !== html) { $('#tk-p').dataset.h = html; $('#tk-p').innerHTML = html; }
    $('#tk-b').textContent = s ? 'Show me' : 'Start again';
    $$('#steps button').forEach((b, i) => {
      b.classList.toggle('done', done[i]); b.querySelector('small').textContent = done[i] ? 'Done' : 'Step ' + (i + 1);
      if (i === step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    const want = s ? s.target.filter(t => !(t[0] === 'm' && get(t) > .95)) : [];
    $$('.fader,.key').forEach(e => e.classList.toggle('target', want.includes(e.id)));
  }

  /* ---------- draw state ---------- */
  function update() {
    $$('.fader').forEach(el => {
      const v = get(el.id), f = el.id[0] === 'f';
      el.querySelector('.cap').style.top = (1 - v) * 126 + 'px'; el.setAttribute('aria-valuenow', Math.round(v * 10));
      el.classList.toggle('on', v > 0); el.classList.toggle('empty', f && !sceneAt(+el.id[1]));
    });
    [1, 2, 3].forEach(n => $('#p' + n).setAttribute('aria-pressed', S.page === n));
    ['A', 'B'].forEach(b => $('#b' + b).setAttribute('aria-pressed', S.bank === b));
    $('#dbo').setAttribute('aria-pressed', S.dbo);
    const on = active(), low = S.masters[0] * S.masters[2] < .02, b = bank();
    const why = S.dbo ? 'Blackout is on. Press DBO again.' : on.length && low ? 'The masters are down, so nothing shows.' : '';
    $('#lcd').innerHTML = `<b>${b ? `Page ${b[0]}, ${b[1]}` : S.page ? `Page ${S.page}, choose A or B` : S.bank ? 'Choose page 1, 2 or 3' : 'No page chosen'}</b>${why || (on.length ? on.map(x => x.s.name + ' at ' + Math.round(x.v * 10)).join(' + ') : 'No scene on')}`;
    $('#msg').hidden = !msg; $('#msg').textContent = msg;
    const mine = SCENES.filter(s => s.bank === b);
    $('#list').innerHTML = !b ? '' : mine.length ? mine.map(s => `<li class="${S.faders[s.f - 1] > 0 ? 'on' : ''}"><b>Fader ${s.f}</b>${s.name}</li>`).join('') : '<li>This page is empty in the manual.</li>';
    const f = S.solo && FIX.find(x => x.id === S.solo[0]), many = S.solo && S.solo.length > 1;
    $('#now').innerHTML = byHand() ? one.title() : saving() ? save.title() : many ? `All ${S.solo.length} ${TYPES[f.type].plural}<small>${TYPES[f.type].where}</small>` : f ? `${f.row}, light ${f.n}<small>${TYPES[f.type].name}</small>`
      : on.length && !why ? `${on.map(x => x.s.name).join(' + ')}<small>Page ${b[0]}, ${b[1]}, fader ${on.map(x => x.s.f).join(' + ')}</small>` : (why || 'All lights off');
    lesson();
  }

  /* ---------- light output: the brightest scene wins on each light ---------- */
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const hue = h => [0, 4, 2].map(o => Math.min(1, Math.max(0, Math.abs(((h * 6 + o) % 6) - 3) - 1)));
  const cur = {}; FIX.forEach(f => { cur[f.id] = [0, 0, 0]; });
  function wanted(t) {
    if (byHand()) return one.out();
    if (saving()) return save.out();
    if (S.solo) return Object.fromEntries(S.solo.map(id => [id, [1, 1, 1]]));
    const out = {}, lv = {}, m = S.dbo ? 0 : S.masters[0] * S.masters[2];
    active().forEach(({ v, s }) => s.looks.forEach(l => l.ids.forEach((id, i) => {
      const k = v * m; if (k <= (lv[id] || 0)) return; lv[id] = k;
      const c = /rain/.test(l.fx) ? hue(((calm ? 0 : t / 6000) + i / l.ids.length) % 1) : rgb(l.color);
      const lit = /blink/.test(l.fx) && !calm && t % 1200 > 700 ? 0 : 1; // under 1 flash a second
      out[id] = c.map(x => x * k * lit);
    })));
    return out;
  }
  try { hall = Hall($('#gl'), $('#labels'), id => { if (byHand()) return one.choose(id); tab('lights'); pick(id); }); }
  catch (e) {
    console.error(e); $('.tools').remove(); $('.hint').remove();
    $('#view').insertAdjacentHTML('beforeend', '<p class="nogl">This device cannot show the 3D hall. Open Lights to see the plan light up instead.</p>');
  }
  const HINT = 'Drag to turn. Tap a light to see what it is.';
  $$('[data-cam]').forEach(b => { b.onclick = () => {
    hall.view(b.dataset.cam);
    $('.hint').textContent = {
      stage: 'What a presenter sees from the front of the stage. Drag to look around. Left and right are as the audience sees them, so the left wall is on your right.',
      booth: 'What you see from the control room at the back of the hall, where the lighting console is. Drag to look around.'
    }[b.dataset.cam] || HINT;
  }; });
  $$('[data-zoom]').forEach(b => { b.onclick = () => hall.zoom(+b.dataset.zoom); });
  const dots = {}; $$('.dot').forEach(d => { dots[d.dataset.id] = d; });
  let last = 0, lastStage = 0;
  function loop(t) {
    const want = wanted(t), k = calm ? 1 : 1 - Math.exp(-(t - last) / 70); last = t; let changed = false;
    for (const id in cur) {
      const c = cur[id], w = want[id] || [0, 0, 0]; let hit = false;
      for (let i = 0; i < 3; i++) { const d = w[i] - c[i]; if (d) { c[i] = Math.abs(d) < .004 ? w[i] : c[i] + d * k; hit = true; } }
      if (hit) { changed = true; dots[id].style.background = `rgb(${c.map((x, i) => Math.round([35, 44, 60][i] + x * [220, 211, 195][i]))})`; }
    }
    if (changed || t - lastStage > 250) { stage(want); lastStage = t; }
    if (hall) hall.frame(cur, changed);
    requestAnimationFrame(loop);
  }
  drawScenes(); tab('console'); requestAnimationFrame(loop);
})();
