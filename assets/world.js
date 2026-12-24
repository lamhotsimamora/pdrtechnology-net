/* PDR Technology - dunia 3D interaktif + mode VR (three.js r128)
   createWorld(canvas, {labels, notes, start, onSelect}) */
(function () {
  const TAU = Math.PI * 2, R = 7;
  window.createWorld = function (canvas, opt) {
    const T = window.THREE;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = Math.min(innerWidth, innerHeight) < 620;
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.capture });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.6 : 1.8));
    const scene = new T.Scene();
    scene.fog = new T.Fog(0x2a5fa8, 24, 78);
    const camera = new T.PerspectiveCamera(36, 1, 0.1, 200);

    /* ---------- langit ---------- */
    const sky = new T.Mesh(new T.SphereGeometry(110, 24, 16), new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying float h;void main(){vec3 a=vec3(.19,.42,.74),b=vec3(.05,.17,.42),c=vec3(.02,.055,.15);vec3 k=mix(a,b,smoothstep(-.02,.16,h));k=mix(k,c,smoothstep(.14,.55,h));gl_FragColor=vec4(k,1.);}'
    }));
    scene.add(sky);
    const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);
    const sp = [];
    for (let i = 0; i < 520; i++) { const a = rnd() * TAU, y = .16 + rnd() * .8, r = Math.sqrt(1 - y * y); sp.push(Math.cos(a) * r * 100, y * 100, Math.sin(a) * r * 100); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
    scene.add(new T.Points(sg, new T.PointsMaterial({ color: 0xdcecff, size: 1.5, sizeAttenuation: false, fog: false, transparent: true, opacity: .8 })));

    scene.add(new T.HemisphereLight(0x8fc0ff, 0x16305a, .95));
    const moon = new T.DirectionalLight(0xcfe3ff, .95); moon.position.set(-9, 14, 8); scene.add(moon);

    /* ---------- bahan ---------- */
    const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .75, metalness: .05, flatShading: true }, o));
    const G = c => new T.MeshBasicMaterial({ color: c });
    const white = M(0xe9f1ff), steel = M(0x9db4d6, { metalness: .35, roughness: .5 }), dark = M(0x14233f), blue = M(0x0a5cff, { roughness: .45 }), red = M(0xe5484d), wood = M(0xb98a5a);
    const glow = G(0x4db8ff), warm = G(0xffc56b), pad = M(0x1d4279), soil = M(0x10294b);
    const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const k = new T.Mesh(new T.BoxGeometry(w, h, d), m); k.position.set(x, y, z); return k; };
    const cyl = (a, b, h, m, x = 0, y = 0, z = 0, n = 12) => { const k = new T.Mesh(new T.CylinderGeometry(a, b, h, n), m); k.position.set(x, y, z); return k; };
    const bar = (p, q, r, m) => { const a = new T.Vector3(...p), b = new T.Vector3(...q), k = cyl(r, r, a.distanceTo(b), m, 0, 0, 0, 5); k.position.copy(a).lerp(b, .5); k.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize()); return k; };
    const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; };

    /* ---------- tanah, bukit, kebun sawit ---------- */
    const ground = new T.Mesh(new T.CircleGeometry(100, 48), soil); ground.rotation.x = -Math.PI / 2; scene.add(ground);
    const plaza = cyl(10.4, 10.6, .24, M(0x163564), 0, .02, 0, 56); scene.add(plaza);
    const ring = new T.Mesh(new T.RingGeometry(10.1, 10.22, 72), G(0x3f9dff)); ring.rotation.x = -Math.PI / 2; ring.position.y = .15; scene.add(ring);
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * TAU, h = 5 + rnd() * 9, k = new T.Mesh(new T.ConeGeometry(11 + rnd() * 8, h, 7), M(0x2a5c96));
      k.position.set(Math.cos(a) * 66, h / 2 - 1, Math.sin(a) * 66); k.rotation.y = rnd() * 3; scene.add(k);
    }
    const leaf = []; for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU, c = Math.cos(a), s = Math.sin(a), w = .2, P = (r, y, o) => [c * r - s * o, y, s * r + c * o];
      const p0 = P(0, 0, 0), l = P(.6, .34, w), n = P(.6, .34, -w), m = P(.62, .42, 0), e = P(1.3, -.18, 0);
      leaf.push(...p0, ...l, ...m, ...p0, ...m, ...n, ...l, ...e, ...m, ...m, ...e, ...n);
    }
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(leaf, 3)); lg.computeVertexNormals();
    const spots = [];
    for (let x = -46; x <= 46; x += 3.3) for (let z = -46; z <= 46; z += 3.3) { const px = x + (Math.round(z / 3.3) % 2) * 1.6, d = Math.hypot(px, z); if (d > 24.5 && d < 46) spots.push([px, z, .95 + rnd() * .5]); }
    for (let i = 0; i < 7; i++) { const a = (i + .5) / 7 * TAU; spots.push([Math.sin(a) * 9.3, Math.cos(a) * 9.3, .72]); }
    const trunks = new T.InstancedMesh(new T.CylinderGeometry(.1, .17, 1.7, 6), M(0x3b4f6e), spots.length), crowns = new T.InstancedMesh(lg, M(0x2f8f78, { side: T.DoubleSide }), spots.length), o3 = new T.Object3D();
    spots.forEach(([x, z, s], i) => { o3.scale.setScalar(s); o3.rotation.y = rnd() * 6; o3.position.set(x, .85 * s, z); o3.updateMatrix(); trunks.setMatrixAt(i, o3.matrix); o3.position.y = 1.7 * s; o3.updateMatrix(); crowns.setMatrixAt(i, o3.matrix); });
    scene.add(trunks, crowns);

    /* ---------- pusat jaringan ---------- */
    scene.add(cyl(1.25, 1.4, .3, blue, 0, .25, 0, 32));
    const logo = new T.Mesh(new T.CircleGeometry(1.12, 40), new T.MeshBasicMaterial({ map: tex(256, 256, (g) => { g.fillStyle = '#071226'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#4db8ff'; g.lineWidth = 9; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.font = '800 84px Arial'; g.textAlign = 'center'; g.fillText('PDR', 128, 156); }) }));
    logo.rotation.x = -Math.PI / 2; logo.position.y = .41; scene.add(logo);

    const spin = [], tick = [], items = [];
    const make = {
      cctv(g) {
        g.add(cyl(.09, .13, 3.1, white, 0, 1.55, 0), box(1.1, .09, .09, white, .5, 2.95, 0), box(.7, .62, .34, white, 0, 1.2, .16), box(.5, .06, .02, glow, 0, 1.35, .34));
        const h = new T.Group(); h.position.set(1, 2.86, 0);
        h.add(cyl(.26, .3, .22, white, 0, 0, 0, 18));
        const ball = new T.Mesh(new T.SphereGeometry(.27, 18, 12), dark); ball.position.y = -.17; h.add(ball);
        const eye = cyl(.1, .1, .1, glow, 0, -.22, .24); eye.rotation.x = Math.PI / 2; h.add(eye);
        const cone = new T.Mesh(new T.ConeGeometry(1.15, 3.1, 24, 1, true), new T.MeshBasicMaterial({ color: 0x66c2ff, transparent: true, opacity: .16, side: T.DoubleSide, depthWrite: false }));
        cone.position.set(0, -1.35, 1.1); cone.rotation.x = -.72; h.add(cone); g.add(h);
        const b = new T.Group(); b.position.set(-1, 2.35, .1); b.add(box(.34, .32, .85, white, 0, 0, .2), box(.4, .05, 1, blue, 0, .2, .24)); const l = cyl(.12, .12, .06, dark, 0, 0, .64); l.rotation.x = Math.PI / 2; b.add(l); b.rotation.set(.25, -.4, 0); g.add(b, bar([0, 2.4, 0], [-.95, 2.4, .05], .05, white));
        tick.push(t => { h.rotation.y = Math.sin(t * .6) * .9; });
      },
      internet(g) {
        const H = 7.4, w = y => .95 - .72 * y / H, c = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
        c.forEach(([x, z], i) => {
          g.add(bar([x * w(0), 0, z * w(0)], [x * w(H), H, z * w(H)], .055, i % 2 ? white : steel));
          const [X, Z] = c[(i + 1) % 4];
          for (let k = 0; k < 7; k++) { const y = k * H / 7, y2 = (k + 1) * H / 7, m = k % 2 ? red : white; g.add(bar([x * w(y), y, z * w(y)], [X * w(y2), y2, Z * w(y2)], .028, m), bar([x * w(y2), y2, z * w(y2)], [X * w(y2), y2, Z * w(y2)], .028, m)); }
        });
        [[5.9, 0, .55], [5.1, 2.2, .45], [6.5, -2, .4]].forEach(([y, a, r]) => { const d = new T.Mesh(new T.SphereGeometry(r, 18, 10, 0, TAU, 0, 1.05), M(0xf4f8ff, { side: T.DoubleSide })); const k = new T.Group(); d.rotation.x = -Math.PI / 2; d.position.z = -.05; k.add(d, bar([0, 0, -.5], [0, 0, .18], .03, steel)); k.position.set(Math.sin(a) * .75, y, Math.cos(a) * .75); k.rotation.y = a; g.add(k); });
        [-1, 0, 1].forEach(i => { const a = i * 2.1; g.add(box(.16, .95, .1, white, Math.sin(a) * .4, 6.95, Math.cos(a) * .4)); });
        const lamp = new T.Mesh(new T.SphereGeometry(.13, 10, 8), G(0xff5a5f)); lamp.position.y = H + .35; g.add(bar([0, H, 0], [0, H + .3, 0], .03, steel), lamp);
        tick.push(t => { lamp.scale.setScalar(Math.sin(t * 3) > 0 ? 1.35 : .7); });
        [0, 1, 2].forEach(i => { const k = new T.Mesh(new T.TorusGeometry(1, .018, 6, 48), new T.MeshBasicMaterial({ color: 0x7fd0ff, transparent: true })); k.rotation.x = Math.PI / 2; k.position.y = 6.4; g.add(k); tick.push(t => { const p = (t * .28 + i / 3) % 1; k.scale.setScalar(.6 + p * 2.6); k.material.opacity = (1 - p) * .75; }); });
      },
      server(g) {
        [-.78, .78].forEach((x, r) => {
          g.add(box(1.3, 3, 1.1, dark, x, 1.5, 0), box(1.36, .1, 1.16, blue, x, 3.04, 0));
          for (let i = 0; i < 9; i++) { const y = .36 + i * .3; g.add(box(1.12, .22, .06, i === 4 ? steel : M(0x2a426d), x, y, .56)); for (let k = 0; k < 4; k++) { const l = box(.06, .06, .03, [glow, G(0x5ef2b0), warm, glow][(i + k + r) % 4], x - .42 + k * .13, y, .6); g.add(l); const f = 1 + rnd() * 5, q = rnd() * 6; if (k < 3) tick.push(t => { l.visible = Math.sin(t * f + q) > -.4; }); } g.add(box(.4, .03, .02, G(0x3b6fb8), x + .28, y, .6)); }
        });
      },
      website(g) {
        const t = tex(1024, 640, (c, w, h) => {
          c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#dfe9fb'; c.fillRect(0, 0, w, 58); ['#ff6b6b', '#ffc56b', '#4fd19b'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(34 + i * 32, 29, 10, 0, 7); c.fill(); });
          c.fillStyle = '#fff'; c.fillRect(150, 13, 640, 32); c.fillStyle = '#26406f'; c.font = '600 22px Arial'; c.fillText('www.pdrtechnology.net', 168, 37);
          c.fillStyle = '#0a5cff'; c.fillRect(0, 58, w, 330); c.fillStyle = '#fff'; c.font = '800 62px Arial'; c.fillText('PDR Technology', 56, 176); c.fillStyle = '#cfe2ff'; c.fillRect(58, 214, 420, 16); c.fillRect(58, 244, 340, 16); c.fillStyle = '#fff'; c.fillRect(58, 292, 190, 52); c.fillStyle = '#071226'; c.fillRect(640, 110, 310, 226); c.fillStyle = '#4db8ff'; [60, 110, 84, 150, 190].forEach((v, i) => c.fillRect(668 + i * 54, 318 - v, 34, v));
          [0, 1, 2].forEach(i => { c.fillStyle = '#eaf1ff'; c.fillRect(56 + i * 312, 424, 288, 180); c.fillStyle = '#0a5cff'; c.fillRect(80 + i * 312, 448, 44, 44); c.fillStyle = '#9db4d6'; c.fillRect(80 + i * 312, 514, 200, 14); c.fillRect(80 + i * 312, 542, 150, 14); });
        });
        g.add(box(3.5, 2.24, .14, dark, 0, 2.05, 0)); const s = new T.Mesh(new T.PlaneGeometry(3.34, 2.09), new T.MeshBasicMaterial({ map: t })); s.position.set(0, 2.05, .08); g.add(s, box(.12, 1, .12, steel, -1.2, .5, 0), box(.12, 1, .12, steel, 1.2, .5, 0), box(3.2, .1, .8, white, 0, .1, 0));
      },
      software(g) {
        const t = tex(768, 480, (c, w, h) => { c.fillStyle = '#0a1a36'; c.fillRect(0, 0, w, h); c.fillStyle = '#10264d'; c.fillRect(0, 0, 150, h); const k = ['#4db8ff', '#ffc56b', '#e9f1ff', '#5ef2b0']; for (let i = 0; i < 13; i++) { let x = 180 + [0, 1, 2, 2, 3, 2, 1, 0, 0, 1, 2, 1, 0][i] * 34; for (let j = 0; j < 3; j++) { const L = 50 + rnd() * 120; c.fillStyle = k[(i + j) % 4]; c.fillRect(x, 30 + i * 34, L, 13); x += L + 14; } } c.fillStyle = '#35558c'; for (let i = 0; i < 9; i++) c.fillRect(20, 34 + i * 40, 60 + rnd() * 50, 11); });
        g.add(box(3.4, .12, 1.7, wood, 0, 1, 0)); [[-1.5, -.7], [1.5, -.7], [-1.5, .7], [1.5, .7]].forEach(([x, z]) => g.add(box(.1, 1, .1, steel, x, .5, z)));
        g.add(box(1.9, .07, 1.15, steel, -.3, 1.1, .12), box(1.6, .02, .5, dark, -.3, 1.145, 0)); const l = new T.Group(); l.position.set(-.3, 1.12, -.44); l.rotation.x = -.24; l.add(box(1.95, 1.3, .06, steel, 0, .66, 0)); const s = new T.Mesh(new T.PlaneGeometry(1.8, 1.13), new T.MeshBasicMaterial({ map: t })); s.position.set(0, .67, .035); l.add(s); g.add(l);
        const p = new T.Group(); p.position.set(1.15, 1.6, .2); p.rotation.set(-.15, -.25, 0); p.add(box(.52, 1.02, .07, dark), box(.45, .9, .02, G(0x0a5cff), 0, 0, .035)); [.26, .04, -.18].forEach((y, i) => p.add(box(.34, .13, .01, i ? G(0xe9f1ff) : warm, 0, y, .05))); g.add(p);
      },
      drone(g) {
        g.add(cyl(1.25, 1.35, .14, white, 0, .1, 0, 32)); const hh = new T.Mesh(new T.RingGeometry(.86, .98, 40), blue); hh.rotation.x = -Math.PI / 2; hh.position.y = .19; g.add(hh, box(.12, .02, .8, blue, -.25, .19, 0), box(.12, .02, .8, blue, .25, .19, 0), box(.5, .02, .12, blue, 0, .19, 0));
        const d = new T.Group(); d.add(box(.62, .24, 1.05, white), box(.4, .08, .6, blue, 0, .15, 0), box(.24, .2, .2, dark, 0, -.12, .55), cyl(.06, .06, .06, glow, 0, -.12, .67));
        [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([x, z]) => { d.add(bar([x * .2, 0, z * .3], [x * .95, .08, z * .85], .05, steel), cyl(.09, .09, .2, dark, x * .95, .12, z * .85)); const r = new T.Group(); r.position.set(x * .95, .25, z * .85); r.add(box(1.05, .015, .09, white)); const disc = new T.Mesh(new T.CircleGeometry(.54, 24), new T.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: .2, side: T.DoubleSide, depthWrite: false })); disc.rotation.x = -Math.PI / 2; r.add(disc); d.add(r); spin.push(r); });
        const beam = new T.Mesh(new T.ConeGeometry(1.1, 2.5, 4, 1, true), new T.MeshBasicMaterial({ color: 0xffd08a, transparent: true, opacity: .17, side: T.DoubleSide, depthWrite: false })); beam.position.y = -1.35; d.add(beam); g.add(d); d.position.y = 3;
        tick.push(t => { d.position.set(Math.sin(t * .5) * .55, 3 + Math.sin(t * 1.3) * .16, Math.cos(t * .5) * .3); d.rotation.set(.05, Math.sin(t * .3) * .5, Math.sin(t * .5) * .08); });
      },
      konsultan(g) {
        [[-1.6, -1.1], [1.6, -1.1], [-1.6, 1.1], [1.6, 1.1]].forEach(([x, z]) => g.add(box(.11, 2.6, .11, white, x, 1.3, z)));
        const roof = new T.Mesh(new T.ConeGeometry(2.75, 1.05, 4), blue); roof.rotation.y = Math.PI / 4; roof.scale.z = .8; roof.position.y = 3.1; g.add(roof, box(3.5, .1, 2.5, wood, 0, .1, 0), cyl(.72, .72, .08, white, 0, .92, .2, 24), cyl(.07, .07, .8, steel, 0, .5, .2));
        const t = tex(512, 320, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#0a5cff'; [70, 120, 160, 220].forEach((v, i) => c.fillRect(60 + i * 100, 280 - v, 60, v)); c.strokeStyle = '#ff9d2e'; c.lineWidth = 10; c.beginPath(); c.moveTo(60, 180); c.lineTo(190, 130); c.lineTo(290, 110); c.lineTo(440, 36); c.stroke(); });
        const s = new T.Mesh(new T.PlaneGeometry(1.7, 1.06), new T.MeshBasicMaterial({ map: t, side: T.DoubleSide })); s.position.set(0, 1.72, -1.02); g.add(box(1.82, 1.18, .06, dark, 0, 1.72, -1.08), s);
        [[-1.02, blue, .5], [1.02, M(0xffb03a), -.5]].forEach(([x, m, r]) => { const p = new T.Group(); p.position.set(x, .12, .25); p.rotation.y = r; const hd = new T.Mesh(new T.SphereGeometry(.2, 14, 10), M(0xd9a27a)); hd.position.y = 1.34; const hair = new T.Mesh(new T.SphereGeometry(.215, 14, 8, 0, TAU, 0, 1.4), dark); hair.position.set(0, 1.37, -.02); p.add(cyl(.17, .27, .78, m, 0, .78, 0), cyl(.2, .2, .4, dark, 0, .22, 0), hd, hair); g.add(p); });
        const lamp = new T.PointLight(0xffc56b, .9, 6); lamp.position.set(0, 2.3, .4); g.add(lamp);
        const bulb = new T.Mesh(new T.SphereGeometry(.12, 10, 8), warm); bulb.position.set(0, 2.45, .2); g.add(bulb);
      }
    };
    const heights = { cctv: 3.9, internet: 8.7, server: 3.9, website: 4, software: 3.4, drone: 4.6, konsultan: 4.5 };
    const wrap = (g, s, x, y, w, lh) => { let l = ''; s.split(' ').forEach(k => { if (g.measureText(l + k).width > w) { g.fillText(l, x, y); y += lh; l = ''; } l += k + ' '; }); g.fillText(l, x, y); };
    const sprite = (t, w, h) => { const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthTest: false, fog: false })); s.scale.set(w, h, 1); s.renderOrder = 9; return s; };
    const F = '"Red Hat Display",Arial,sans-serif';
    const hits = [], pulses = [];
    opt.order.forEach((id, i) => {
      const a = i / opt.order.length * TAU, g = new T.Group(); g.position.set(Math.sin(a) * R, .14, Math.cos(a) * R); g.rotation.y = a;
      g.add(cyl(2.02, 2.1, .1, pad, 0, 0, 0, 32)); const halo = new T.Mesh(new T.RingGeometry(2.0, 2.1, 48), G(0x4db8ff)); halo.rotation.x = -Math.PI / 2; halo.position.y = .07; g.add(halo);
      make[id](g); scene.add(g);
      const hit = cyl(2, 2, heights[id], new T.MeshBasicMaterial({ visible: false }), 0, heights[id] / 2, 0, 8); hit.userData.i = i; g.add(hit); hits.push(hit);
      const lab = sprite(tex(512, 112, (c) => { c.font = '700 50px ' + F; const w = Math.min(500, c.measureText(opt.labels[i]).width + 64); c.fillStyle = 'rgba(7,18,38,.86)'; c.beginPath(); const x = 256 - w / 2; c.moveTo(x + 20, 8); c.arcTo(x + w, 8, x + w, 104, 20); c.arcTo(x + w, 104, x, 104, 20); c.arcTo(x, 104, x, 8, 20); c.arcTo(x, 8, x + w, 8, 20); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(opt.labels[i], 256, 74); }), 3, .656);
      lab.position.y = heights[id] + .35; g.add(lab);
      const card = sprite(tex(768, 330, (c) => { c.fillStyle = 'rgba(7,18,38,.94)'; c.fillRect(0, 0, 768, 330); c.fillStyle = '#0a5cff'; c.fillRect(0, 0, 768, 96); c.fillStyle = '#fff'; c.font = '800 50px ' + F; c.fillText(opt.labels[i], 40, 66); c.font = '500 36px ' + F; c.fillStyle = '#dcebff'; wrap(c, opt.notes[i], 40, 156, 690, 50); }), 3.9, 1.676);
      card.position.y = Math.min(heights[id], 4.4) + .9; card.visible = false; g.add(card);
      items.push({ turn: ['website', 'software', 'server', 'konsultan'].includes(id), id, a, g, halo, lab, card, h: heights[id] });
      const u = new T.Vector3(Math.sin(a), 0, Math.cos(a)), curve = new T.QuadraticBezierCurve3(u.clone().multiplyScalar(1.3).setY(.25), u.clone().multiplyScalar(3.2).setY(1.1), u.clone().multiplyScalar(5).setY(.25));
      scene.add(new T.Mesh(new T.TubeGeometry(curve, 20, .04, 6), G(0x2f8dff)));
      for (let k = 0; k < 2; k++) { const p = new T.Mesh(new T.SphereGeometry(.1, 8, 6), G(0xffffff)); scene.add(p); pulses.push({ p, curve, o: k / 2 + i * .13, s: k ? 1 : -1 }); }
    });

    /* ---------- kamera ---------- */
    let th = opt.start == null ? .32 : opt.start, ph = 1.17, sel = -1, touched = false, vr = false, stereoOn = false, yaw = 0, pitch = 0, W = 2, H = 1, lift = -.17;
    const cur = { t: new T.Vector3(0, 2.3, 0), r: 24, th, ph }, goal = { t: new T.Vector3(0, 2.3, 0), r: 24 };
    const wide = () => W / H > 1.15;
    function aim() {
      if (sel < 0) { goal.t.set(0, wide() ? 2.4 : 2.1, 0); goal.r = wide() ? 28.5 : Math.min(38, 21 / Math.min(1, W / H) * .92); }
      else { const k = items[sel]; goal.t.copy(k.g.position).setY(k.id === 'internet' ? 4 : 1.9); goal.r = (k.id === 'internet' ? 15 : 10) * (wide() ? 1 : 1.25); }
    }
    function size() {
      const b = canvas.parentElement.getBoundingClientRect(); W = Math.max(2, b.width); H = Math.max(2, b.height);
      renderer.setSize(W, H, false); camera.aspect = W / H; camera.fov = vr ? (stereoOn ? 78 : 66) : 36;
      if (vr) camera.clearViewOffset(); else if (wide()) camera.setViewOffset(W, H, -W * .23, 0, W, H); else camera.setViewOffset(W, H, 0, H * lift, W, H);
      camera.updateProjectionMatrix(); aim(); wake();
    }
    const ro = new ResizeObserver(size); ro.observe(canvas.parentElement);
    const near = (a, b) => { while (a - b > Math.PI) a -= TAU; while (b - a > Math.PI) a += TAU; return a; };
    function select(i, quiet) { sel = i; if (i >= 0) { touched = true; th = near(items[i].a + (items[i].id === 'internet' ? .35 : .38), cur.th); ph = 1.3; } else ph = 1.17; aim(); items.forEach((k, n) => { k.halo.material.color.set(n === i ? 0xffc56b : 0x4db8ff); k.lab.visible = i < 0; }); if (!quiet) opt.onSelect && opt.onSelect(i); wake(); }

    /* ---------- input ---------- */
    let down = null, moved = 0; const ray = new T.Raycaster(), v2 = new T.Vector2();
    const on = (e, f, x = canvas, o) => { x.addEventListener(e, f, o); off.push(() => x.removeEventListener(e, f, o)); }, off = [];
    on('pointerdown', e => { down = [e.clientX, e.clientY]; moved = 0; });
    on('pointermove', e => { if (!down) return; const dx = e.clientX - down[0], dy = e.clientY - down[1]; down = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy); touched = true; if (vr) { yaw += dx * .004; pitch = Math.max(-1.1, Math.min(1.1, pitch + dy * .004)); } else { th -= dx * .006; ph = Math.max(.75, Math.min(1.42, ph - dy * .004)); } wake(); }, window);
    on('pointerup', e => { if (down && moved < 7 && e.target === canvas && !vr) { const b = canvas.getBoundingClientRect(); v2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(v2, camera); const h = ray.intersectObjects(hits)[0]; if (h) select(h.object.userData.i); } down = null; }, window);
    on('pointercancel', () => { down = null; }, window);
    on('keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!s) return; e.preventDefault(); if (vr) { yaw -= s * .2; wake(); } else select(((sel < 0 ? (s > 0 ? -1 : 0) : sel) + s + items.length) % items.length); });

    /* ---------- mode VR: dua mata + sensor gerak ---------- */
    const stereo = new T.StereoCamera(); stereo.aspect = .5; stereo.eyeSep = .11;
    const q0 = new T.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), qs = new T.Quaternion(), qd = new T.Quaternion(), eu = new T.Euler(), zz = new T.Vector3(0, 0, 1), up = new T.Vector3(0, 1, 0); let dev = null, yaw0 = null, gaze = -1;
    const orient = e => { if (e.alpha != null) dev = e; };
    const reticle = new T.Mesh(new T.RingGeometry(.018, .026, 28), new T.MeshBasicMaterial({ color: 0xffffff, depthTest: false, fog: false })); reticle.position.z = -5; reticle.scale.setScalar(3.1); reticle.renderOrder = 20; reticle.visible = false; camera.add(reticle); scene.add(camera);
    function setVR(a, s) {
      vr = a; stereoOn = a && s; items.forEach(k => { k.g.rotation.y = a ? k.a + Math.PI : k.a; k.card.visible = false; k.lab.visible = true; k.lab.position.y = a ? Math.min(k.h, 4.4) + .35 : k.h + .35; }); reticle.visible = a; gaze = -1; yaw0 = null;
      if (a) { sel = -1; yaw = -Math.PI + items[0].a; pitch = 0; addEventListener('deviceorientation', orient); } else { removeEventListener('deviceorientation', orient); dev = null; select(-1, true); camera.up.set(0, 1, 0); }
      size(); wake();
    }
    function look() {
      camera.position.set(0, 2.15, 0);
      if (dev) {
        const d = Math.PI / 180, o = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * d; eu.set(dev.beta * d, dev.alpha * d, -dev.gamma * d, 'YXZ'); qd.setFromEuler(eu).multiply(q0).multiply(qs.setFromAxisAngle(zz, -o));
        if (yaw0 === null) { const f = new T.Vector3(0, 0, -1).applyQuaternion(qd); yaw0 = Math.atan2(-f.x, -f.z); }
        camera.quaternion.setFromAxisAngle(up, yaw - yaw0).multiply(qd);
      } else camera.quaternion.setFromEuler(eu.set(pitch, yaw, 0, 'YXZ'));
      camera.updateMatrixWorld(); ray.set(camera.position, new T.Vector3(0, 0, -1).applyQuaternion(camera.quaternion)); const h = ray.intersectObjects(hits)[0], n = h ? h.object.userData.i : -1;
      if (n !== gaze) { gaze = n; items.forEach((k, i) => { k.card.visible = i === n; k.lab.visible = i !== n; k.halo.material.color.set(i === n ? 0xffc56b : 0x4db8ff); }); }
    }

    /* ---------- putaran gambar ---------- */
    let raf = 0, seen = true, last = 0, clock = 3, dead = false;
    function draw(dt) {
      clock += dt; tick.forEach(f => f(clock)); spin.forEach(s => { s.rotation.y += dt * 26; });
      pulses.forEach(k => { const p = (clock * .25 + k.o) % 1; k.p.position.copy(k.curve.getPoint(k.s > 0 ? p : 1 - p)); });
      if (vr) look(); else {
        if (!touched && !calm) th += dt * .045;
        const e = calm ? 1 : 1 - Math.exp(-dt * 3.6); cur.t.lerp(goal.t, e); cur.r += (goal.r - cur.r) * e; cur.th += (th - cur.th) * e; cur.ph += (ph - cur.ph) * e;
        const s = Math.sin(cur.ph); camera.position.set(cur.t.x + Math.sin(cur.th) * s * cur.r, cur.t.y + Math.cos(cur.ph) * cur.r, cur.t.z + Math.cos(cur.th) * s * cur.r); camera.lookAt(cur.t);
        const L = sel < 0 ? -.17 : .13; if (!wide() && Math.abs(L - lift) > .001) { lift += (L - lift) * e; camera.setViewOffset(W, H, 0, H * lift, W, H); }
        items.forEach(k => { if (k.turn) k.g.rotation.y = cur.th; });
      }
      if (stereoOn) {
        camera.updateMatrixWorld(); stereo.update(camera); renderer.setScissorTest(true);
        [stereo.cameraL, stereo.cameraR].forEach((c, i) => { renderer.setScissor(i * W / 2, 0, W / 2, H); renderer.setViewport(i * W / 2, 0, W / 2, H); renderer.render(scene, c); }); renderer.setScissorTest(false);
      } else { renderer.setViewport(0, 0, W, H); renderer.render(scene, camera); }
    }
    function loop(t) { raf = 0; if (dead || (!seen && !vr) || document.hidden) return; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; draw(calm ? 0 : dt); if (!calm || vr) raf = requestAnimationFrame(loop); }
    function wake() { if (!raf && !dead && !opt.manual) raf = requestAnimationFrame(loop); }
    const io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen) wake(); }); io.observe(canvas);
    on('visibilitychange', wake, document);
    size(); cur.r = goal.r + (calm ? 0 : 7); wake();
    return { select, setVR, step: (dt, n = 1) => { while (n--) draw(dt); }, get selected() { return sel; }, get vr() { return vr; }, get gaze() { return gaze; }, turn(y) { yaw = y; }, dispose() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); off.forEach(f => f()); removeEventListener('deviceorientation', orient); renderer.dispose(); } };
  };
})();
