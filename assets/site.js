/* PDR Technology - perilaku halaman: dunia 3D, filter portofolio (Vue 3), form kerja sama (Vue 3 + Axios) */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  let undo = [];
  const listen = (el, e, f, o) => { if (!el) return; el.addEventListener(e, f, o); undo.push(() => el.removeEventListener(e, f, o)); };

  function boot() {
    const D = JSON.parse($('#data').textContent), S = D.ui;
    /* menu HP */
    const nav = $('#nav'), mb = $('#menuBtn');
    listen(mb, 'click', () => { const o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });
    $$('#nav a').forEach(a => listen(a, 'click', () => { nav.classList.remove('open'); mb.setAttribute('aria-expanded', false); }));

    /* dunia 3D */
    const stage = $('#stage'), canvas = $('#world'), chips = $$('#chips button'), info = $('#info'); let world = null;
    const show = i => {
      chips.forEach((c, n) => c.setAttribute('aria-pressed', n === i)); const s = D.services[i];
      $('#hero').classList.toggle('picked', i >= 0); info.hidden = i < 0;
      if (s) { $('#infoT').textContent = s.name; $('#infoD').textContent = s.short; $('#infoA').href = '#' + s.id; }
      if (i >= 0) { const c = chips[i], p = c.parentElement; p.scrollTo({ left: c.offsetLeft - p.clientWidth / 2 + c.offsetWidth / 2, behavior: 'smooth' }); }
    };
    const start3D = () => {
      if (world || !window.THREE) return;
      try {
        world = window.createWorld(canvas, { order: D.services.map(s => s.id), labels: D.services.map(s => s.name), notes: D.services.map(s => s.short), onSelect: show, manual: !!window.__manual, capture: !!window.__manual });
        stage.classList.add('live'); window.__world = world;
      } catch (e) { stage.classList.add('flat'); }
    };
    (document.fonts && document.fonts.load ? Promise.race([document.fonts.load('700 50px "Red Hat Display"'), new Promise(r => setTimeout(r, 1200))]) : Promise.resolve()).then(start3D, start3D);
    undo.push(() => { world && world.dispose(); world = null; });
    chips.forEach((c, i) => listen(c, 'click', () => { const n = c.getAttribute('aria-pressed') === 'true' ? -1 : i; world ? world.select(n) : show(n); }));
    listen($('#infoX'), 'click', () => world ? world.select(-1) : show(-1));
    $$('[data-see]').forEach(b => listen(b, 'click', () => { const i = D.services.findIndex(s => s.id === b.dataset.see); $('#hero').scrollIntoView({ behavior: 'smooth' }); world ? world.select(i) : show(i); }));

    /* mode VR */
    const vr = $('#vr'), slot = $('#vrSlot'); let two = matchMedia('(pointer: coarse)').matches;
    const paint = () => { vr.classList.toggle('two', two); $('#vrEye').textContent = two ? S.oneEye : S.twoEye; world.setVR(true, two); };
    const enter = async () => {
      if (!world) return; vr.hidden = false; slot.appendChild(canvas); document.body.classList.add('locked');
      try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); } catch (e) { }
      try { await vr.requestFullscreen(); await screen.orientation.lock('landscape'); } catch (e) { }
      if (vr.hidden) return; paint(); $('#vrX').focus();
    };
    const leave = () => { if (vr.hidden) return; vr.hidden = true; stage.prepend(canvas); document.body.classList.remove('locked'); world && world.setVR(false); show(-1); if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); $('#vrBtn').focus({ preventScroll: true }); };
    listen($('#vrBtn'), 'click', enter); listen($('#vrX'), 'click', leave); listen($('#vrEye'), 'click', () => { two = !two; paint(); });
    listen(document, 'fullscreenchange', () => { if (!document.fullscreenElement && !vr.hidden && !vr.dataset.nofs) leave(); });
    listen(document, 'keydown', e => { if (e.key === 'Escape') leave(); });

    /* galeri 3D: kartu miring mengikuti posisi geser */
    const rail = $('#rail'); if (rail) {
      const cards = $$('.shot', rail), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let q = 0;
      const tilt = () => { q = 0; if (calm) return; const m = rail.scrollLeft + rail.clientWidth / 2; cards.forEach(c => { const d = Math.max(-1, Math.min(1, (c.offsetLeft + c.offsetWidth / 2 - m) / (rail.clientWidth * .75))); c.firstElementChild.style.transform = `rotateY(${(-d * 32).toFixed(1)}deg) translateZ(${(-Math.abs(d) * 90).toFixed(0)}px)`; }); };
      const go = s => rail.scrollBy({ left: s * (cards[0].offsetWidth + 24), behavior: 'smooth' });
      listen(rail, 'scroll', () => { q = q || requestAnimationFrame(tilt); }, { passive: true }); listen(window, 'resize', tilt); listen($('#prev'), 'click', () => go(-1)); listen($('#next'), 'click', () => go(1));
      listen(rail, 'keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); go(s); } }); tilt();
    }

    /* Vue 3: filter portofolio dan form */
    if (window.Vue) {
      const { createApp } = Vue;
      const a = createApp({ data: () => ({ cat: 'all' }) }); a.mount('#works'); undo.push(() => a.unmount());
      const blank = () => ({ name: '', company: '', country: '', email: '', phone: '', service: '', message: '', website: '' });
      const f = createApp({
        data: () => ({ f: Object.assign(blank(), window.claude?.hot?.data?.f), err: {}, busy: false, state: '', why: '', copied: false }),
        computed: {
          text() { const f = this.f; return [`${S.f.name}: ${f.name}`, `${S.f.company}: ${f.company}`, `${S.f.country}: ${f.country}`, `Email: ${f.email}`, `${S.f.phone}: ${f.phone}`, `${S.f.service}: ${f.service}`, '', f.message].join('\n'); },
          mail() { return `mailto:${D.email}?subject=${encodeURIComponent(S.subject + (this.f.company || this.f.name))}&body=${encodeURIComponent(this.text)}`; },
          wa() { return `https://wa.me/${D.wa}?text=${encodeURIComponent(this.text)}`; }
        },
        mounted() { window.claude?.hot?.snapshot?.(() => ({ f: Object.assign({}, this.f) })); },
        methods: {
          check() { const e = {}, f = this.f; if (f.name.trim().length < 2) e.name = S.e.name; if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = S.e.email; if (!f.service) e.service = S.e.service; if (f.message.trim().length < 10) e.message = S.e.message; this.err = e; return !Object.keys(e).length; },
          async send() {
            this.state = ''; if (!this.check()) { this.$nextTick(() => this.$el.parentElement.querySelector('[aria-invalid=true]')?.focus()); return; }
            this.busy = true;
            try { const r = await axios.post(D.api, Object.assign({ lang: D.lang }, this.f), { timeout: 20000 }); if (!r.data || r.data.ok !== true) throw 0; this.state = 'ok'; this.f = blank(); }
            catch (e) { this.why = e?.response?.status === 429 ? S.many : ''; this.state = 'fail'; } finally { this.busy = false; }
          },
          async copy() { try { await navigator.clipboard.writeText(this.text); this.copied = true; setTimeout(() => this.copied = false, 2000); } catch (e) { } }
        }
      }); f.mount('#formApp'); undo.push(() => f.unmount());
    }
    /* pratinjau satu berkas: ganti bahasa tanpa pindah halaman */
    const other = $('#alt-page'); if (other) $$('[data-lang]').forEach(l => listen(l, 'click', e => { e.preventDefault(); if (l.dataset.lang === D.lang) return; undo.forEach(f => f()); undo = []; const now = $('#page').innerHTML0, nx = other.innerHTML; other.innerHTML = now; $('#page').innerHTML = nx; $('#page').innerHTML0 = nx; document.documentElement.lang = l.dataset.lang; scrollTo(0, 0); boot(); }));
  }
  const p = $('#page'); if ($('#alt-page')) p.innerHTML0 = p.innerHTML;
  boot();
})();
