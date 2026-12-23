/* Everything the guide knows about the hall. Edit this file to correct names, scenes or steps.
   "manual" is the supplier's own wording. "check" marks something still to be confirmed. */
(function () {
  const W = '#ffd08a', C = '#dbe9ff', Y = '#ffc21a', R = '#ff2b2b', G = '#22e05a', B = '#2a5bff', M = '#d02bff', WC = '#ffe6c4';

  const TYPES = {
    spot: { name: 'LED zoom spotlight', plural: 'spotlights', model: 'SL-350DUAL2/N, 350 W', photo: 'media/spot.jpg',
      job: 'Lights the steps in front of the stage, from the side wall of the hall. Each light covers one part of the steps.',
      where: '8, all the same type: a column of 4 on each side wall', colour: 'Two whites in every light: warm (yellowish) and cool (bluish). Use one, or mix them.', pages: 'Page of Fixture 0',
      use: 'Lighting faces, so speakers and performers can be seen from the back of the hall. The wall lights can look like two types when some are set to warm white and others to cool white, but they are the same light. All 8 are focused on the steps: use them for performances on the steps, for people walking up to receive a prize, and when the curtain is closed, because they are the only lights that reach the front.' },
    panel: { name: 'LED panel light', plural: 'panel lights', model: 'PL-448X0.5/N DUAL, 200 W', photo: 'media/ledpanel.jpg',
      job: 'Soft, even white light over the stage. Can be warm white or cool white.',
      where: '12: 6 in stage row 1 and 6 in stage row 2', colour: 'White, from warm to cool', pages: 'Page of Fixture 1 and 2',
      use: 'General light over the whole stage, for assemblies and talks. It is soft, so it does not dazzle people on stage. When the screen is down, keep the centre panels of rows 1 and 2 off. They are too bright and wash out the picture.' },
    par: { name: 'LED PAR light', plural: 'PAR lights', model: 'PARL-60X3/BD', photo: 'media/par.jpg',
      job: 'Strong coloured light on the stage floor.',
      where: '4: lights 2 and 7 in stage rows 1 and 2', colour: 'Any colour, and white', pages: 'Page of Fixture 1 and 2',
      use: 'Colour and effects for performances. Some scenes make them blink, so ask your teacher first.' },
    cyc: { name: 'Cyclorama light', plural: 'cyclorama lights', model: 'CYCL-108X4QY', photo: 'media/cyc.jpg',
      job: 'Washes the back wall of the stage with colour.',
      where: '4: stage row 3, at the back', colour: 'Any colour, and white', pages: 'Page of Fixture 3',
      use: 'Colouring the back wall to set a mood, such as yellow for an assembly or blue for a performance. When the screen is down, use them as back light: they light the wall around the screen without washing out the picture.' }
  };

  // Where each wall light is aimed. Left and right are as you face the stage.
  // AIM_OF lists wall lights 1 to 8, mapped from a photo of each light at the hall (December 2026).
  // AT is where its pool lands on the steps: x across the hall (stage opening is -7 to 7), z from the stage edge (1.6) to the floor (3.5).
  const AIMS = {
    stepsFL: 'Steps, far left end, lower steps', stepsL: 'Steps, left', stepsLC: 'Steps, left of centre', stepsC1: 'Steps, centre, a little right',
    stepsFR: 'Steps, far right end, top steps', stepsR: 'Steps, right', stepsRC: 'Steps, right of centre', stepsC2: 'Steps, centre, a little left'
  };
  const AIM_OF = ['stepsFL', 'stepsL', 'stepsLC', 'stepsC1', 'stepsFR', 'stepsR', 'stepsRC', 'stepsC2'];
  const AT = [[-7.6, 3], [-5, 2.5], [-2.7, 2.7], [.6, 2.2], [6.7, 1.9], [4.1, 2], [1.7, 1.9], [-.7, 2.4]];
  const zoneCheck = 'Where this light lands was taken from a photo at the hall. Which height on the wall it hangs at is still to be confirmed.';

  const FIX = [];
  const spotCheck = 'The manual\'s table and its hall diagram disagree about which side lights 2 and 5 are on. This guide follows the diagram and the DMX sheet.';
  for (let i = 1; i <= 8; i++) FIX.push({
    id: 's' + i, n: i, type: 'spot', row: i <= 4 ? 'Left wall' : 'Right wall', page: 0,
    dmx: [(i - 1) * 5 + 1, i * 5], aim: AIM_OF[i - 1], at: AT[i - 1],
    place: ['top', 'second from top', 'third from top', 'bottom'][(i - 1) % 4],
    check: zoneCheck + (i === 2 || i === 5 ? ' ' + spotCheck : '')
  });
  const starts = [1, 6, 14, 19, 24, 29, 34, 42], isPar = i => i === 2 || i === 7;
  [[1, 250], [2, 150]].forEach(([row, base]) => {
    for (let i = 1; i <= 8; i++) {
      const a = base + starts[i - 1];
      FIX.push({
        id: 'r' + row + i, n: i, type: isPar(i) ? 'par' : 'panel', row: 'Stage row ' + row, page: row, dmx: [a, a + (isPar(i) ? 7 : 2)],
        note: row === 1 && i === 8 ? 'This one points at the rostrum.' : null
      });
    }
  });
  for (let i = 1; i <= 4; i++) FIX.push({ id: 'c' + i, n: i, type: 'cyc', row: 'Stage row 3', page: 3, dmx: [101 + (i - 1) * 8, 108 + (i - 1) * 8] });

  const SPOTS = [1, 2, 3, 4, 5, 6, 7, 8].map(i => 's' + i);
  const SIX = ['s1', 's2', 's3', 's5', 's6', 's7'];
  const PANELS = FIX.filter(f => f.type === 'panel').map(f => f.id);
  const PARS = FIX.filter(f => f.type === 'par').map(f => f.id);
  const CYC = ['c1', 'c2', 'c3', 'c4'];
  const SIDE = ['r11', 'r18', 'r21', 'r28'];
  const COL = PARS.concat(CYC);
  const on = (ids, color, fx) => ({ ids, color, fx });
  const MIX = [on(['c1'], R), on(['c2'], G), on(['c3'], B), on(['c4'], '#ffffff')];
  const six = 'The manual does not say which 6 of the 8 spotlights. Shown here as 3 on each side.';
  const beside = 'The manual does not say which 4 lights are "beside the screen". Shown here as the outer panels.';

  const s = (bank, f, name, manual, kind, looks, check) => ({ bank, f, name, manual, kind, looks, check });
  const SCENES = [
    s('1A', 1, 'Full stage, yellow back wall', 'Stage L & R, 6 Spotlight + Stage Row 1 & 2 LED Panel Light, CYCL1083 all Yellow Color', 'white', [on(SIX.concat(PANELS), W), on(CYC, Y)], six),
    s('1A', 2, 'Assembly', 'Assembly (4 Cyclorama lights ON)', 'white', [on(CYC, '#ffffff')], 'The scene list says this is the cyclorama lights. Another page of the manual says this fader is the rostrum light.'),
    s('1A', 3, 'Beside the screen, warm', 'Row 1, Row 2 4 light beside Screen ON. Warm white', 'white', [on(SIDE, W)], beside),
    s('1A', 4, 'Beside the screen, bright', 'Row 1, Row 2 4 light beside Screen ON. Warm white + cool white (brighter)', 'white', [on(SIDE, '#fff6e8')], beside),
    s('1A', 5, 'PAR lights', '4 PARL light ON', 'white', [on(PARS, '#ffffff')]),
    s('1A', 6, 'Rostrum light', 'Rostum Light ON', 'white', [on(['r18'], W)]),

    s('1B', 1, 'All red', 'Parl Light CYCL1083 Light all Red Color', 'colour', [on(COL, R)]),
    s('1B', 2, 'Back wall rainbow, blinking', 'CYCL1083 Rainbow Blinking', 'blink', [on(CYC, R, 'rainblink')]),
    s('1B', 3, 'Rainbow, blinking', 'Par Light and CYCL1083 Rainbow Blinking', 'blink', [on(COL, R, 'rainblink')]),
    s('1B', 4, 'Back wall red and blue', 'CYCL1083 red and blue color 255', 'colour', [on(CYC, M)]),
    s('1B', 5, 'Speaker at the rostrum', 'Stage Right Spotlight 6, Stage Row 1 Light 8 (point to rostrum) Warm White Color', 'white', [on(['s6', 'r18'], W)], 'Shown as spotlight number 6. The manual could also mean six spotlights.'),

    s('2A', 1, 'All red', 'PARL & CYCL Lights all Red', 'colour', [on(COL, R)]),
    s('2A', 2, 'Red, blinking', 'PARL & CYCL Lights all Red blinking', 'blink', [on(COL, R, 'blink')]),
    s('2A', 3, 'All green', 'PARL & CYCL Lights all Green', 'colour', [on(COL, G)]),
    s('2A', 4, 'Green, blinking', 'PARL & CYCL Lights all Green blinking', 'blink', [on(COL, G, 'blink')]),
    s('2A', 5, 'All blue', 'PARL & CYCL Lights all Blue', 'colour', [on(COL, B)]),
    s('2A', 6, 'Blue, blinking', 'PARL & CYCL Lights all Blue blinking', 'blink', [on(COL, B, 'blink')]),
    s('2A', 7, 'All white', 'PARL & CYCL Lights all white', 'white', [on(COL, '#ffffff')]),
    s('2A', 8, 'White, blinking', 'PARL & CYCL Lights all white Blinking', 'blink', [on(COL, '#ffffff', 'blink')]),
    s('2A', 9, 'Rainbow', 'PARL & CYCL Rainbow effect', 'colour', [on(COL, R, 'rainbow')]),
    s('2A', 10, 'Every light, blinking', 'All light blinking effect', 'blink', [on(SPOTS.concat(PANELS), WC, 'blink'), on(COL, R, 'rainblink')]),

    s('2B', 1, 'Full stage, yellow back wall', 'Stage L & R, 6 Spotlight + Stage Row 1 & 2 LED Panel Light, CYCL1083 all Yellow Color', 'white', [on(SIX.concat(PANELS), W), on(CYC, Y)], six),
    s('2B', 2, 'Spotlights, yellow', 'Stage L & R, 8 Spotlight Yellow Color', 'white', [on(SPOTS, W)]),
    s('2B', 3, 'Panels, yellow back wall', 'Stage Row 1 & 2 LED Panel Light, CYCL1083 all Yellow Color', 'white', [on(PANELS, W), on(CYC, Y)]),
    s('2B', 4, 'Full stage, 4-colour back wall', 'Stage L & R, 8 Spotlight + Stage Row 1 & 2 LED Panel Light Mix Yellow and White Color, CYCL1083 Mix 4 Color', 'colour', [on(SPOTS.concat(PANELS), WC)].concat(MIX)),
    s('2B', 5, 'Spotlights, yellow and white', 'Stage L & R, 8 Spotlight Mix Yellow and White Color', 'white', [on(SPOTS, WC)]),
    s('2B', 6, 'Panels, 4-colour back wall', 'Stage Row 1 & 2 LED Panel Light Mix Yellow and White Color, CYCL1083 Mix 4 Color', 'colour', [on(PANELS, WC)].concat(MIX)),
    s('2B', 7, 'Full stage, cool white', 'Stage L & R, 6 Spotlight + Stage Row 1 & 2 LED Panel Light, CYCL1083 all Cool White Color', 'white', [on(SIX.concat(PANELS, CYC), C)], six),
    s('2B', 8, 'Spotlights, cool white', 'Stage L & R, 8 Spotlight all Cool White Color', 'white', [on(SPOTS, C)]),
    s('2B', 9, 'Panels and back wall, cool white', 'Stage Row 1 & 2 LED Panel Light all Cool White Color, CYCL1083 Cool White Color', 'white', [on(PANELS.concat(CYC), C)])
  ];

  const only = v => [v, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const STEPS = [
    { title: 'Masters up', text: 'Push the 3 grey master faders all the way up. While they are down, scenes will not show.', target: ['m0', 'm1', 'm2'],
      ok: a => a.masters.every(v => v > .95), show: a => a.set({ masters: [1, 1, 1] }), done: 'Masters are up. Lights come on only when a scene fader is up too.' },
    { title: 'Press Page 1', text: 'Scenes are kept on pages. Press the grey button marked 1.', target: ['p1'],
      ok: a => a.page === 1, show: a => a.set({ page: 1, faders: only(0) }), done: 'Page 1 is selected.' },
    { title: 'Press Page A', text: 'Each page has two halves, A and B. Press the white button marked A.', target: ['bA'],
      ok: a => a.page === 1 && a.bank === 'A', show: a => a.set({ page: 1, bank: 'A', faders: only(0) }), done: 'You are on Page 1 A. The list below the faders shows what each one does.' },
    { title: 'Push fader 1 up', text: 'Push scene fader 1 all the way up and watch the hall.', target: ['f0'],
      ok: a => a.page === 1 && a.bank === 'A' && a.faders[0] > .95, show: a => a.set({ masters: [1, 1, 1], page: 1, bank: 'A', faders: only(1) }), done: 'That is your first scene: spotlights, panels and a yellow back wall.' },
    { title: 'Dim to half', text: 'Bring fader 1 down to about 5. The fader controls brightness, so move it slowly during an event.', target: ['f0'],
      ok: a => a.faders[0] >= .4 && a.faders[0] <= .6, show: a => a.set({ masters: [1, 1, 1], page: 1, bank: 'A', faders: only(.5) }), done: 'Half brightness. Same lights, softer.' },
    { title: 'Switch it off', text: 'Bring fader 1 all the way down to 0. Do this before you change page.', target: ['f0'],
      ok: a => a.faders[0] < .02, show: a => a.set({ faders: only(0) }), done: 'Scene off. You can now run any scene in the hall the same way.' }
  ];

  // "Warm or cool?" table. The faders come from the manual. "good" is general stage practice: edit it to match the school's own.
  const WHITES = [
    { name: 'Warm', look: 'Yellowish', color: W, bank: '2B', f: 2, good: 'Prize-giving, drama, choir' },
    { name: 'Mixed', look: 'Natural white', color: WC, bank: '2B', f: 5, good: 'Speeches, assemblies, photos' },
    { name: 'Cool', look: 'Bluish', color: C, bank: '2B', f: 8, good: 'Formal talks, dance, exhibitions' }
  ];

  window.GUIDE = { AIMS, TYPES, FIX, SCENES, STEPS, WHITES };
})();
