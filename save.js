/* "Save scene" tab: find a free scene fader, then practise saving a new scene on the drawn console.
   Needs GUIDE (data.js) and Desk (desk.js). app.js calls SaveScene(), then asks out() for the light levels. */
window.SaveScene = function (box, onChange) {
  const { SCENES } = GUIDE, $ = s => box.querySelector(s), $$ = s => [...box.querySelectorAll(s)];
  const BANKS = ['1A', '1B', '2A', '2B', '3A', '3B'], TEN = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  let real = false, said = '';

  box.innerHTML = `<div class="intro"><h2 class="sec">Save a new scene</h2><p>Put your own look on a scene fader without losing the school's scenes. This is practice only: nothing is saved on the real console.</p></div>
    <div class="mode" role="group" aria-label="Part of the lesson"><button data-m="0">1. Find a free fader</button><button data-m="1">2. Practise saving</button></div>
    <div id="v-find">
      <p>Every scene sits on a page (1, 2 or 3), a side (A or B) and one of 10 scene faders: 60 places in all. Save only into a free one.</p>
      <h3>On the real console</h3>
      <ol class="steps-plain">
        <li>Press <b>Page 1</b>, <b>2</b> or <b>3</b>, then <b>A</b> or <b>B</b>.</li>
        <li>Press the blue <b>Scene</b> button.</li>
        <li>Look at the blue buttons above the scene faders. <b>Blinking</b> means free. <b>Solid green</b> means a scene is already there: never press it.</li>
        <li>Not saving now? Press <b>Exit</b>.</li>
      </ol>
      <h3>In this guide</h3>
      <p id="v-count"></p>
      <div class="smap"><table><caption class="vh">Scene faders on each page: free or used</caption><thead><tr><th scope="col">Page</th>${TEN.map(i => `<th scope="col">${i}</th>`).join('')}</tr></thead><tbody id="v-map"></tbody></table></div>
      <p class="legend"><span><i class="used"></i>School scene</span><span><i class="free"></i>Free</span><span><i class="mine"></i>Your practice scene</span></p>
      <p id="v-say" aria-live="polite"></p>
      <p class="note">Page 3 has no school scenes, so save club scenes there first. This map comes from the scene list in the school's manual. If someone has saved a scene since, the console shows it as solid green: trust the console.</p>
      <p class="note">After saving at the hall, write down the page, side, fader and what it is, for example "3A fader 1: wall spotlights, warm". Tell your teacher.</p>
      <button class="btn fill" data-m="1">Practise saving</button>
    </div>
    <div id="v-save"><div id="v-desk"></div>
      <p class="note">The steps follow "How to save Scene" in the school's manual. Here the look is the 8 wall spotlights; at the hall, set up any look first, as in the One light tab.</p>
      <p class="note">This drawing is for practice only. It does not move the real lights.</p>
      <p class="note">Linking a saved scene to the wall touch panel is not covered yet.</p></div>`;

  const desk = Desk($('#v-desk'), () => { map(); onChange(); }, 'save');

  function map() {
    const kept = desk.kept(), at = desk.at();
    const cell = (b, i) => {
      const s = SCENES.find(x => x.bank === b && x.f === i), m = kept[b + '-' + i], k = s ? 'used' : m ? 'mine' : 'free';
      const what = s ? `School scene: ${s.name}` : m ? 'Your practice scene' : 'Free';
      return `<td><button class="${k}${at && at[0] === b && at[1] === i ? ' now' : ''}" data-s="${b}-${i}" aria-label="Page ${b}, fader ${i}: ${what}"></button></td>`;
    };
    const html = BANKS.map(b => `<tr><th scope="row">${b}</th>${TEN.map(i => cell(b, i)).join('')}</tr>`).join('');
    if ($('#v-map').dataset.h !== html) { $('#v-map').dataset.h = html; $('#v-map').innerHTML = html; }
    const n = BANKS.reduce((a, b) => a + TEN.filter(i => !SCENES.some(x => x.bank === b && x.f === i) && !kept[b + '-' + i]).length, 0);
    $('#v-count').textContent = `${n} of 60 scene faders are free. Tap one to see what is on it.`;
    $('#v-say').textContent = said;
  }
  function mode(r, quiet) {
    real = r; $$('.mode [data-m]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.m === '1') === r));
    $('#v-find').hidden = r; $('#v-save').hidden = !r; if (!quiet) onChange();
  }
  box.addEventListener('click', e => {
    const m = e.target.closest('[data-m]'), c = e.target.closest('[data-s]');
    if (m) { mode(m.dataset.m === '1'); if (m.classList.contains('btn')) box.scrollIntoView({ block: 'nearest' }); }
    if (c) {
      const [b, i] = c.dataset.s.split('-'), s = SCENES.find(x => x.bank === b && x.f === +i);
      said = s ? `Page ${b}, fader ${i}: "${s.name}". The school uses this one. Do not save here.`
        : desk.kept()[c.dataset.s] ? `Page ${b}, fader ${i}: your practice scene.` : `Page ${b}, fader ${i} is free. You can save here.`;
      map();
    }
  });
  map(); mode(false, true);
  return { get real() { return real; }, out: () => desk.out(), title: () => desk.title() };
};
