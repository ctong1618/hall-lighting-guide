/* "Save scene" tab: find a free scene fader, then practise saving a new scene on the drawn console.
   Needs GUIDE (data.js) and Desk (desk.js). app.js calls SaveScene(), then asks out() for the light levels. */
window.SaveScene = function (box, onChange) {
  const { SCENES } = GUIDE, $ = s => box.querySelector(s), $$ = s => [...box.querySelectorAll(s)];
  const BANKS = ['1A', '1B', '2A', '2B', '3A', '3B'], TEN = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  let real = false, said = '', ex = 'podium';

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
      <h3>What gets saved</h3>
      <ul class="steps-plain">
        <li><b>Saved:</b> which lights are on, how bright each one is, and its white (warm, cool or a mix) or colour.</li>
        <li><b>Not saved:</b> lights you did not set by hand. Set up every light you want in the scene.</li>
        <li><b>Saved by mistake:</b> anything still set from before. Press <b>Clear</b> before you start.</li>
        <li>The scene fader dims from the brightness you saved. Save a light at half, and the fader all the way up gives half. Save at full if you want the whole range.</li>
      </ul>
      <p class="flag">To confirm: this comes from the manual of a console with the same layout, not the school's manual. That console can save "by fixture" (everything about each light you set) or "by channel" (only the settings you changed). Its screen button C switches between them. If ours shows this choice, use "by fixture".</p>
      <button class="btn fill" data-m="1">Practise saving</button>
    </div>
    <div id="v-save"><label class="pickone">Example <select id="v-ex"><option value="podium">Screen down, podium lit: 3 rows, 3 faders</option><option value="walls">8 wall spotlights: 1 fader</option></select></label>
      <div id="v-desk"></div>
      <div id="v-rows"><h3>How to dim each row by itself</h3>
        <p>One scene fader dims everything in its scene together. If rows 1, 2 and 3 are in one scene, that fader cannot dim just one of them. So save each row as its own scene, on faders side by side:</p>
        <ul class="steps-plain">
          <li><b>Row 3, lights 1 to 4:</b> back light around the screen.</li>
          <li><b>Row 1, light 8:</b> points at the podium (called the rostrum elsewhere in this guide).</li>
          <li><b>Row 2, light 8:</b> the same side, further back. Leave it down if the podium is bright enough.</li>
        </ul>
        <p>Push all 3 up to start, then move each fader until it looks right. Keep lights 3 to 6 of rows 1 and 2 off, or they wash out the screen.</p>
        <p><b>Already saved as one scene?</b> You can still change one row by hand: press its Page of Fixture, then Dimmer Mode, and use the top row of faders. Lights set by hand override the scene until you press Clear.</p>
        <p class="flag">To confirm at the hall: that row 2 light 8 helps the podium, that row 3 fades smoothly on its scene fader, and that lights set by hand override a scene.</p></div>
      <p class="note">The steps follow "How to save Scene" in the school's manual. To set the brightness and colour of each light before you save, see the One light tab.</p>
      <p class="note">This drawing is for practice only. It does not move the real lights.</p>
      <p class="note">Linking a saved scene to the wall touch panel is not covered yet.</p></div>`;

  const desk = Desk($('#v-desk'), () => { map(); onChange(); }, 'save');

  function map() {
    const kept = desk.kept(), at = desk.at();
    const cell = (b, i) => {
      const s = SCENES.find(x => x.bank === b && x.f === i), m = kept[b + '-' + i], k = s ? 'used' : m ? 'mine' : 'free';
      const what = s ? `School scene: ${s.name}` : m ? m.name : 'Free';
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
        : desk.kept()[c.dataset.s] ? `Page ${b}, fader ${i}: ${desk.kept()[c.dataset.s].name}. You saved this in practice.` : `Page ${b}, fader ${i} is free. You can save here.`;
      map();
    }
  });
  $('#v-ex').onchange = e => { ex = e.target.value; $('#v-rows').hidden = ex !== 'podium'; desk.use(ex); map(); onChange(); };
  map(); mode(false, true);
  // screen: the podium example needs the screen down
  return { get real() { return real; }, get screen() { return real && ex === 'podium'; }, out: () => desk.out(), title: () => desk.title() };
};
