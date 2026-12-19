// First Light test readout (comparison pages and the live page). Hidden: five quick taps or clicks on the dock's name
// ("Felipe Sayao Studio") open it together with the engine's own monitor, on a phone too. Loaded only then,
// so a normal visit pays nothing.
// It reads the page from outside (frames the engine drew, canvas size), the same way on both engines,
// and runs one fixed test: the story scrolled through by itself in 45 s, then 10 s of reading at the end.
export function openReadout(gd, label) {
  if (document.getElementById('rd')) { document.getElementById('rd-x').click(); return; }
  const css = `#rd{position:fixed;left:12px;top:12px;z-index:9999;width:min(330px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;padding:12px 14px;border-radius:12px;background:rgba(12,16,22,.86);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.14);font:12px/1.45 ui-monospace,SFMono-Regular,Menlo,monospace;color:#dfe6ee}
#rd b{color:#fff;font-weight:600}#rd .row{display:flex;justify-content:space-between;gap:10px}#rd button{font:inherit;color:#fff;background:#ffffff1f;border:1px solid #ffffff33;border-radius:999px;padding:6px 12px;margin:8px 6px 0 0;cursor:pointer}
#rd textarea{width:100%;height:150px;margin-top:8px;font:11px/1.35 ui-monospace,monospace;background:#0008;color:#dfe6ee;border:1px solid #ffffff22;border-radius:8px}#rd .st{margin-top:6px;color:#9fb6cc}`;
  const st = document.createElement('style'); st.textContent = css + '\n.gd-perfhud{top:12px!important;bottom:auto!important}'; document.head.append(st);
  // the engine's own monitor (fps, megapixels, GPU memory, triangles; on 0.35.1 also the governor) opens with it, top right
  const hud = (on) => { try { gd && gd.perf && gd.perf.showHud && gd.perf.showHud(on); } catch (e) { /* */ } };
  hud(true);
  const el = document.createElement('div'); el.id = 'rd';
  el.innerHTML = `<div class="row"><b>${label}</b><span id="rd-x" style="cursor:pointer">✕</span></div><div id="rd-live"></div><button id="rd-run">Run test (55 s)</button><button id="rd-copy" hidden>Copy result</button><div class="st" id="rd-st">Hands off the page while the test runs.</div><textarea id="rd-out" hidden readonly></textarea>`;
  document.body.append(el);
  const $ = (i) => el.querySelector('#rd-' + i);
  $('x').onclick = () => { stop = true; hud(false); el.remove(); st.remove(); };
  const canvas = () => document.querySelector('[data-gd] canvas, canvas');
  const work = () => (gd && gd.renderer && gd.renderer.work) || null;
  const stats = () => { try { return gd && gd.perf && gd.perf.stats ? gd.perf.stats() : null; } catch (e) { return null; } };
  // every animation frame: did the engine draw since the last one? → drawn intervals
  let stop = false, lastF = -1, lastDraw = null, ticks = 0, rec = null;
  const live = { draws: [], ticks: [], ms: [] };
  const loop = (now) => {
    if (stop) return;
    ticks++; live.ticks.push(now); if (rec) rec.ticks = (rec.ticks || 0) + 1;
    const w = work(), f = w ? w.frames : 0;
    if (f !== lastF) {
      if (lastF >= 0) { if (lastDraw != null) { const d = now - lastDraw; if (rec) rec.ms.push(d); live.ms.push([now, d]); } lastDraw = now; live.draws.push(now); if (rec) { rec.draws++; if (rec.why) { const s = stats(); const k = (s && s.drawWhy) || '(none)'; rec.why[k] = (rec.why[k] || 0) + 1; } } }
      lastF = f;
    }
    if (rec) { const c = canvas(); if (c) rec.mp.push((c.width * c.height) / 1e6); }
    const cut = now - 2000; while (live.draws.length && live.draws[0] < cut) live.draws.shift(); while (live.ticks.length && live.ticks[0] < cut) live.ticks.shift(); while (live.ms.length && live.ms[0][0] < cut) live.ms.shift();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  const fmt = (x, d = 1) => (x == null || !Number.isFinite(x) ? '–' : x.toFixed(d));
  const q = (a, p) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor((s.length - 1) * p))]; };
  let prevW = null;
  const paint = () => {
    if (stop) return;
    const c = canvas(), s = stats(), w = work();
    const rows = [
      ['drawn / s', fmt(live.draws.length / 2, 0)], ['display / s', fmt(live.ticks.length / 2, 0)],
      ['frame ms p50 / p95', live.ms.length ? `${fmt(q(live.ms.map((x) => x[1]), 0.5))} / ${fmt(q(live.ms.map((x) => x[1]), 0.95))}` : '–'],
      ['canvas', c ? `${c.width}×${c.height} · ${fmt((c.width * c.height) / 1e6, 2)} MP` : '–'],
      ['profile', s ? `${s.label || s.preset || '–'}${s.why ? ' · ' + s.why : ''}` : '–'],
      ['graphics', s && s.gpuClass ? `${s.gpuClass}${s.gpuWhy ? ' · ' + s.gpuWhy : ''}` : '–'],
    ];
    if (w) { const p = prevW || w; rows.push(['last 0.5 s', `grains drawn ${w.bloomDraws - p.bloomDraws} · resting ${w.bloomAsleep - p.bloomAsleep} · shadow ${w.shadowDraws - p.shadowDraws}`]); prevW = { ...w }; }
    if (s && s.gov) rows.push(['resolution', `${s.gov} · ${fmt((s.scale || 1) * (s.scale || 1) * 100, 0)} %${s.pending ? ' · step waits for rest' : ''} · ${s.changes ?? 0} changes`]);
    if (s && s.ambientFps != null) rows.push(['ambient', `${s.ambientFps || 'display'} fps · ${s.ambientSkips} frames spared`]);
    if (s && s.lowPower) rows.push(['phone', 'Low Power Mode (30 Hz)']);
    // 0.35.3: GPU time per pass (timestamp queries, engine passes only)
    if (s && s.passes && s.passes.totalMs != null) rows.push(['GPU passes', `${fmt(s.passes.totalMs, 2)} ms: ` + s.passes.groups.slice(0, 4).map((g) => `${g.name} ${fmt(g.ms, 1)}`).join(' · ')]);
    if (s && s.settled) rows.push(['resolution', `settled after ${s.reversals} reversals`]);
    // 0.36: the cloud march (one texel of each L × L block per frame) and its light
    if (s && s.clouds) rows.push(['clouds', s.clouds.lattice > 1 ? `1 texel in ${s.clouds.lattice * s.clouds.lattice} per frame (${s.clouds.lattice} × ${s.clouds.lattice}), light ${s.clouds.light === 'cut' ? '2 steps behind thick cloud' : 'full'}` : `every texel per frame (as 0.35.3b), light ${s.clouds.light === 'cut' ? 'cut' : 'full'}`]);
    if (s && s.drawWhy !== undefined) rows.push(['drawing because', s.drawWhy || (s.idle ? 'idle: nothing drawn' : '–')]);
    $('live').innerHTML = rows.map(([k, v]) => `<div class="row"><span>${k}</span><span>${v}</span></div>`).join('');
    setTimeout(paint, 500);
  };
  paint();
  // the fixed test
  const sec = document.querySelector('[data-gd]');
  const scrollTo01 = (t) => { const top = sec.getBoundingClientRect().top + scrollY; window.scrollTo(0, top + (sec.offsetHeight - innerHeight) * t); };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const run = async () => {
    $('run').disabled = true; $('copy').hidden = true; $('out').hidden = true;
    const out = [];
    scrollTo01(0); $('st').textContent = 'Back to the start, 3 s…'; await wait(3000);
    // 1. the story, scrolled through in 45 s (as a visitor would, smoothly)
    $('st').textContent = 'Scrolling through the story (45 s)…';
    rec = { ms: [], mp: [], draws: 0 }; const t0 = performance.now();
    await new Promise((res) => { const step = (now) => { const t = Math.min(1, (now - t0) / 45000); scrollTo01(t); if (t < 1 && !stop) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
    const A = rec; rec = null; const secA = (performance.now() - t0) / 1000;
    const passesA = (stats() || {}).passes || null;   // 0.35.3: smoothed per-pass GPU time at the end of the scroll
    // 2. reading the last scene: 10 s, hands off (the wind keeps the cloud moving)
    $('st').textContent = 'Reading the last scene (10 s)…';
    await wait(800);
    rec = { ms: [], mp: [], draws: 0, why: {} }; const t1 = performance.now(); await wait(10000); const B = rec; rec = null; const secB = (performance.now() - t1) / 1000;
    const s = stats(), ua = navigator.userAgent;
    const passesB = s && s.passes ? s.passes : null;   // 0.36: the same after 10 s of reading (cloud at rest: 4 × 4 lattice)
    const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
    out.push(`First Light test · ${label}`);
    out.push(`Scrolling (45 s): ${fmt(A.draws / secA)} fps drawn, typical frame ${fmt(q(A.ms, 0.5))} ms, slow frames (p95) ${fmt(q(A.ms, 0.95))} ms, worst 1 % ${fmt(q(A.ms, 0.99))} ms, ${fmt(avg(A.mp), 2)} MP on average`);
    out.push(`Reading (10 s): ${fmt(B.draws / secB)} frames drawn per second`);
    // 0.35.3b: why the frames were drawn while reading, and the display's rate in each phase
    const whyB = Object.entries(B.why || {}).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${Math.round((n / Math.max(1, B.draws)) * 100)} %`).join(', ');
    out.push(`Drawing because (reading): ${whyB || '–'}`);
    out.push(`Display ticks: scrolling ${fmt((A.ticks || 0) / secA, 0)}/s, reading ${fmt((B.ticks || 0) / secB, 0)}/s`);
    if (passesA && passesA.totalMs != null) out.push(`GPU passes at the end of the scroll: ${fmt(passesA.totalMs, 2)} ms (engine passes, models not included): ` + passesA.groups.map((g) => `${g.name} ${fmt(g.ms, 2)}`).join(', '));
    else out.push('GPU passes: no timestamp queries in this browser');
    if (passesB && passesB.totalMs != null) out.push(`GPU passes while reading: ${fmt(passesB.totalMs, 2)} ms: ` + passesB.groups.map((g) => `${g.name} ${fmt(g.ms, 2)}`).join(', '));
    if (s && s.clouds) out.push(`Clouds: ${s.clouds.lattice > 1 ? 'lattice ' + s.clouds.lattice + ' × ' + s.clouds.lattice + ' at the end' : 'every texel (as 0.35.3b)'}, light ${s.clouds.light}`);
    if (s) out.push(`Engine: profile ${s.label || s.preset || '?'}${s.why ? ` (${s.why})` : ''}${s.gpuClass ? `, graphics ${s.gpuClass}${s.gpuWhy ? ` (${s.gpuWhy})` : ''}` : ''}${s.gov ? `, resolution ${s.gov} ${fmt((s.scale || 1) ** 2 * 100, 0)} % at the end, ${s.changes} changes` : ''}${s.ambientFps != null ? `, ambient ${s.ambientFps || 'display'} fps` : ''}`);
    out.push(`Display: ${fmt(live.ticks.length / 2, 0)} Hz, screen ${screen.width}×${screen.height} @${devicePixelRatio}, window ${innerWidth}×${innerHeight}`);
    out.push(`Browser: ${ua}`);
    try { const a = navigator.gpu && (await navigator.gpu.requestAdapter()); if (a && a.info) out.push(`GPU: ${[a.info.vendor, a.info.architecture, a.info.description].filter(Boolean).join(' · ') || '(not given)'}`); } catch (e) { /* */ }
    // 0.35.3b: the governor's decisions during the test, with their reasons
    try { const gv = gd && gd.perf && gd.perf.governor; if (gv && gv.log) { const since = gv.log.filter((e) => e.t >= t0 - 1000); out.push(`Resolution changes: ${since.length ? since.map((e) => `${((e.t - t0) / 1000).toFixed(1)} s → ${Math.round(e.scale * e.scale * 100)} % (${e.why})`).join('; ') : 'none'}${gv.settled ? ' · settled' : ''}${gv.gpuDistrusted ? ` · GPU reading ignored ${gv.gpuDistrusted}×` : ''}`); } } catch (e) { /* */ }
    $('out').value = out.join('\n'); $('out').hidden = false; $('copy').hidden = false; $('run').disabled = false;
    $('st').textContent = 'Done. Copy the result and paste it into the chat.';
  };
  $('run').onclick = () => { run().catch((e) => { $('st').textContent = 'Test failed: ' + e.message; $('run').disabled = false; }); };
  $('copy').onclick = async () => { const t = $('out').value; try { await navigator.clipboard.writeText(t); $('copy').textContent = 'Copied'; } catch (e) { $('out').select(); document.execCommand('copy'); $('copy').textContent = 'Copied'; } setTimeout(() => { $('copy').textContent = 'Copy result'; }, 2000); };
}

// five taps within 2.5 s on the element open (or close) the readout
export function armReadout(target, open) {
  let taps = [];
  target.addEventListener('pointerdown', () => { const now = performance.now(); taps = taps.filter((t) => now - t < 2500); taps.push(now); if (taps.length >= 5) { taps = []; open(); } });
}
