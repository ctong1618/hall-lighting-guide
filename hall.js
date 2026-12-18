/* Draws the hall. Light is painted with additive pools and beams, so it stays fast on school laptops. */
window.Hall = function (canvas, labelBox, onPick) {
  const T = THREE, FIX = GUIDE.FIX;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.localClippingEnabled = true;
  const scene = new T.Scene(); scene.background = new T.Color('#10141d');
  const cam = new T.PerspectiveCamera(38, 1, .1, 200);
  const ctl = new T.OrbitControls(cam, canvas);
  ctl.maxPolarAngle = 1.5; ctl.minDistance = 8; ctl.maxDistance = 50; ctl.enablePan = false;
  const hemi = new T.HemisphereLight('#c9d6f5', '#39405a', .6); scene.add(hemi);
  const sun = new T.DirectionalLight('#ffffff', .25); sun.position.set(4, 12, 14); scene.add(sun);

  const edge = new T.LineBasicMaterial({ color: '#6f7f9d' }), faint = new T.LineBasicMaterial({ color: '#3d4960' });
  const mat = (c, o) => new T.MeshLambertMaterial(Object.assign({ color: c, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }, o));
  const box = (w, h, d) => new T.BoxGeometry(w, h, d);
  function add(geo, m, x, y, z, parent, line) { // line: null = no outline
    const o = new T.Mesh(geo, m); o.position.set(x, y, z);
    if (line !== null) o.add(new T.LineSegments(new T.EdgesGeometry(geo, 25), line || edge));
    (parent || scene).add(o); return o;
  }

  // Hall shell. Walls face inwards only, so they disappear when you look from outside.
  add(new T.PlaneGeometry(22, 26), mat('#4b4450'), 0, 0, 13, null, faint).rotation.x = -Math.PI / 2;
  [-1, 1].forEach(s => {
    add(new T.PlaneGeometry(26, 7.5), mat('#343c4e'), s * 11, 3.75, 13, null, null).rotation.y = -s * Math.PI / 2;
    for (let z = 4; z < 25; z += 4.6) add(new T.PlaneGeometry(3, 2.8), mat('#4a4f5a'), s * 10.97, 1.4, z, null, null).rotation.y = -s * Math.PI / 2; // folding doors
  });
  // Back of the hall, as the presenters see it: main entrance below, a raised room with a window above.
  // Flat pieces that face the stage only, so they vanish when the camera is behind the hall.
  const back = (w, h, colr, x, y, z) => { const m = add(new T.PlaneGeometry(w, h), mat(colr), x, y, z, null, null); m.rotation.y = Math.PI; return m; };
  back(22, 7.5, '#3a4150', 0, 3.75, 26);
  back(9, 2.2, '#6b7280', 0, 3.3, 25.9); back(4, 2.2, '#7b8290', 0, 6.3, 25.85); back(2.6, 1, '#1d3a66', 0, 6.3, 25.8);
  [-2.2, 0, 2.2].forEach(x => back(1.6, 2.2, '#9fb7a8', x, 1.1, 25.9));
  // Stage, with a strip in front of the curtain (z 0 to 1.4), then wide steps down to the hall floor
  add(box(14, 1, 8.8), mat('#6d5a48'), 0, .5, -3);
  for (let i = 0; i < 6; i++) { const h = 1 - (i + 1) / 6; add(box(16 + i, h, .38), mat('#5a4b40'), 0, h / 2, 1.59 + i * .38); }
  add(new T.PlaneGeometry(14, 6.6), mat('#8b8f9c'), 0, 4.3, -7.4);
  add(new T.PlaneGeometry(11, 1.5), mat('#284c44'), 0, 5.4, -7.37);
  [-1, 1].forEach(s => {
    add(new T.PlaneGeometry(4, 7.5), mat('#3d465a'), s * 9, 3.75, 0);
    add(new T.PlaneGeometry(1.4, 4.2), mat('#2f6a4c'), s * 9, 4.4, .05);
    for (let k = 0; k < 3; k++) add(box(.9, 5.8, .12), mat('#1c1f2b'), s * 6.5, 3.9, -.9 - k * 2.3, null, faint);
  });
  [-3.5, 0, 3.5].forEach(x => { // zone lines on the stage floor
    scene.add(new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(x, 1.01, 1.4), new T.Vector3(x, 1.01, -7.4)]), faint));
  });
  const header = new T.LineSegments(new T.EdgesGeometry(box(14, .9, .1)), edge); header.position.y = 7.05; scene.add(header);
  // Things that light up when a beam reaches them: the rostrum, and the panel discussion table
  const props = [];
  const prop = (geo, colr, x, y, z, parent, wx = x, wz = z) => { const m = mat(colr); props.push({ m, p: new T.Vector3(wx, 0, wz) }); return add(geo, m, x, y, z, parent); };
  prop(box(.8, 1.15, .6), '#7a5a3c', 5.3, 1.58, .75);
  const panelG = new T.Group(); panelG.visible = false; scene.add(panelG);
  // Informal panel: 4 armchairs in a shallow arc round a low coffee table, near the front of the stage
  prop(new T.CylinderGeometry(.42, .42, .06, 24), '#7a5a3c', 0, 1.42, -.65, panelG);
  prop(new T.CylinderGeometry(.08, .12, .36, 10), '#5a4330', 0, 1.2, -.65, panelG);
  [[-2.3, -1.05, .55], [-.8, -1.4, .18], [.8, -1.4, -.18], [2.3, -1.05, -.55]].forEach(([x, z, turn]) => {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = turn; panelG.add(g);
    const part = (geo, colr, px, py, pz) => prop(geo, colr, px, py, pz, g, x, z);
    part(box(.9, .4, .8), '#4f6f73', 0, 1.2, 0);                       // seat
    part(box(.9, .55, .2), '#4f6f73', 0, 1.6, -.32);                   // back
    [-1, 1].forEach(sd => part(box(.16, .26, .8), '#45625f', sd * .45, 1.53, 0)); // arms
    part(new T.CylinderGeometry(.16, .19, .58, 12), '#8d8378', 0, 1.68, -.05); // speaker
    part(new T.SphereGeometry(.13, 14, 10), '#b89a80', 0, 2.12, -.05);
  });

  // Main curtain: two pleated halves that slide in from the sides, just behind the stage opening
  const cg0 = new T.PlaneGeometry(7.2, 6, 72, 1), cp = cg0.attributes.position;
  for (let i = 0; i < cp.count; i++) cp.setZ(i, .1 * Math.sin(cp.getX(i) * 9));
  cg0.translate(3.6, 4, 0); cg0.computeVertexNormals();
  const curtainMat = mat('#2b2238', { side: T.DoubleSide });
  const halves = [-1, 1].map(s => { const m = new T.Mesh(cg0, curtainMat); m.position.set(s * 7.2, 0, -.15); scene.add(m); return m; });

  // Projection screen, rolled down from a case just behind stage row 2
  const sc = document.createElement('canvas'); sc.width = 640; sc.height = 460;
  const sx2 = sc.getContext('2d');
  sx2.fillStyle = '#17336b'; sx2.fillRect(0, 0, 640, 460);
  sx2.fillStyle = '#0e2350'; sx2.fillRect(0, 0, 640, 153);
  sx2.fillStyle = '#fff'; sx2.font = '600 58px Barlow, sans-serif'; sx2.fillText('Prize presentation', 48, 96);
  [150, 210, 270].forEach((y, i) => { sx2.fillStyle = '#c9d6f5'; sx2.fillRect(48, y, 300 - i * 50, 22); });
  sx2.fillStyle = '#f0b429'; sx2.beginPath(); sx2.arc(500, 260, 80, 0, 7); sx2.fill();
  const sg = new T.PlaneGeometry(6.4, 5.15); sg.translate(0, -2.575, 0); // fully down, the bottom is 0.1 m above the stage
  const screenG = new T.Group(); screenG.position.set(0, 6.25, -4.5); scene.add(screenG);
  const stex = new T.CanvasTexture(sc); // only the part of the picture that has rolled down shows
  const slide = new T.Mesh(sg, new T.MeshBasicMaterial({ map: stex, side: T.DoubleSide }));
  const washMat = new T.MeshBasicMaterial({ color: 0, blending: T.AdditiveBlending, transparent: true, depthWrite: false, side: T.DoubleSide });
  const wash = new T.Mesh(sg, washMat); wash.position.z = .01; screenG.add(slide, wash);
  add(box(6.8, .22, .22), mat('#c9ccd3'), 0, 6.36, -4.5);
  const CENTRE = ['r13', 'r14', 'r15', 'r16', 'r23', 'r24', 'r25', 'r26'];
  const want = { curtain: 0, screen: 0 }, now = { curtain: 0, screen: 0 }; let washOn = 0;
  [[-1, 11.6], [-3.4, 11.6], [-5.6, 9.6]].forEach(([z, w]) => add(box(w, .07, .07), mat('#7c879b'), 0, 6.75, z, null, null));

  // Soft round light texture
  const tc = document.createElement('canvas'); tc.width = tc.height = 128;
  const g2 = tc.getContext('2d'), gr = g2.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, '#fff'); gr.addColorStop(.45, '#999'); gr.addColorStop(1, '#000');
  g2.fillStyle = gr; g2.fillRect(0, 0, 128, 128);
  const tex = new T.CanvasTexture(tc);
  const clip = [new T.Plane(new T.Vector3(1, 0, 0), 7.9), new T.Plane(new T.Vector3(-1, 0, 0), 7.9), new T.Plane(new T.Vector3(0, 0, -1), 1.4), new T.Plane(new T.Vector3(0, 0, 1), 7.4), new T.Plane(new T.Vector3(0, 1, 0), -1)];
  const glow = o => new T.MeshBasicMaterial(Object.assign({ color: 0, transparent: true, blending: T.AdditiveBlending, depthWrite: false }, o));
  const GAIN = { panel: [.34, .045], par: [.8, .16], spot: [.42, .1], cyc: [.75, .05] }; // floor pool, beam

  const units = {}, hits = [], X = i => -5.4 + (i - 1) * (10.8 / 7);
  FIX.forEach(f => {
    let p, t, r;
    if (f.type === 'spot') {
      const side = f.n <= 4 ? -1 : 1, k = (f.n - 1) % 4;
      p = [side * 10.6, 6.9 - k * 1.15, 6]; r = 2.3; // one column per wall
      const sx = { stepsL: -5, stepsC: 0, stepsR: 5 }[f.aim];
      t = sx === undefined ? [-5.25 + (f.aim[4] - 1) * 3.5, 1, .7] : [sx, .5, 2.55];
    } else if (f.type === 'cyc') { p = [-4.2 + (f.n - 1) * 2.8, 6.4, -5.6]; t = [p[0], 3.6, -7.4]; r = 2.9; }
    else {
      const z = f.page === 1 ? -1 : -3.4;
      p = [X(f.n), 6.35, z]; t = f.id === 'r18' ? [5.3, 1, .75] : [X(f.n) * .85, 1, z - .7]; r = f.type === 'par' ? 1.7 : 2.3;
    }
    const P = new T.Vector3(...p), A = new T.Vector3(...t), g = new T.Group(); g.position.copy(P); scene.add(g); g.lookAt(A);
    const body = mat('#3a4354'), lens = new T.MeshBasicMaterial({ color: '#59647a' });
    if (f.type === 'par' || f.type === 'spot') {
      const len = f.type === 'spot' ? .95 : .45, rad = f.type === 'spot' ? .24 : .32;
      add(new T.CylinderGeometry(rad, rad * .8, len, 16), body, 0, 0, 0, g).rotation.x = Math.PI / 2;
      add(new T.CircleGeometry(rad * .86, 20), lens, 0, 0, len / 2 + .02, g, null);
    } else {
      const w = f.type === 'cyc' ? 1.2 : .72, h = .56;
      add(box(w, h, .16), body, 0, 0, 0, g);
      add(new T.PlaneGeometry(w * .86, h * .8), lens, 0, 0, .1, g, null);
      [-1, 1].forEach(s => { add(new T.PlaneGeometry(.3, h), mat('#262d3b', { side: T.DoubleSide }), s * (w / 2 + .1), 0, .19, g).rotation.y = -s * .95; });
    }
    const hit = add(new T.SphereGeometry(.62, 8, 6), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), 0, 0, 0, g, null);
    hit.userData.id = f.id; hits.push(hit);
    const glare = new T.Sprite(new T.SpriteMaterial({ map: tex, color: 0, blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
    glare.position.z = .55; glare.scale.setScalar(f.type === 'spot' ? 1.5 : 1.1); glare.visible = false; g.add(glare);
    const ring = new T.Mesh(new T.TorusGeometry(.75, .04, 6, 32), new T.MeshBasicMaterial({ color: '#ffc94d' })); ring.visible = false; g.add(ring);

    const pool = glow({ map: tex, clippingPlanes: clip }), pm = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), pool);
    if (f.type === 'cyc') { pm.position.set(p[0], 3.9, -7.33); pm.scale.y = 1.25; }
    else if (t[1] < 1) { // on the steps: lie along the slope, drawn over the step edges
      pool.clippingPlanes = [clip[0], clip[1]]; pool.depthTest = false;
      pm.rotation.x = -Math.PI / 2 + .41; pm.position.set(t[0], .55, t[2]); pm.scale.set(1.2, .5, 1);
    } else { pm.rotation.x = -Math.PI / 2; pm.position.set(t[0], 1.02 + hits.length * .0008, t[2]); if (f.type === 'spot') pm.scale.y = 1.25; }
    scene.add(pm);

    const len = P.distanceTo(A), cg = new T.CylinderGeometry(.2, r * .62, len, 20, 1, true), n = cg.attributes.position.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) col.fill(cg.attributes.position.getY(i) > 0 ? 1 : .1, i * 3, i * 3 + 3);
    cg.setAttribute('color', new T.BufferAttribute(col, 3));
    const beam = glow({ vertexColors: true, side: T.DoubleSide }), bm = new T.Mesh(cg, beam);
    bm.position.copy(P).lerp(A, .5); bm.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), P.clone().sub(A).normalize()); scene.add(bm);
    units[f.id] = { glare, pos: P, fwd: A.clone().sub(P).normalize(), tgt: new T.Vector3(t[0], 0, t[2]), r, lens, pool, beam, pm, bm, ring, col: new T.Color(0, 0, 0), gain: GAIN[f.type] };
  });

  const tags = [['Control room, lighting console', 0, 7.35, 25.8], ['Left wall spotlights', -10.8, 7.5, 6], ['Right wall spotlights', 10.8, 7.5, 6], ['Stage row 1', -4.6, 7, -1], ['Stage row 2', -.4, 7, -3.4], ['Stage row 3, cyclorama', 4.4, 7, -5.6], ['Rostrum', 5.3, 2.3, .75]]
    .map(([s, ...p]) => { const e = document.createElement('span'); e.textContent = s; labelBox.append(e); return { e, w: e.offsetWidth / 2 + 6, p: new T.Vector3(...p) }; });

  const CAMS = { corner: [-13, 15, 25, .8, 1.6, 2.4], front: [0, 1.2, 18, 0, 2.8, 0], top: [0, 33, 4, 0, 0, 3], stage: [0, 2.6, .8, 0, 2.55, 1.3], booth: [0, 6.4, 25.7, 0, 6.29, 25.2] };
  let dirty = true, W = 0, H = 0, view = 'corner', moved = false;
  function fit() { // keep the whole hall in frame on narrow screens
    const c = CAMS[view], t = new T.Vector3(c[3], c[4], c[5]), eye = view === 'stage' || view === 'booth', k = eye ? 1 : Math.max(1, 1.5 / cam.aspect);
    // From the stage: stand at a presenter's eye height and look around, rather than circle the hall
    ctl.maxDistance = 50 * k; ctl.minDistance = eye ? .1 : 8; ctl.enableZoom = !eye; ctl.rotateSpeed = eye ? -.4 : 1;
    cam.fov = view === 'stage' ? 78 : view === 'booth' ? 44 : 38; cam.updateProjectionMatrix();
    for (const id in units) units[id].bm.material.visible = view !== 'stage'; // no haze when standing in the beams
    cam.position.set(c[0], c[1], c[2]).sub(t).multiplyScalar(k).add(t); ctl.target.copy(t); ctl.update(); dirty = true;
  }
  ctl.addEventListener('change', () => { dirty = true; });
  ctl.addEventListener('start', () => { moved = true; });
  function size() {
    const b = canvas.parentElement; if (b.clientWidth === W && b.clientHeight === H) return;
    W = b.clientWidth; H = b.clientHeight; renderer.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix(); dirty = true; if (!moved) fit();
  }
  new ResizeObserver(size).observe(canvas.parentElement);

  let down = null;
  canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = canvas.getBoundingClientRect(), rc = new T.Raycaster();
    rc.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    const h = rc.intersectObjects(hits)[0]; if (h) onPick(h.object.userData.id);
  });

  const v = new T.Vector3(), off = new T.Color('#59647a'), avg = new T.Color(), white = new T.Color('#c9d6f5');
  size(); fit();
  return {
    view(n) { view = n; moved = false; fit(); },
    zoom(k) { moved = true; cam.position.sub(ctl.target).multiplyScalar(k).add(ctl.target); ctl.update(); dirty = true; },
    stage(o) { want.curtain = o.curtain ? 1 : 0; want.screen = { up: 0, third: 1 / 3, full: 1 }[o.screen]; panelG.visible = o.panel; dirty = true; },
    select(id) { for (const k in units) units[k].ring.visible = k === id; dirty = true; },
    frame(out, changed) { // out: { id: [r, g, b] }, already scaled by brightness
      if (changed) {
        avg.setRGB(0, 0, 0);
        for (const k in units) {
          const u = units[k], c = out[k], lit = Math.max(...c);
          u.col.setRGB(c[0], c[1], c[2]); u.pm.visible = u.bm.visible = lit > .004;
          u.pool.color.copy(u.col).multiplyScalar(u.gain[0]); u.beam.color.copy(u.col).multiplyScalar(u.gain[1]);
          u.lens.color.copy(off).lerp(u.col, Math.min(1, lit * 1.5)); avg.add(u.col);
        }
        avg.multiplyScalar(1 / FIX.length);
        const a = Math.max(avg.r, avg.g, avg.b);
        hemi.color.copy(white).lerp(avg.clone().multiplyScalar(1 / (a || 1)), a * .5); hemi.intensity = .6 + a * .5;
        props.forEach(o => {
          o.m.emissive.setRGB(0, 0, 0);
          for (const k in units) { const u = units[k], d = Math.hypot(o.p.x - u.tgt.x, o.p.z - u.tgt.z); if (d < u.r) o.m.emissive.add(u.col.clone().multiplyScalar(.22 * (1 - d / u.r))); }
        });
        const sp = new T.Color(); for (let i = 1; i <= 8; i++) sp.add(units['s' + i].col);
        curtainMat.emissive.copy(sp).multiplyScalar(.06);
        const w = Math.max(...CENTRE.map(k => Math.max(out[k][0], out[k][1], out[k][2])));
        washMat.color.setScalar(w * .85); washOn = w; dirty = true;
      }
      for (const k in want) { // curtain and screen move over about a second
        const d = want[k] - now[k]; if (!d) continue;
        now[k] = Math.abs(d) < .005 ? want[k] : now[k] + d * .08; dirty = true;
      }
      halves.forEach((m, i) => { m.scale.x = (i ? -1 : 1) * (.13 + .87 * now.curtain); });
      screenG.scale.y = Math.max(.001, now.screen); screenG.visible = now.screen > .002;
      stex.repeat.y = Math.max(.001, now.screen); stex.offset.y = 1 - stex.repeat.y;
      washMat.color.setScalar(now.screen > .95 ? washOn * .85 : 0); // the lights wash out the full screen
      if (!dirty) return;
      dirty = false;
      for (const k in units) { // a light shining towards the camera dazzles, as it does for a presenter
        const u = units[k], lit = Math.max(u.col.r, u.col.g, u.col.b);
        const d = lit > .004 ? Math.max(0, u.fwd.dot(v.copy(cam.position).sub(u.pos).normalize())) : 0;
        u.glare.visible = d > .5; if (u.glare.visible) u.glare.material.color.copy(u.col).multiplyScalar(Math.pow(d, 6) * 1.1);
      }
      renderer.render(scene, cam);
      tags.forEach(t => {
        v.copy(t.p).project(cam); t.e.hidden = v.z > 1 || (t.p.z > 25 && (cam.position.z > 25.5 || view === 'booth')) || (1 - v.y) / 2 * H < 95; // behind the camera, the control room seen from behind or inside, or up in the title area
        t.e.style.transform = `translate(${Math.min(W - t.w, Math.max(t.w, (v.x + 1) / 2 * W))}px,${(1 - v.y) / 2 * H}px) translate(-50%,calc(-100% - 12px))`;
      });
    }
  };
};
