/* "One light" tab: practise setting single lights by hand, without a scene.
   Needs GUIDE (data.js). app.js calls OneLight(), then asks out() for the light levels. */
window.OneLight = function (box, onChange) {
  const { FIX, TYPES } = GUIDE, $ = s => box.querySelector(s), $$ = s => [...box.querySelectorAll(s)];
  const WHITE = { warm: ['Warm', '#ffd08a'], cool: ['Cool', '#dbe9ff'], both: ['Both', '#ffe6c4'] };
  const COLOUR = { red: ['Red', '#ff2b2b'], green: ['Green', '#22e05a'], blue: ['Blue', '#2a5bff'], white: ['White', '#ffffff'] };
  const isWhite = f => f.type === 'spot' || f.type === 'panel', choices = f => isWhite(f) ? WHITE : COLOUR;
  const GROUPS = { walls: ['Wall lights', ['Left wall', 'Right wall']], r1: ['Row 1', ['Stage row 1']], r2: ['Row 2', ['Stage row 2']], r3: ['Row 3', ['Stage row 3']] };
  const groupOf = f => Object.keys(GROUPS).find(g => GROUPS[g][1].includes(f.row));
  const fresh = f => ({ c: isWhite(f) ? 'warm' : 'white', v: 10 });
  const cap = s => s[0].toUpperCase() + s.slice(1);
  let desk = null, real = false;                     // real: practising on the drawn console
  let pick = FIX.find(f => f.id === 's8');           // right wall, bottom
  const set = { s8: fresh(pick) };                   // lights that are on: id -> colour and brightness 0 to 10
  const hex = id => choices(FIX.find(f => f.id === id))[set[id].c][1];
  const lit = () => Object.keys(set).filter(id => set[id].v > 0);

  box.innerHTML = `<div class="intro"><h2 class="sec">Control one light</h2><p>Set any light by hand, without a scene. This is practice only: it does not move the real lights.</p></div>
    <div class="mode" role="group" aria-label="How to set the light"><button data-m="0">Quick buttons</button><button data-m="1">On the real console</button></div>
    <div id="o-quick"><div class="grp" role="group" aria-label="Group of lights">${Object.keys(GROUPS).map(g => `<button class="chip" data-g="${g}">${GROUPS[g][0]}</button>`).join('')}</div>
    <div id="o-list"></div><div id="o-set"></div></div>
    <div id="o-real"><label class="pickone">Light to practise <select id="o-sel">${Object.values(GROUPS).flatMap(g => g[1]).map(r => `<optgroup label="${r}">${FIX.filter(f => f.row === r).map(f => `<option value="${f.id}">${r}, light ${f.n}${f.place ? ` (${f.place})` : ''}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <div id="o-desk"></div>
      <p class="flag">To confirm: step 5 is not in the school's manual. It comes from the manual of a console with the same layout. On the real one, the colour may be under a different grey button, and wheels A and B may do different things.</p>
      <p class="flag">To confirm: which wall light is top or bottom follows the DMX sheet. Check it at the hall.</p>
      <p class="note">This drawing is for practice only. It does not move the real lights.</p>
      <p class="note">The page buttons are numbered 0 to 5, as in the school's manual. The real keys may be printed 1 to 6.</p>
      <p class="note">On the real console, do not press the blue <b>Scene</b> button or the blue buttons above the scene faders. They can save over a scene.</p></div>`;

  function drawList() {
    const g = groupOf(pick), f = pick;
    $$('[data-g]').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === g));
    $('#o-list').innerHTML = `<div class="cols ${g}">${GROUPS[g][1].map(r => `<div><h3>${r}</h3>${FIX.filter(x => x.row === r).map(x => {
      const l = set[x.id] && set[x.id].v > 0;
      return `<button class="one" data-one="${x.id}" aria-pressed="${x === f}"><i style="background:${l ? hex(x.id) : '#2b3342'}"></i><span>${x.n}. ${x.place ? cap(x.place) : TYPES[x.type].name.replace('LED ', '').replace(/^p/, 'P')}</span><small>${l ? 'On' : 'Off'}</small></button>`;
    }).join('')}</div>`).join('')}</div>${g === 'walls' ? '<p class="note">Left and right are as you face the stage.</p>' : '<p class="note">Numbered from the left, as you face the stage.</p>'}`;
  }
  function draw() {
    const f = pick, s = set[f.id], on = s && s.v > 0;
    drawList();
    $('#o-set').innerHTML = `<div class="ctl"><h3>${f.row}, light ${f.n}${f.place ? ` (${f.place})` : ''}</h3>
      <div class="cs" role="group" aria-label="${isWhite(f) ? 'White' : 'Colour'}">${Object.entries(choices(f)).map(([k, [n, c]]) => `<button data-c="${k}" aria-pressed="${!!on && s.c === k}"><i style="background:${c}"></i>${n}</button>`).join('')}</div>
      <label for="o-v">Brightness <b id="o-n">${s ? s.v : 0}</b></label><input id="o-v" type="range" min="0" max="10" step="1" value="${s ? s.v : 0}">
      <div class="acts"><button class="btn" data-a="flip">${on ? 'Turn off' : 'Turn on'}</button><button class="btn" data-a="only">Only this light</button><button class="btn" data-a="none">All off</button></div></div>`;
  }
  const change = () => { draw(); onChange(); };
  function mode(r) {
    real = r; $$('[data-m]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.m === '1') === r));
    $('#o-quick').hidden = r; $('#o-real').hidden = !r;
    if (r) { $('#o-sel').value = pick.id; desk.start(pick); }
    change();
  }
  function choose(id) { if (real) { pick = FIX.find(f => f.id === id); return mode(true); } pick = FIX.find(f => f.id === id); if (!set[id]) set[id] = fresh(pick); change(); }
  const refocus = q => { const e = $(q); if (e) e.focus({ preventScroll: true }); };

  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset, s = set[pick.id];
    if (d.m) { mode(d.m === '1'); refocus(`[data-m="${d.m}"]`); }
    else if (d.g) { if (d.g !== groupOf(pick)) { pick = FIX.find(f => f.row === GROUPS[d.g][1][0]); change(); } }
    else if (d.one) { choose(d.one); refocus(`[data-one="${d.one}"]`); }
    else if (d.c) { set[pick.id] = { c: d.c, v: s && s.v || 10 }; change(); refocus(`[data-c="${d.c}"]`); }
    else if (d.a) {
      if (d.a === 'flip') { if (s && s.v) s.v = 0; else set[pick.id] = { c: (s || fresh(pick)).c, v: 10 }; }
      else { for (const k in set) if (d.a === 'none' || k !== pick.id) delete set[k]; if (d.a === 'only' && !(s && s.v)) set[pick.id] = { c: (s || fresh(pick)).c, v: 10 }; }
      change(); refocus(`[data-a="${d.a}"]`);
    }
  });
  box.addEventListener('input', e => {
    if (e.target.id !== 'o-v') return;
    set[pick.id] = Object.assign(set[pick.id] || fresh(pick), { v: +e.target.value });
    // Leave the slider itself alone, or the drag would stop.
    const s = set[pick.id]; drawList(); $('#o-n').textContent = s.v; $('[data-a=flip]').textContent = s.v ? 'Turn off' : 'Turn on';
    $$('[data-c]').forEach(b => b.setAttribute('aria-pressed', s.v > 0 && b.dataset.c === s.c)); onChange();
  });
  $('#o-sel').onchange = e => choose(e.target.value);
  desk = Desk($('#o-desk'), () => onChange());
  $$('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === '0')); $('#o-real').hidden = true;
  draw();
  return {
    choose, get id() { return pick.id; }, get real() { return real; },
    out() { if (real) return desk.out(); return Object.fromEntries(lit().map(id => [id, [1, 3, 5].map(i => parseInt(hex(id).slice(i, i + 2), 16) / 255 * set[id].v / 10)])); },
    title() {
      if (real) return desk.title();
      const l = lit(); if (!l.length) return 'All lights off';
      if (l.length > 1) return `${l.length} lights on<small>Set by hand, no scene</small>`;
      const f = FIX.find(x => x.id === l[0]); return `${f.row}, light ${f.n}<small>${choices(f)[set[f.id].c][0]}${isWhite(f) && set[f.id].c !== 'both' ? ' white' : set[f.id].c === 'both' ? ' whites' : ''}, brightness ${set[f.id].v}</small>`;
    }
  };
};
