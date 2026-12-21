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
  const cap = s => s[0].toUpperCase() + s.slice(1), ORD = ['first', 'second', 'third', 'fourth'];
  let pick = FIX.find(f => f.id === 's8');           // right wall, bottom
  const set = { s8: fresh(pick) };                   // lights that are on: id -> colour and brightness 0 to 10
  const hex = id => choices(FIX.find(f => f.id === id))[set[id].c][1];
  const lit = () => Object.keys(set).filter(id => set[id].v > 0);

  box.innerHTML = `<h2 class="sec">Control one light</h2><p>Set any light by hand, without a scene. This is practice only: it does not move the real lights.</p>
    <div class="grp" role="group" aria-label="Group of lights">${Object.keys(GROUPS).map(g => `<button class="chip" data-g="${g}">${GROUPS[g][0]}</button>`).join('')}</div>
    <div id="o-list"></div><div id="o-set"></div><div id="o-how"></div>`;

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
    const dim = `Press <b>Dimmer Mode</b>, then use fader <b>${f.n}</b> in the top row of faders`;
    const vary = isWhite(f) ? 'Changing the white of one light' : 'Changing the colour of one light';
    $('#o-how').innerHTML = `<h2 class="sec">On the real console</h2><p>${f.row}, light ${f.n}</p>
      <ol class="how">
        <li>Push the 3 masters all the way up. Keep the scene faders down.</li>
        <li>Press <b>Page of Fixture ${f.page}</b>. It is the ${ORD[f.page]} white button in that row.</li>
        <li>Press blue button <b>${f.n}</b>, then <b>Locate</b>. The light comes on.</li>
        <li>${dim} to set how bright it is.</li>
        <li class="unsure">Press the grey attribute button marked <b>Colour</b>, at the top. Turn wheel <b>A</b> or <b>B</b> slowly and watch the light.</li>
        <li>To finish, press <b>Exit</b>, then <b>Clear</b>. The light goes off.</li>
      </ol>
      <p class="flag">To confirm: ${vary} (step 5) is not in the school's manual. It comes from the manual of a console with the same layout. The setting may be under a different attribute button.</p>
      ${f.place ? '<p class="flag">To confirm: which number is top or bottom follows the DMX sheet. Check it at the hall.</p>' : ''}
      <p class="note">Do not press the blue <b>Scene</b> button or the blue buttons above the scene faders. They can save over a scene.</p>`;
  }
  const change = () => { draw(); onChange(); };
  function choose(id) { pick = FIX.find(f => f.id === id); if (!set[id]) set[id] = fresh(pick); change(); }
  const refocus = q => { const e = $(q); if (e) e.focus({ preventScroll: true }); };

  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset, s = set[pick.id];
    if (d.g) { if (d.g !== groupOf(pick)) { pick = FIX.find(f => f.row === GROUPS[d.g][1][0]); change(); } }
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
  draw();
  return {
    choose, get id() { return pick.id; },
    out() { return Object.fromEntries(lit().map(id => [id, [1, 3, 5].map(i => parseInt(hex(id).slice(i, i + 2), 16) / 255 * set[id].v / 10)])); },
    title() {
      const l = lit(); if (!l.length) return 'All lights off';
      if (l.length > 1) return `${l.length} lights on<small>Set by hand, no scene</small>`;
      const f = FIX.find(x => x.id === l[0]); return `${f.row}, light ${f.n}<small>${choices(f)[set[f.id].c][0]}${isWhite(f) && set[f.id].c !== 'both' ? ' white' : set[f.id].c === 'both' ? ' whites' : ''}, brightness ${set[f.id].v}</small>`;
    }
  };
};
