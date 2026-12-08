/* Back to 2026: the only addition to the 2015 site, loaded by one script tag at the end of each of its four pages.
   It adds a small "Back to 2026" pill at the bottom left, in the old site's own colours, and touches nothing else
   (below 900px it also adds 64px under the old footer, from its own style tag, so the pill never covers the
   copyright line). The pill links to the page you came from on the new site (sessionStorage 'ay-2015-from', set by
   the footer's "2015" egg in src/shared/site-footer.tpl.html), else the homepage. Pressing it plays the egg's trip
   in reverse, on the same timings: 2015 on the old sky with its clouds and one line, "Hold on, we're coming back.",
   holds 0.7s; the clouds drift off and the last two digits roll forward a year at a time (16, 17 ... 25, 26),
   quickening and then slowing, while the sky fades to the new site's paper and the slate turns to its ink. On 2026
   the year snaps into the new site's Geist Mono, out of a blur and tightening up, a glint of the old sky runs across
   it, it holds 1.3s, and the new site opens. Skip goes now; Stay or Esc closes it.
   Reduced motion: a 200ms fade to the new site's paper, no rolling, then it goes.
   If you arrived through the egg ('ay-2015-egg'), a one-time speech bubble says hello for six seconds.
   To remove it: delete this file and the four script tags. */
