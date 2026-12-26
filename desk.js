/* The real console, drawn from the photo in the vendor's manual, for practising one light at a time.
   Steps 1 to 4 and 6 follow the vendor's manual. The attribute buttons and wheels follow the manual of a
   console with the same layout (KingKong 1024), so what each wheel does here is an assumption.
   lesson 'save' practises saving a new scene, following "How to save Scene" in the vendor's manual.
   It has two examples: 'podium' (three rows, one scene each) and 'walls' (one scene). */
window.Desk = function (box, onChange, lesson) {
  const { FIX, TYPES, SCENES } = GUIDE, $ = s => box.querySelector(s), $$ = s => [...box.querySelectorAll(s)];
  const isWhite = f => f.type === 'spot' || f.type === 'panel', name = f => `${f.row}, light ${f.n}`;
  const ORD = ['first', 'second', 'third', 'fourth'], clamp = v => Math.min(1, Math.max(0, v));
  const ATTR = [['Dimmer', ''], ['Iris', 'Shutter'], ['Tilt', 'Pan'], ['Colour', ''], ['Zoom', 'Focus'], ['Gobo', ''], ['Gobo', 'Function'], ['Speed', '']];
  let fix = FIX[0], K, step, good, msg, held = false;
  const at = (page, n) => FIX.find(f => f.page === page && f.n === n), byId = id => FIX.find(f => f.id === id);
  // Saving: a scene lives on a page (1 to 3), a side (A or B) and one of 10 scene faders
  const SAVE = lesson === 'save', SPOTS = FIX.filter(f => f.type === 'spot'), kept = {};
  const bank = () => K.spage && K.sbank ? K.spage + K.sbank : null;
  const taken = (b, i) => SCENES.find(s => s.bank === b && s.f === i) || kept[b + '-' + i];
  const free = b => b ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(i => !taken(b, i)) : [];
  const lit = () => Object.keys(K.prog).filter(id => K.prog[id].v > 0);
  // The podium example: each row is saved as its own scene, so each row gets its own fader
  const PARTS = [
    { name: 'Row 3, back wall', page: 3, ids: ['c1', 'c2', 'c3', 'c4'], t: 'Row 3, back light. Press <b>Page of Fixture 3</b>, blue buttons <b>1 to 4</b>, then <b>Locate</b>.', done: 'The back wall is lit around the screen.' },
    { name: 'Row 1, podium', page: 1, ids: ['r18'], t: 'Row 1, podium. Press <b>Page of Fixture 1</b>, blue button <b>8</b>, then <b>Locate</b>. This light points at the podium.', done: 'The podium is lit.' },
    { name: 'Row 2, podium', page: 2, ids: ['r28'], t: 'Row 2, podium side. Press <b>Page of Fixture 2</b>, blue button <b>8</b>, then <b>Locate</b>.', done: 'The stage behind the podium is lit.' }
  ];
  const exact = p => lit().length === p.ids.length && p.ids.every(id => lit().includes(id)); // these lights and no others
  const extra = p => lit().some(id => !p.ids.includes(id));
  const fader = p => K.s[K.parts[p.name][1] - 1], home = need => ['3A', '3B'].find(b => free(b).length >= need);

  /* ---------- drawing: 1000 x 735, positions scaled from the photo ---------- */
  const T = (x, y, t, c = '', a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${t}</text>`;
  const key = (k, x, y, w, h, cls, label, led = 1) => `<g class="k ${cls}" data-k="${k}" role="button" tabindex="0" aria-label="${label}"><rect class="hit" x="${x - w / 2 - 3}" y="${y - h / 2 - 3}" width="${w + 6}" height="${h + 6}" rx="6"/><rect class="cap" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="3"/>${led ? `<circle class="led" cx="${x}" cy="${y - h / 4}" r="3.6"/>` : ''}</g>`;
  const fad = (k, x, y, len, cls, label) => `<g class="f ${cls}" data-f="${k}" data-x="${x}" data-y="${y}" data-len="${len}" role="slider" tabindex="0" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="10" aria-label="${label}"><rect class="hit" x="${x - 17}" y="${y - 14}" width="34" height="${len + 28}" rx="6"/><path class="slot" d="M${x} ${y}v${len}"/>${[0, 1, 2, 3, 4, 5].map(i => `<path class="tick" d="M${x - 14} ${y + len * i / 5}h7"/>`).join('')}<g class="cap"><rect x="${x - 12}" y="-12" width="24" height="24" rx="3"/><path d="M${x - 12} 0h24"/></g></g>`;
  const wheel = (k, x) => `<g class="w" data-w="${k}" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="10" aria-label="Wheel ${k}"><circle class="hit" cx="${x}" cy="642" r="54"/><circle class="disc" cx="${x}" cy="642" r="48"/><g class="turn" style="transform-origin:${x}px 642px"><circle cx="${x}" cy="617" r="10"/><circle cx="${x - 22}" cy="655" r="10"/><circle cx="${x + 22}" cy="655" r="10"/></g></g>${T(x, 717, k)}`;
  const X16 = i => 84 + i * 37.4, XF = i => 706 + i * 33, XP = i => 198 + i * 40, XA = i => 104 + i * 71, n = c => Array.from({ length: c }, (_, i) => i);
  const svg = `<svg viewBox="0 0 1000 735" role="group" aria-label="Drawing of the lighting console">
    <rect class="body" x="2" y="2" width="996" height="731" rx="12"/>
    <path class="zone" d="M66 12H372V34H708V132H66Z"/><rect class="zone" x="66" y="268" width="598" height="20"/><rect class="zone" x="686" y="268" width="196" height="20"/>
    <rect class="zone" x="44" y="366" width="130" height="150" rx="4"/><rect class="zone" x="178" y="366" width="410" height="150" rx="4"/>
    ${T(832, 44, 'ABtUS', 'brand')}
    ${ATTR.map((a, i) => T(XA(i), 82, a[0], 'lab') + T(XA(i), 62, a[1], 'lab') + key('at' + (i + 1), XA(i), 108, 28, 30, 'grey', 'Attribute button: ' + a.filter(Boolean).join(' and '))).join('')}
    ${['17-20', '9-16', '1-8'].map((l, i) => T(656, 54 + i * 31, l, 'lab', 'end') + key('bk' + i, 678, 48 + i * 31, 28, 24, 'grey', 'Attribute bank ' + l)).join('')}
    ${T(690, 156, 'Dimmer Mode', 'lab')}${key('mode', 690, 184, 30, 34, 'blue', 'Dimmer Mode button', 0)}<circle class="led m0" cx="684" cy="175" r="3.6"/><circle class="led m1" cx="697" cy="175" r="3.6"/>
    ${['Scene', 'Chase', 'Patch', 'Setup', 'Shape'].map((l, i) => T(770 + i * 40, 76, l, 'lab') + key('fn' + l, 770 + i * 40, 100, 28, 32, 'blue', l + ' button')).join('')}
    ${['Delete', 'Copy', 'Off', 'Fan', 'Time'].map((l, i) => T(770 + i * 40, 142, l, 'lab') + key('fn' + l, 770 + i * 40, 166, 28, 32, 'blue', l + ' button')).join('')}
    ${n(16).map(i => fad('t' + i, X16(i), 152, 90, 'top', `Top row fader ${i + 1}`)).join('')}
    ${T(365, 283, 'Fixtures', 'lab')}${n(16).map(i => T(X16(i), 305, i + 1) + key('b' + (i + 1), X16(i), 328, 28, 32, 'blue', 'Blue button ' + (i + 1))).join('')}
    ${['←', '→', 'HLight', 'All', 'Odd', 'Even', 'Locate'].map((l, i) => T(XF(i) + (i === 6 ? 6 : 0), 222, l, 'lab') + key(i === 6 ? 'locate' : 'fc' + i, XF(i) + (i === 6 ? 6 : 0), 245, 27, 30, 'white', ['Left', 'Right', 'Highlight', 'All', 'Odd', 'Even', 'Locate'][i], i === 2)).join('')}
    ${T(784, 283, 'Pages of Fixture', 'lab')}${n(6).map(i => T(XF(i), 305, i) + key('pg' + i, XF(i), 328, 27, 32, 'white', 'Page of Fixture ' + i)).join('')}
    ${T(XF(6) + 6, 305, 'ML', 'lab')}${key('ml', XF(6) + 6, 328, 27, 32, 'grey', 'ML button', 0)}
    ${[1, 2, 3].map((p, i) => T(70 + i * 39, 382, p) + key('p' + p, 70 + i * 39, 404, 28, 30, 'grey', 'Page ' + p)).join('')}
    ${['DBO', 'A', 'B'].map((l, i) => key(i ? 'p' + l : 'dbo', 70 + i * 39, 444, 28, 30, i ? 'white' : 'red', i ? 'Page ' + l : 'DBO, blackout') + T(70 + i * 39, 477, l, 'lab')).join('')}
    ${['Grand', 'Fixture', 'Playback'].map((l, i) => T(64 + i * 44, 506, l, 'lab sm') + fad('m' + i, 66 + i * 42, 538, 126, 'mas', l + ' master')).join('')}
    <path class="cells" d="M184 372H582V420H184ZM184 388H582M184 404H582${n(9).map(i => `M${223.8 + i * 39.8} 372V420`).join('')}"/>
    ${n(10).map(i => key('sc' + (i + 1), XP(i) + 4, 440, 26, 28, 'blue', 'Scene save button ' + (i + 1)) + key('fl' + (i + 1), XP(i) + 4, 474, 26, 28, 'grey', 'Scene flash button ' + (i + 1), 0) + T(XP(i) + 4, 508, i + 1) + fad('s' + i, XP(i) + 4, 538, 126, 'sc', 'Scene fader ' + (i + 1))).join('')}
    ${T(108, 712, '3 masters', 'lab')}${T(382, 712, 'Scene faders', 'lab')}
    ${key('connect', 622, 490, 28, 32, 'blue', 'Connect button', 0)}${T(642, 495, 'Connect', 'lab', 'start')}
    ${[['stop', 'Stop', 'red'], ['go0', 'Go-', 'white'], ['go1', 'Go+', 'white']].map((a, i) => T(622 + i * 39, 540, a[1], 'lab') + key(a[0], 622 + i * 39, 564, 28, 32, a[2], a[1] + ' button')).join('')}
    <rect class="lcd" x="722" y="372" width="200" height="142" rx="4"/><g id="d-lcd"></g>
    ${['A', 'B', 'C', 'D', 'E'].map((l, i) => key('sk' + l, 948, 384 + i * 29, 28, 22, 'white', 'Screen button ' + l, 0) + T(974, 390 + i * 29, l, 'lab')).join('')}
    ${[['exit', 'Exit'], ['dn', '↓'], ['up', '↑'], ['enter', 'Enter'], ['clear', 'Clear']].map((a, i) => T(756 + i * 41, 540, a[1], 'lab') + key(a[0], 756 + i * 41, 564, 30, 32, 'white', { dn: 'Down', up: 'Up' }[a[0]] || a[1], 0)).join('')}
    ${wheel('A', 680)}${wheel('B', 800)}${wheel('V', 920)}
  </svg>`;
  box.innerHTML = `<div class="dock"><div class="task" id="d-task"><h3 id="d-h"></h3><button class="btn" id="d-b"></button><p id="d-p" aria-live="polite"></p></div><p id="d-msg" role="status"></p></div>
    <p class="note swipe">Swipe the console sideways to see all of it.</p>
    <div class="rig">${svg}</div>
    <ol class="how" id="d-list"></ol>`;

  /* ---------- the steps ---------- */
  const mine = () => K.prog[fix.id];
  const ONE = [
    { t: () => 'Push the 3 masters all the way up. Keep the scene faders down.', want: () => ['m0', 'm1', 'm2'].filter((_, i) => K.m[i] < .95), ok: () => K.m.every(v => v > .95), show() { K.m = [1, 1, 1]; }, done: 'Masters are up.' },
    { t: () => `Press <b>Page of Fixture ${fix.page}</b>. It is the ${ORD[fix.page]} white button in that row.`, want: () => ['pg' + fix.page], ok: () => K.page === fix.page, show() { K.page = fix.page; }, done: 'The blue buttons now choose lights in this group.' },
    { t: () => `Press blue button <b>${fix.n}</b>, then <b>Locate</b>. The light comes on.`, want: () => K.page !== fix.page ? ['pg' + fix.page] : K.sel.includes(fix.id) ? ['locate'] : ['b' + fix.n], ok: () => mine() && mine().v > 0 && K.sel.includes(fix.id), show() { K.page = fix.page; K.sel = [fix.id]; locate(); }, done: 'The light is on.' },
    { t: () => `Press <b>Dimmer Mode</b>, then use fader <b>${fix.n}</b> in the top row of faders to set how bright it is.`, want: () => K.page !== fix.page ? ['pg' + fix.page] : K.level ? ['t' + (fix.n - 1)] : ['mode'], ok: () => K.level && K.dimmed && mine() && mine().v > .04, show() { K.page = fix.page; K.level = true; K.top[fix.n - 1] = .7; dim(fix.n - 1); }, done: 'You are dimming one light.' },
    { t: () => 'Press the grey attribute button marked <b>Colour</b>, at the top. Turn wheel <b>A</b> or <b>B</b> slowly and watch the light.', unsure: true, want: () => !K.sel.includes(fix.id) ? ['b' + fix.n] : K.attr === 4 && K.bank === 2 ? ['A', 'B'] : K.bank === 2 ? ['at4'] : ['bk2'], ok: () => K.turned > .25, show() { K.attr = 4; K.bank = 2; if (!mine()) K.prog[fix.id] = startOf(fix); if (isWhite(fix)) mine().b = .1; else Object.assign(mine(), { a: .62, b: 0 }); K.turned = 1; }, done: 'You changed the colour of one light.' },
    { t: () => 'To finish, press <b>Exit</b>, then <b>Clear</b>. The light goes off.', clr: true, want: () => K.exit ? ['clear'] : ['exit'], ok: () => K.cleared, show() { clear(); }, done: 'The light is off.' }
  ];
  const where = () => K.at ? `Page ${K.at[0]}, fader ${K.at[1]}` : '';
  const SAVES = [
    ONE[0],
    { t: () => 'Set up the look you want to save. Here: press <b>Page of Fixture 0</b>, the group with the 8 wall spotlights.', want: () => ['pg0'], ok: () => K.page === 0, show() { K.page = 0; }, done: 'The blue buttons now choose wall spotlights.' },
    { t: () => 'Press blue buttons <b>1 to 8</b>, then <b>Locate</b>. All 8 wall spotlights come on.', want: () => { const f = SPOTS.find(x => !K.sel.includes(x.id)); return K.page !== 0 ? ['pg0'] : f ? ['b' + f.n] : ['locate']; }, ok: () => SPOTS.every(f => K.prog[f.id] && K.prog[f.id].v > 0), show() { K.page = 0; K.sel = SPOTS.map(f => f.id); locate(); }, done: 'This is the look you will save.' },
    { t: () => 'Choose where to save it. Press <b>Page 3</b>, then <b>A</b>. Page 3 has no school scenes.', want: () => K.spage !== 3 ? ['p3'] : ['pA'], ok: () => free(bank()).length > 0, show() { K.spage = 3; K.sbank = 'A'; }, done: () => `You are on Page ${bank()}.` },
    { t: () => 'Press the blue <b>Scene</b> button. The buttons above the scene faders that are free start blinking. Solid green means a scene is already there.', want: () => ['fnScene'], ok: () => K.saving && free(bank()).length > 0, show() { if (!free(bank()).length) { K.spage = 3; K.sbank = 'A'; } K.saving = true; }, done: 'The free buttons are blinking.' },
    { t: () => 'Press a <b>blinking</b> button. Your scene is saved there and its light turns solid green.', want: () => K.saving ? ['sc' + free(bank())[0]] : ['fnScene'], ok: () => !!K.at, show() { if (!K.saving) K.saving = true; saveTo(bank(), free(bank())[0]); }, done: () => `Saved on ${where()}.` },
    { t: () => 'Press <b>Exit</b>, then <b>Clear</b>. The lights go off, but your scene stays saved.', clr: true, want: () => K.exit ? ['clear'] : ['exit'], ok: () => K.cleared, show() { clear(); }, done: 'The lights are off.' },
    { t: () => `Test it: push scene fader <b>${K.at ? K.at[1] : ''}</b> up. Your look comes back.`, want: () => bank() !== K.at[0] ? [K.spage !== +K.at[0][0] ? 'p' + K.at[0][0] : 'p' + K.at[0][1]] : K.m[2] < .5 ? ['m2'] : ['s' + (K.at[1] - 1)], ok: () => bank() === K.at[0] && K.m[2] > .5 && K.s[K.at[1] - 1] > .8, show() { K.spage = +K.at[0][0]; K.sbank = K.at[0][1]; K.m[2] = 1; K.s[K.at[1] - 1] = 1; }, done: 'Your scene works.' }
  ];
  const setup = p => ({ part: p, t: () => p.t, want: () => wantPart(p), ok: () => exact(p), show() { K.page = p.page; K.prog = {}; K.sel = p.ids.slice(); locate(); }, done: p.done });
  const store = p => ({
    part: p, t: () => `Press <b>Scene</b>, then a <b>blinking</b> button. ${p.name.slice(0, 5)} is saved on its own fader.`,
    want: () => !exact(p) ? wantPart(p) : K.home && bank() !== K.home ? goHome() : K.saving ? ['sc' + free(bank())[0]] : ['fnScene'], ok: () => !!K.parts[p.name],
    show() {
      const b = K.home || bank(); if (!b || !free(b).length) { reset(); msg = 'That page is full, so the practice starts again.'; return; }
      K.spage = +b[0]; K.sbank = b[1]; if (!exact(p)) setup(p).show(); saveTo(b, free(b)[0]);
    },
    done: () => `${p.name}: saved on ${where()}.`
  });
  const wipe = () => ({ t: () => 'Press <b>Exit</b>, then <b>Clear</b>, so these lights do not get into the next scene.', clr: true, want: () => K.exit ? ['clear'] : ['exit'], ok: () => K.cleared, show() { clear(); }, done: 'Cleared. The scene stays saved.' });
  function wantPart(p) {
    const f = p.ids.find(id => !K.sel.includes(id));
    return extra(p) || K.sel.some(id => !p.ids.includes(id)) ? ['clear'] : K.page !== p.page ? ['pg' + p.page] : f ? ['b' + byId(f).n] : ['locate'];
  }
  const goHome = () => K.spage !== +K.home[0] ? ['p' + K.home[0]] : K.sbank !== K.home[1] ? ['p' + K.home[1]] : K.m[2] < .5 ? ['m2'] : null;
  const PODIUM = [
    ONE[0],
    { t: () => { const b = K.home || home(3) || '3A'; return `Choose where to save. Press <b>Page ${b[0]}</b>, then <b>${b[1]}</b>. You need 3 free faders, one for each row.`; }, want: () => { const b = home(3) || '3A'; return K.spage !== +b[0] ? ['p' + b[0]] : ['p' + b[1]]; },
      ok: () => free(bank()).length >= 3, show() { const b = home(3) || '3A'; K.spage = +b[0]; K.sbank = b[1]; }, done: () => `You are on Page ${bank()}.` },
    ...PARTS.flatMap(p => [setup(p), store(p), wipe()]),
    { t: () => `Test it: push scene faders <b>${PARTS.map(p => K.parts[p.name] ? K.parts[p.name][1] : '').filter(Boolean).join(', ') || 'for all 3 rows'}</b> up. All 3 rows come on together.`,
      want: () => goHome() || PARTS.filter(p => fader(p) <= .8).map(p => 's' + (K.parts[p.name][1] - 1)),
      ok: () => bank() === K.home && K.m[2] > .5 && PARTS.every(p => fader(p) > .8),
      show() { K.spage = +K.home[0]; K.sbank = K.home[1]; K.m[2] = 1; PARTS.forEach(p => { K.s[K.parts[p.name][1] - 1] = 1; }); }, done: 'One fader for each row.' },
    { t: () => `Now set each row by itself. Bring the row 3 fader${K.parts[PARTS[0].name] ? ` (<b>${K.parts[PARTS[0].name][1]}</b>)` : ''} down to about half. The podium stays bright.`,
      want: () => goHome() || (PARTS.slice(1).some(p => fader(p) <= .8) ? PARTS.slice(1).filter(p => fader(p) <= .8) : [PARTS[0]]).map(p => 's' + (K.parts[p.name][1] - 1)),
      ok: () => bank() === K.home && K.m[2] > .5 && fader(PARTS[0]) >= .3 && fader(PARTS[0]) <= .7 && PARTS.slice(1).every(p => fader(p) > .8),
      show() { K.spage = +K.home[0]; K.sbank = K.home[1]; K.m[2] = 1; PARTS.forEach((p, i) => { K.s[K.parts[p.name][1] - 1] = i ? 1 : .5; }); }, done: 'You dimmed row 3 and left the podium alone.' }
  ];
  let STEPS = SAVE ? PODIUM : ONE;
  function saveTo(b, i) {
    const p = STEPS === PODIUM && STEPS[step] && STEPS[step].part, good1 = p && exact(p) && (!K.home || K.home === b);
    kept[b + '-' + i] = { mine: true, name: good1 ? p.name : 'Your practice scene', prog: JSON.parse(JSON.stringify(K.prog)) }; K.at = [b, i]; K.saving = false;
    if (good1) { K.parts[p.name] = [b, i]; K.home = b; }
    else if (p) msg = exact(p) ? `Saved, but the other rows are on Page ${K.home}. Save this row there too, so all 3 faders are side by side.` : `Saved, but not with only ${p.name.slice(0, 5).toLowerCase()} on. Press Clear, set up ${p.name.slice(0, 5).toLowerCase()} alone, then save again on another blinking button.`;
  }
  const startOf = f => ({ v: 1, a: isWhite(f) ? 1 : 0, b: 1 }); // a, b: warm and cool for a white light; colour and white for the others
  function locate() { K.sel.forEach(id => { K.prog[id] = startOf(byId(id)); }); }
  function clear() { K.prog = {}; K.sel = []; K.attr = 0; K.exit = false; K.cleared = true; }
  function dim(i) {
    const f = at(K.page, i + 1); if (!f) return;
    K.prog[f.id] = Object.assign(K.prog[f.id] || startOf(f), { v: K.top[i] }); if (f === fix) K.dimmed = true;
  }
  function reset() {
    K = { m: [0, 0, 0], s: Array(10).fill(0), top: Array(16).fill(0), page: null, sel: [], prog: {}, level: false, attr: 0, bank: 2, dbo: false, exit: false, cleared: false, dimmed: false, turned: 0, rot: { A: 0, B: 0, V: 0 },
      spage: null, sbank: null, saving: false, at: null, parts: {}, home: null };
    if (SAVE && !home(3)) Object.keys(kept).forEach(k => delete kept[k]); // page 3 is full of practice scenes: start afresh
    step = 0; good = ''; msg = '';
  }

  /* ---------- buttons, faders, wheels ---------- */
  function press(k) {
    const n = +k.replace(/\D/g, ''); msg = '';
    if (k !== 'exit' && k !== 'clear') K.exit = false;
    if (SAVE && savePress(k, n)) return after();
    if (/^pg/.test(k)) { K.page = n; if (SAVE) { const p = STEPS[step] && STEPS[step].part; if (p ? n !== p.page : STEPS === SAVES && n) msg = p ? `${p.name} is on Page of Fixture ${p.page}.` : 'The wall spotlights are on Page of Fixture 0.'; } else if (n !== fix.page) msg = `This is Page of Fixture ${n}. ${name(fix)} is on Page of Fixture ${fix.page}.`; }
    else if (/^b\d/.test(k)) {
      const f = K.page === null ? null : at(K.page, n);
      if (K.page === null) msg = 'Choose a Page of Fixture first, so the console knows which group of lights you mean.';
      else if (!f) msg = `There is no light on blue button ${n} on this page.`;
      else {
        const on = K.sel.includes(f.id); K.sel = on ? K.sel.filter(x => x !== f.id) : K.sel.concat(f.id);
        if (f !== fix && !on && !SAVE) msg = `That selects ${name(f)}. You are practising ${name(fix)}. Press it again to let it go.`;
      }
    }
    else if (k === 'locate') { if (K.sel.length) locate(); else msg = 'Select a light first, with a blue button.'; const p = STEPS[step] && STEPS[step].part; if (p && extra(p)) msg = `Other lights are on too, and they would be saved with ${p.name.slice(0, 5).toLowerCase()}. Press Clear, then set up this row again.`; }
    else if (k === 'mode') { K.level = !K.level; msg = K.level ? 'Dimmer Mode is on. The top faders now set brightness.' : 'Dimmer Mode is off. The top faders do not set brightness now.'; }
    else if (/^at/.test(k)) { K.attr = n; if (n !== 4) msg = `The wheels now control ${ATTR[n - 1].filter(Boolean).join(' and ').toLowerCase()}. This drawing only practises Colour.`; }
    else if (/^bk/.test(k)) { K.bank = n; if (n !== 2) msg = 'These are extra settings. Colour is in bank 1-8.'; }
    else if (k === 'dbo') { K.dbo = !K.dbo; if (K.dbo) msg = 'Blackout is on. Press DBO again to bring the light back.'; }
    else if (k === 'exit') { K.exit = true; K.saving = false; }
    else if (k === 'clear') { const had = Object.keys(K.prog).length || K.sel.length; clear(); if (STEPS[step] && !STEPS[step].clr) { K.cleared = false; if (had) msg = 'Clear switches off every light you set by hand.'; } }
    else if (k === 'fnScene' || /^sc/.test(k)) msg = 'Careful. On the real console this can save over a scene. Nothing is saved here.';
    else if (/^(p[123AB]|fl)/.test(k)) msg = 'This is for scenes. Practise scenes in the Console tab.';
    else msg = `You do not need this button to ${SAVE ? 'save a scene' : 'set one light'}.`;
    after();
  }
  function savePress(k, n) { // buttons that work differently when saving a scene; true if handled
    if (/^p[123AB]$/.test(k)) {
      if (n) K.spage = n; else K.sbank = k[1];
      K.saving = false; const b = bank();
      if (b && !free(b).length) msg = `Page ${b} is full: every fader has a scene. Try Page 3.`;
      else if (b && SCENES.some(s => s.bank === b)) msg = `Page ${b} has free faders, but the school's scenes are here too. Page 3 is safer.`;
    } else if (k === 'fnScene') {
      if (K.saving) { K.saving = false; msg = 'Saving cancelled.'; }
      else if (!lit().length) msg = 'Set some lights first. There is nothing to save yet.';
      else if (!bank()) msg = 'Choose a page first: Page 1, 2 or 3, then A or B.';
      else { K.saving = true; if (!free(bank()).length) msg = 'No button blinks: this page is full. Press Exit, then choose another page.'; }
    } else if (/^sc/.test(k)) {
      const b = bank(), t = b && taken(b, n);
      if (!K.saving) msg = 'Press the blue Scene button first. Then the free buttons blink.';
      else if (t && t.mine) msg = `Fader ${n} already has a practice scene of yours. Press a blinking button.`;
      else if (t) msg = `Stop. Fader ${n} on Page ${b} has the school's scene "${t.name}". On the real console this saves over it. Press a blinking button.`;
      else saveTo(b, n);
    } else if (/^fl/.test(k)) msg = 'A flash button shows a scene only while you hold it. You do not need it here.';
    else return false;
    return true;
  }
  function slide(k, v) {
    v = clamp(v); v = v < .03 ? 0 : v > .97 ? 1 : v; const i = +k.slice(1); msg = ''; K.exit = false;
    if (k[0] === 'm') K.m[i] = v;
    else if (k[0] === 's') {
      K.s[i] = v; const b = bank(), t = b && taken(b, i + 1);
      if (!v) msg = '';
      else if (!SAVE) msg = 'This is a scene fader. Keep it down while you set one light by hand.';
      else if (!b) msg = 'Choose a page first: Page 1, 2 or 3, then A or B.';
      else if (!t) msg = `Nothing is saved on fader ${i + 1} of Page ${b}.`;
      else if (!t.mine) msg = `That fader has the school's scene "${t.name}". This drawing only plays your own scene. Try the school's scenes in the Console tab.`;
      else if (K.m[2] < .5) msg = 'Push the Playback master up too, so the scene shows.';
    }
    else {
      K.top[i] = v; const f = at(K.page, i + 1);
      if (!K.level) msg = 'Press Dimmer Mode first, so this fader sets brightness.';
      else if (K.page === null) msg = 'Choose a Page of Fixture first.';
      else if (!f) msg = 'There is no light on this fader on this page.';
      else { dim(i); if (f !== fix && !SAVE) msg = `That fader is ${name(f)}. You are practising ${name(fix)}.`; }
    }
    after();
  }
  function turn(k, d) {
    K.rot[k] += d * 360; msg = ''; K.exit = false;
    if (k === 'V') msg = 'You only need wheels A and B here.';
    else if (K.attr !== 4 || K.bank !== 2) msg = 'Press the grey Colour button first, so the wheels change the colour.';
    else if (!K.sel.length) msg = 'Select a light first, with a blue button.';
    else K.sel.forEach(id => {
      const f = byId(id), p = K.prog[id] || (K.prog[id] = Object.assign(startOf(f), { v: 0 })), w = k.toLowerCase();
      if (isWhite(f)) p[w] = clamp(p[w] + d);
      else if (w === 'a') { if (p.b > .95) p.b = 0; p.a = (p.a + d + 1) % 1; } else p.b = clamp(p.b + d);
      if (f === fix) K.turned += Math.abs(d);
    });
    after();
  }
  function after() { // a step completes when you let go, and steps already done are passed over
    while (!held && step < STEPS.length && STEPS[step].ok()) { const d = STEPS[step].done; good = typeof d === 'function' ? d() : d; step++; if (STEPS[step] && STEPS[step].clr) K.cleared = false; }
    draw(); onChange();
  }

  /* ---------- show the state ---------- */
  function draw() {
    const s = STEPS[step], want = s ? s.want() : [], sel = K.sel.map(byId);
    const lit = { mode: K.level, dbo: K.dbo, ['pg' + K.page]: true, ['at' + K.attr]: true, ['bk' + K.bank]: true };
    if (SAVE) Object.assign(lit, { ['p' + K.spage]: true, ['p' + K.sbank]: true, fnScene: K.saving });
    sel.forEach(f => { if (f.page === K.page) lit['b' + f.n] = true; });
    const b = SAVE && bank();
    $$('.k').forEach(e => {
      const k = e.dataset.k; e.classList.toggle('lit', !!lit[k]); e.classList.toggle('want', want.includes(k));
      if (/^(b\d|pg|at|bk|mode|dbo)/.test(k) || SAVE && /^(p[123AB]|fnScene)$/.test(k)) e.setAttribute('aria-pressed', !!lit[k]);
      if (/^sc/.test(k)) {
        const i = +k.slice(2), t = b && taken(b, i), blink = !!(b && K.saving && !t);
        e.classList.toggle('blink', blink); e.classList.toggle('green', !!t);
        e.setAttribute('aria-label', `Scene save button ${i}${blink ? ', blinking: free' : t ? ', solid green: has a scene' : ''}`);
      }
    });
    $('.m0').classList.toggle('lit', !K.level); $('.m1').classList.toggle('lit', K.level);
    $$('.f').forEach(e => {
      const k = e.dataset.f, v = { m: K.m, s: K.s, t: K.top }[k[0]][k.slice(1)];
      e.querySelector('.cap').setAttribute('transform', `translate(0 ${+e.dataset.y + (1 - v) * e.dataset.len})`);
      e.setAttribute('aria-valuenow', Math.round(v * 10)); e.classList.toggle('want', want.includes(k));
    });
    const p = sel[0] && K.prog[sel[0].id];
    $$('.w').forEach(e => {
      const k = e.dataset.w; e.querySelector('.turn').style.transform = `rotate(${K.rot[k]}deg)`; e.classList.toggle('want', want.includes(k));
      e.setAttribute('aria-valuenow', p && k !== 'V' ? Math.round(p[k.toLowerCase()] * 10) : 0);
    });
    const L = [K.page === null ? 'Choose a page' : 'Page of Fixture ' + K.page, !sel.length ? 'No light selected' : sel.length > 1 ? sel.length + ' lights selected' : name(sel[0])];
    if (SAVE) L[0] = K.saving ? 'Save: press a blinking key' : b ? 'Scene page ' + b : K.spage ? `Page ${K.spage}: choose A or B` : 'Choose a scene page';
    if (p) L.push('Brightness ' + Math.round(p.v * 10), isWhite(sel[0]) ? `Warm ${Math.round(p.a * 10)}, cool ${Math.round(p.b * 10)}` : `Colour ${Math.round(p.a * 10)}, white ${Math.round(p.b * 10)}`);
    $('#d-lcd').innerHTML = L.map((t, i) => T(734, 402 + i * 31, t, 'scr', 'start')).join('');
    $('#d-h').textContent = s ? `Step ${step + 1} of ${STEPS.length}` : `All ${STEPS.length} steps done`; $('#d-b').textContent = s ? 'Show me' : 'Practise again';
    const html = (good ? `<span class="good">${good}</span> ` : '') + (s ? s.t() : STEPS === PODIUM ? 'Keep moving the 3 faders to balance the rows. When you finish, bring them all down to 0.' : SAVE ? 'Practise again to save another scene. The fader you used now counts as taken.' : 'Choose another light above, or do this one again.');
    if ($('#d-p').dataset.h !== html) { $('#d-p').dataset.h = html; $('#d-p').innerHTML = html; }
    if (!held && want[0] !== shown) { shown = want[0]; if (step) bring(shown); }
    $('#d-msg').textContent = msg;
    $('#d-list').innerHTML = STEPS.map((x, i) => `<li class="${i < step ? 'did' : ''}${x.unsure ? ' unsure' : ''}"${i === step ? ' aria-current="step"' : ''}>${x.t()}${i < step ? ' <span class="good">Done</span>' : ''}</li>`).join('');
  }
  let shown;
  function bring(k) { // on a phone the console is wider than the screen: slide the next control into view
    const r = $('.rig'), e = k && box.querySelector(`[data-k="${k}"],[data-f="${k}"],[data-w="${k}"]`); if (!e || r.scrollWidth <= r.clientWidth) return;
    const a = e.getBoundingClientRect(), b = r.getBoundingClientRect();
    r.scrollTo({ left: r.scrollLeft + a.left + a.width / 2 - b.left - b.width / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  /* ---------- pointer and keyboard ---------- */
  $$('.k').forEach(e => {
    e.addEventListener('click', () => press(e.dataset.k));
    e.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); press(e.dataset.k); } });
  });
  const drop = () => { if (held) { held = false; after(); } };
  // On a touch screen, a finger on a fader or wheel must move the control, not scroll the page.
  // CSS touch-action is not enough: some phones and tablets ignore it, above all on drawn (SVG) parts.
  const grip = e => { if (e.cancelable) e.preventDefault(); };
  $$('.f,.w').forEach(e => { e.addEventListener('touchstart', grip, { passive: false }); e.addEventListener('touchmove', grip, { passive: false }); });
  // Dragging a fader with a mouse must not select the page's text: a later drag would pick up that text and stop the fader.
  ['selectstart', 'dragstart'].forEach(t => $('.rig').addEventListener(t, e => e.preventDefault()));
  $$('.f').forEach(e => {
    const go = ev => { const r = $('svg').getBoundingClientRect(); slide(e.dataset.f, 1 - ((ev.clientY - r.top) * 735 / r.height - e.dataset.y) / e.dataset.len); };
    e.addEventListener('pointerdown', ev => { if (ev.button) return; e.setPointerCapture(ev.pointerId); held = true; go(ev); });
    e.addEventListener('pointermove', ev => { if (e.hasPointerCapture(ev.pointerId)) go(ev); });
    e.addEventListener('pointerup', drop); e.addEventListener('pointercancel', drop);
    e.addEventListener('keydown', ev => {
      const v = +e.getAttribute('aria-valuenow') / 10, to = { ArrowUp: v + .1, ArrowRight: v + .1, ArrowDown: v - .1, ArrowLeft: v - .1, Home: 0, End: 1 }[ev.key];
      if (to !== undefined) { ev.preventDefault(); slide(e.dataset.f, to); }
    });
  });
  $$('.w').forEach(e => {
    let last = 0;
    const ang = ev => { const r = e.querySelector('.disc').getBoundingClientRect(); return Math.atan2(ev.clientY - r.top - r.height / 2, ev.clientX - r.left - r.width / 2) / 2 / Math.PI; };
    e.addEventListener('pointerdown', ev => { if (ev.button) return; e.setPointerCapture(ev.pointerId); held = true; last = ang(ev); });
    e.addEventListener('pointermove', ev => { if (!e.hasPointerCapture(ev.pointerId)) return; const a = ang(ev); let d = a - last; d -= Math.round(d); last = a; if (d) turn(e.dataset.w, d); });
    e.addEventListener('pointerup', drop); e.addEventListener('pointercancel', drop);
    e.addEventListener('keydown', ev => { const d = { ArrowUp: .1, ArrowRight: .1, ArrowDown: -.1, ArrowLeft: -.1 }[ev.key]; if (d) { ev.preventDefault(); turn(e.dataset.w, d); } });
  });
  $('#d-b').onclick = () => { if (step < STEPS.length) { msg = ''; STEPS[step].show(); } else reset(); after(); };

  /* ---------- light levels ---------- */
  const W = [1, .816, .541], C = [.859, .914, 1], hue = h => [0, 4, 2].map(o => clamp(Math.abs(((h * 6 + o) % 6) - 3) - 1));
  function rgb(f, p) {
    if (!isWhite(f)) return hue(p.a).map(x => x + (1 - x) * p.b);
    const t = p.a + p.b; return t ? W.map((w, i) => (w * p.a + C[i] * p.b) / t * Math.max(p.a, p.b)) : [0, 0, 0];
  }
  const level = () => K.dbo ? 0 : K.m[0] * K.m[1];
  const playing = () => { const b = SAVE && bank(); return b ? K.s.map((v, i) => [kept[b + '-' + (i + 1)], v * (K.dbo ? 0 : K.m[0] * K.m[2])]).filter(([t, v]) => t && v > 0) : []; };
  reset(); draw();
  return {
    start(f) { fix = f; reset(); draw(); },
    out() {
      const o = {}, put = (id, c) => { if (!o[id] || Math.max(...c) > Math.max(...o[id])) o[id] = c; };
      Object.keys(K.prog).forEach(id => put(id, rgb(byId(id), K.prog[id]).map(x => x * K.prog[id].v * level())));
      playing().forEach(([t, v]) => Object.keys(t.prog).forEach(id => put(id, rgb(byId(id), t.prog[id]).map(x => x * t.prog[id].v * v)))); // a scene follows the Grand and Playback masters
      return o;
    },
    use(k) { STEPS = k === 'walls' ? SAVES : PODIUM; reset(); draw(); }, // choose the example to practise
    kept: () => kept, at: () => K.at,
    title() {
      const l = lit(), pl = playing();
      if (pl.length && !l.length) return `${pl.length > 1 ? 'Your scenes' : 'Your scene'}, Page ${bank()}<small>Playing from scene fader ${K.s.map((v, i) => v && taken(bank(), i + 1) ? i + 1 : 0).filter(Boolean).join(' + ')}</small>`;
      if (!l.length) return 'All lights off<small>Set by hand on the console</small>';
      if (K.dbo) return 'Blackout is on'; if (level() < .02) return 'The masters are down, so nothing shows.';
      if (l.length > 1) return `${l.length} lights on<small>Set by hand on the console</small>`;
      const f = byId(l[0]); return `${name(f)}<small>${TYPES[f.type].name}, brightness ${Math.round(K.prog[f.id].v * 10)}</small>`;
    }
  };
};