(() => {
  if (document.querySelector('.ay-now-pill')) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const get = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  const drop = k => { try { sessionStorage.removeItem(k); } catch (e) {} };
  const SLATE = '#3f505e', NAVY = '#05375a', H = 1.15;

  /* back to the page you left, if it is a page of this site outside the archive */
  let home = '/';
  try {
    const u = new URL(get('ay-2015-from') || '/', location.href);
    if (u.origin === location.origin && !/^\/archive\//.test(u.pathname)) home = u.href;
  } catch (e) {}
  const egg = get('ay-2015-egg') === '1';
  drop('ay-2015-egg');

  /* the new site's paper and ink in the reader's mode: from the page they left, else from the saved theme or the system */
  let paper = '#ffffff', ink = '#1d2327';
  const saved = (get('ay-2015-paper') || '').split('|');
  const colour = c => /^(rgba?\([\d.,\s%]+\)|#[0-9a-f]{3,8})$/i.test(c || '');
  if (saved.length === 2 && colour(saved[0]) && colour(saved[1])) { paper = saved[0]; ink = saved[1]; } else {
    let t = null;
    try { t = localStorage.getItem('theme'); } catch (e) {}
    if (t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches)) { paper = '#101517'; ink = '#f6f7f7'; }
  }

  const css = document.createElement('style');
  css.textContent = `
.ay-now-pill{position:fixed;left:calc(16px + env(safe-area-inset-left));bottom:calc(16px + env(safe-area-inset-bottom));z-index:9000;display:inline-flex;align-items:center;gap:8px;box-sizing:border-box;height:44px;margin:0;padding:0 18px 0 14px;border:1px solid #c9d6e2;border-radius:22px;background:#fff;color:${SLATE};font:600 15px/1 "Source Sans Pro","Helvetica Neue",Helvetica,Arial,sans-serif;letter-spacing:0;text-decoration:none;white-space:nowrap;box-shadow:0 2px 8px rgba(5,55,90,.12);opacity:0;transform:translateY(12px);transition:opacity .4s ease,transform .4s cubic-bezier(.2,.7,.2,1),background-color .15s ease,color .15s ease,border-color .15s ease;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.ay-now-pill.ay-now-on{opacity:1;transform:none}
.ay-now-pill:hover,.ay-now-pill:focus-visible{background:${NAVY};border-color:${NAVY};color:#fff;text-decoration:none}
.ay-now-pill:focus-visible{outline:3px solid ${NAVY};outline-offset:2px}
.ay-now-pill svg{flex:none;width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.ay-now-tip{position:fixed;left:calc(16px + env(safe-area-inset-left));bottom:calc(72px + env(safe-area-inset-bottom));z-index:9000;box-sizing:border-box;max-width:min(270px,calc(100vw - 32px));margin:0;padding:10px 14px;border:1px solid #c9d6e2;border-radius:10px;background:#fff;color:${SLATE};font:400 15px/1.35 "Source Sans Pro","Helvetica Neue",Helvetica,Arial,sans-serif;text-align:left;box-shadow:0 2px 8px rgba(5,55,90,.12);pointer-events:none;opacity:0;transform:translateY(6px);transition:opacity .4s ease,transform .4s cubic-bezier(.2,.7,.2,1)}
.ay-now-tip::after{content:"";position:absolute;left:26px;bottom:-7px;width:12px;height:12px;background:#fff;border-right:1px solid #c9d6e2;border-bottom:1px solid #c9d6e2;transform:rotate(45deg)}
.ay-now-tip.ay-now-on{opacity:1;transform:none}
@media (max-width:899px){#footer{padding-bottom:calc(3em + 64px)}}
.ay-now-trip{position:fixed;inset:0;z-index:10001;display:flex;flex-direction:column;align-items:center;justify-content:center;box-sizing:border-box;padding:24px 16px calc(110px + env(safe-area-inset-bottom));text-align:center;background:linear-gradient(#87c3ff,#bddeff 130px,#bddeff);color:${SLATE};overflow:hidden;overscroll-behavior:contain;opacity:0;transition:opacity 250ms ease;-webkit-tap-highlight-color:transparent}
.ay-now-trip *{box-sizing:border-box}
.ay-now-trip.ay-now-on{opacity:1}
.ay-now-trip.ay-now-out{opacity:0;pointer-events:none;transition-duration:200ms}
.ay-now-trip.ay-now-ink{color:${ink}}
.ay-now-paper{position:absolute;inset:0;background:${paper};opacity:0}
.ay-now-mid{position:relative;display:flex;flex-direction:column;align-items:center;width:100%}
.ay-now-box{position:relative;font-size:clamp(72px,min(18vw,26vh),220px);line-height:${H}}
.ay-now-yr{position:relative;z-index:1;display:flex;justify-content:center;font:300 1em/${H} "Source Sans Pro","Helvetica Neue",Helvetica,Arial,sans-serif}
.ay-now-win{height:${H}em;overflow:hidden;-webkit-mask-image:linear-gradient(transparent,#000 12%,#000 88%,transparent);mask-image:linear-gradient(transparent,#000 12%,#000 88%,transparent)}
.ay-now-reel{display:flex;flex-direction:column;will-change:transform}
.ay-now-reel span{display:block;height:${H}em}
.ay-now-new,.ay-now-glint{position:absolute;inset:0;z-index:1;display:flex;align-items:center;justify-content:center;font:800 1em/${H} "Geist Mono",ui-monospace,Menlo,monospace;letter-spacing:-.04em;opacity:0}
.ay-now-glint{z-index:2;color:transparent;background:linear-gradient(100deg,transparent 42%,#87c3ff 50%,transparent 58%) no-repeat;background-size:300% 100%;-webkit-background-clip:text;background-clip:text}
.ay-now-cap{position:relative;z-index:1;margin:10px 0 0;max-width:30ch;min-height:2.7em;font:400 19px/1.35 "Source Sans Pro","Helvetica Neue",Helvetica,Arial,sans-serif;opacity:.75;transition:opacity 300ms ease}
.ay-now-cap.ay-now-off{opacity:0}
.ay-now-cloud{position:absolute;z-index:0;width:171px;max-width:none;height:auto;pointer-events:none;transition:transform 900ms cubic-bezier(.6,0,.8,.3),opacity 300ms ease 600ms}
.ay-now-cl{right:calc(50% + clamp(70px,22vw,279px));top:64%}
.ay-now-cr{left:calc(50% + clamp(70px,22vw,279px));top:-22%}
@media (max-width:600px){.ay-now-cl{top:-95%}.ay-now-cr{top:-190%}}
.ay-now-trip.ay-now-away .ay-now-cl{transform:translateX(-70vw);opacity:0}
.ay-now-trip.ay-now-away .ay-now-cr{transform:translateX(70vw);opacity:0}
.ay-now-live{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.ay-now-ctl{position:absolute;left:0;right:0;bottom:calc(28px + env(safe-area-inset-bottom));z-index:1;display:flex;flex-wrap:wrap;justify-content:center;gap:10px 14px;padding:0 16px}
.ay-now-ctl button{min-width:44px;min-height:44px;margin:0;padding:0 18px;border:1.5px solid currentColor;border-radius:0;background:transparent;color:inherit;font:600 15px/1 "Source Sans Pro","Helvetica Neue",Helvetica,Arial,sans-serif;letter-spacing:0;text-transform:none;cursor:pointer;touch-action:manipulation}
.ay-now-ctl .ay-now-stay{border-color:transparent;text-decoration:underline;text-underline-offset:3px}
.ay-now-ctl button:focus-visible{outline:2px solid currentColor;outline-offset:3px}
.ay-now-calm{background:${paper};transition-duration:.2s}
.ay-now-calm>*{display:none}
@media (prefers-reduced-motion:reduce){.ay-now-pill,.ay-now-tip{transform:none;transition:opacity .2s ease}}
@media print{.ay-now-pill,.ay-now-tip,.ay-now-trip{display:none}}`;
  document.head.appendChild(css);

  const pill = document.createElement('a');
  pill.className = 'ay-now-pill';
  pill.href = home;
  pill.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M23 4v6h-6"/><path d="M20.5 15a9 9 0 1 1-2.1-9.4L23 10"/></svg>Back to 2026';
  document.body.appendChild(pill);

  let tip = null;
  if (egg) {
    tip = document.createElement('p');
    tip.className = 'ay-now-tip';
    tip.setAttribute('role', 'status');
    tip.textContent = 'Welcome to 2015. Two versions in eleven years. I like to take my time.';
    document.body.appendChild(tip);
  }
  setTimeout(() => {
    pill.classList.add('ay-now-on');
    if (!tip) return;
    tip.classList.add('ay-now-on');
    setTimeout(() => { tip.classList.remove('ay-now-on'); setTimeout(() => tip.remove(), 450); }, 6000);
  }, 1200);

  /* the reverse trip, on the egg's timings (ms from the press): the overlay fades in (250ms) and 2015 holds 0.7s.
     From 950ms the last two digits roll forward a year at a time; ticks are the gaps between rolls, each roll takes
     at most roll ms and the last one, onto 26, takes last. That lands at about 4.1s; 2026 snaps into the new site's
     type (snap), holds 1.3s, and the new site opens at about 5.65s. The line fades out at 2050ms and the sky fades to
     the new paper from 1250ms to 3950ms. */
  const T = { spin: 950, ticks: [380, 320, 270, 235, 215, 205, 215, 245, 300, 380], roll: 230, last: 400, sky: 300, skyFade: 2700, cap: 1100, snap: 520, hold: 1300 };
  const CAP = "Hold on, we're coming back.", CLOUD = '/archive/2015/images/objects/cloudframe.png';
  /* the slate turns to the new ink at the moment the ink reads better on the fading sky, so the year never sits in a
     murky middle (in dark mode, slate on a darkening blue and then white on a darker one) */
  const SKY = [189, 222, 255], SL = [63, 80, 94];
  const rgb = c => /^#/.test(c) ? (c.length < 6 ? [...c.slice(1, 4)].map(h => parseInt(h + h, 16)) : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))) : (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
  const lum = c => { const v = c.map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const con = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  function turn() {
    const P = rgb(paper), I = rgb(ink);
    for (let a = 0; a <= 1; a += .01) { const bg = SKY.map((k, i) => k + (P[i] - k) * a); if (con(I, bg) >= con(SL, bg)) return a; }
    return 1;
  }
  const y = i => 'translateY(' + (-i * H).toFixed(3) + 'em)';
  /* a reel: a column of digits in a window one digit tall, showing the one at index at. Rolling to a higher index
     slides the column up, so each new digit comes up from below and the years count forwards. */
  const reel = (digits, at) => '<span class="ay-now-win"><span class="ay-now-reel" style="transform:' + y(at) + '">'
    + digits.map(d => '<span>' + d + '</span>').join('') + '</span></span>';
  const TENS = [1, 2], ONES = [5, 6, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6];
  /* keyframes for a reel that rolls one place on each of the given ticks and sits still in between */
  function frames(moves, sched, D) {
    const k = [{ transform: y(0), offset: 0 }];
    let at = 0;
    sched.forEach(([t, d], i) => {
      if (!moves(i)) return;
      k.push({ transform: y(at), offset: t / D, easing: i === sched.length - 1 ? 'cubic-bezier(.2,.6,.3,1)' : 'cubic-bezier(.35,0,.25,1)' });
      k.push({ transform: y(++at), offset: (t + d) / D });
    });
    k.push({ transform: y(at), offset: 1 });
    return k;
  }
  function fonts() {
    /* the new site's Geist Mono, for the year once it lands */
    if (document.getElementById('ay-now-font')) return;
    const l = document.createElement('link');
    l.id = 'ay-now-font'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Geist+Mono:wght@800&display=swap';
    l.onload = () => { if (document.fonts) document.fonts.load('800 100px "Geist Mono"', '2026').catch(() => {}); };
    document.head.appendChild(l);
  }

  let trip = null, run = 0;
  const sleep = (ms, r) => new Promise((ok, no) => setTimeout(() => (r === run ? ok() : no(0)), ms));
  const go = () => { run++; location.href = home; };
  function onKey(e) {
    if (!trip) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); stop(); return; }
    if (e.key === 'Tab') {
      const b = [...trip.querySelectorAll('button')];
      if (!b.length) return;
      e.preventDefault();
      b[(b.indexOf(document.activeElement) + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus();
    }
  }
  /* Stay in 2015: fade out and give the page back. instant: back here through the Back button, from the cache */
  function stop(instant) {
    if (!trip) return;
    run++;
    const t = trip;
    trip = null;
    document.removeEventListener('keydown', onKey, true);
    if (instant === true) { t.remove(); return; }
    t.classList.add('ay-now-out');
    setTimeout(() => t.remove(), 220);
    pill.focus({ preventScroll: true });
  }
  function build(still) {
    const t = document.createElement('div');
    t.className = 'ay-now-trip' + (still ? ' ay-now-calm' : '');
    t.setAttribute('role', 'dialog');
    t.setAttribute('aria-modal', 'true');
    t.setAttribute('aria-label', 'Going back to 2026');
    if (still) return t;
    t.innerHTML = '<div class="ay-now-paper" aria-hidden="true"></div>'
      + '<div class="ay-now-mid" aria-hidden="true"><div class="ay-now-box">'
      + '<img class="ay-now-cloud ay-now-cl" src="' + CLOUD + '" alt=""><img class="ay-now-cloud ay-now-cr" src="' + CLOUD + '" alt="">'
      + '<span class="ay-now-yr">' + reel([2], 0) + reel([0], 0) + reel(TENS, 0) + reel(ONES, 0) + '</span>'
      + '<span class="ay-now-new">2026</span><span class="ay-now-glint">2026</span></div>'
      + '<p class="ay-now-cap">' + CAP + '</p></div>'
      + '<p class="ay-now-live" aria-live="polite"></p>'
      + '<div class="ay-now-ctl"><button type="button" class="ay-now-skip">Skip the trip</button><button type="button" class="ay-now-stay">Stay in 2015</button></div>';
    t.querySelector('.ay-now-skip').addEventListener('click', go);
    t.querySelector('.ay-now-stay').addEventListener('click', stop);
    t.addEventListener('wheel', e => { if (!e.ctrlKey) e.preventDefault(); }, { passive: false });
    t.addEventListener('touchmove', e => { if (e.touches.length < 2) e.preventDefault(); }, { passive: false });
    return t;
  }
  async function back(r, still) {
    const t = trip = build(still), t0 = performance.now();
    const at = ms => sleep(Math.max(0, t0 + ms - performance.now()), r);
    document.body.appendChild(t);
    document.addEventListener('keydown', onKey, true);
    void t.offsetWidth;
    t.classList.add('ay-now-on');
    if (still) { await sleep(200, r); go(); return; }
    t.querySelector('.ay-now-skip').focus({ preventScroll: true });
    const live = t.querySelector('.ay-now-live');
    await at(150); live.textContent = CAP;
    await at(T.spin);
    /* the clouds drift off and the last two digits roll forward a year at a time: [start, roll] for each of the 11
       rolls, 15 to 26 */
    t.classList.add('ay-now-away');
    const sched = [];
    let s = 0;
    T.ticks.forEach(g => { sched.push([s, Math.min(T.roll, g * .75)]); s += g; });
    sched.push([s, T.last]);
    const D = s + T.last, [, , tens, ones] = t.querySelectorAll('.ay-now-reel');
    ones.style.transform = y(ONES.length - 1); tens.style.transform = y(1);
    ones.animate(frames(() => true, sched, D), { duration: D });
    tens.animate(frames(i => i === 4, sched, D), { duration: D }); /* 19 to 20 */
    const sheet = t.querySelector('.ay-now-paper'), cut = turn();
    sheet.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T.skyFade, delay: T.sky, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' });
    const watch = () => { if (r !== run) return; if (+getComputedStyle(sheet).opacity >= cut) t.classList.add('ay-now-ink'); else requestAnimationFrame(watch); };
    requestAnimationFrame(watch);
    await at(T.spin + T.cap); t.querySelector('.ay-now-cap').classList.add('ay-now-off');
    const land = T.spin + D;
    await at(land);
    /* 2026 snaps into the new site's type: out of a blur, wide and a touch big, it pulls into focus and tightens up
       like a lens finding it, then a glint of the old sky runs across it */
    t.classList.add('ay-now-ink');
    t.querySelector('.ay-now-yr').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, fill: 'forwards' });
    t.querySelector('.ay-now-new').animate([
      { opacity: 0, filter: 'blur(.08em)', transform: 'translateY(.02em) scale(1.32,1.06)', easing: 'cubic-bezier(.16,1,.3,1)' },
      { opacity: 1, filter: 'blur(0)', transform: 'none', offset: .6 },
      { opacity: 1, filter: 'blur(0)', transform: 'none' },
    ], { duration: T.snap, fill: 'forwards' });
    t.querySelector('.ay-now-glint').animate([
      { opacity: 1, backgroundPosition: '100% 0' }, { opacity: 1, backgroundPosition: '0% 0' },
    ], { duration: 650, delay: T.snap * .45, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' });
    await at(land + T.snap * .45);
    live.textContent = '2026.';
    await at(land + T.snap * .45 + T.hold);
    go();
  }
  pill.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || trip) return;
    e.preventDefault();
    const r = ++run;
    fonts();
    back(r, calm.matches).catch(err => { if (err !== 0) go(); });
  });
  /* back here with the Back button: the page comes back from the cache without the trip */
  addEventListener('pageshow', e => { if (e.persisted) stop(true); });
})();
