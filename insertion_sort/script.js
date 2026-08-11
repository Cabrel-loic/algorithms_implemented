/* ═══════════════════════════════════════════════
   SORTOS — Neural Insertion Sort Visualizer
   script.js
═══════════════════════════════════════════════ */

// ── Canvas background (particle constellation) ──────────────────────────────
(function initBackground() {
  const canvas = document.getElementById('bgCanvas');
  const ctx    = canvas.getContext('2d');
  let W, H, particles;

  const PARTICLE_COUNT  = 60;
  const LINK_DIST       = 120;
  const PARTICLE_SPEED  = 0.25;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function makeParticle() {
    return {
      x:  Math.random() * W,
      y:  Math.random() * H,
      vx: (Math.random() - 0.5) * PARTICLE_SPEED,
      vy: (Math.random() - 0.5) * PARTICLE_SPEED,
      r:  Math.random() * 1.5 + 0.5,
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: PARTICLE_COUNT }, makeParticle);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // update
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    });

    // links
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < LINK_DIST) {
          const alpha = (1 - dist / LINK_DIST) * 0.15;
          ctx.strokeStyle = `rgba(0,229,255,${alpha})`;
          ctx.lineWidth   = 0.5;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    // dots
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,229,255,0.25)';
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  init();
  draw();
})();

// ── Algorithm State ───────────────────────────────────────────────────────────
let originalArray = [54, 26, 93, 17, 77, 31, 44, 55, 20];
let steps      = [];
let stepIndex  = -1;
let playTimer  = null;
let playDelay  = 300;

// ── Step Pre-computation ──────────────────────────────────────────────────────
function computeSteps(arr) {
  const a = [...arr];
  const n = a.length;
  const result = [];
  let totalComps  = 0;
  let totalShifts = 0;

  // Helper to push a snapshot
  function snap(opts) {
    result.push({
      array:      [...a],
      sortedUpTo: opts.sortedUpTo  ?? 0,
      activeIdx:  opts.activeIdx   ?? -1,
      compareIdx: opts.compareIdx  ?? -1,
      label:      opts.label       ?? '',
      histLabel:  opts.histLabel   ?? null,   // non-null → appears in history
      done:       opts.done        ?? false,
      comparisons: totalComps,
      shifts:      totalShifts,
    });
  }

  // Initial
  snap({
    sortedUpTo: 1,
    label: `<span class="msg-green">${a[0]}</span> is already a sorted sub-array of 1 element.`,
    histLabel: 'initial state',
  });

  for (let i = 1; i < n; i++) {
    const key = a[i];

    snap({
      sortedUpTo: i,
      activeIdx:  i,
      label: `Picking up key <span class="msg-pink">${key}</span> from index ${i}.`,
    });

    let j = i - 1;

    while (j >= 0 && a[j] > key) {
      totalComps++;
      snap({
        sortedUpTo: i,
        activeIdx:  i,
        compareIdx: j,
        label: `Compare <span class="msg-pink">${key}</span> &lt; <span class="msg-amber">${a[j]}</span> so shift <span class="msg-amber">${a[j]}</span> right.`,
        comparisons: totalComps,
        shifts: totalShifts,
      });

      a[j + 1] = a[j];
      totalShifts++;

      snap({
        sortedUpTo: i,
        activeIdx:  j + 1,
        label: `Shifted <span class="msg-amber">${a[j]}</span> to position ${j + 1}.`,
        comparisons: totalComps,
        shifts: totalShifts,
      });

      j--;
    }

    if (j >= 0) {
      totalComps++;
      snap({
        sortedUpTo: i,
        activeIdx:  j + 1,
        compareIdx: j,
        label: `<span class="msg-amber">${a[j]}</span> ≤ <span class="msg-pink">${key}</span>  found insertion point at index ${j + 1}.`,
        comparisons: totalComps,
      });
    }

    a[j + 1] = key;

    snap({
      sortedUpTo: i + 1,
      activeIdx:  j + 1,
      label: `Inserted <span class="msg-green">${key}</span> at index ${j + 1}. Sub-array [0..${i}] sorted.`,
      histLabel: `inserted ${key} → idx ${j + 1}`,
      comparisons: totalComps,
      shifts: totalShifts,
    });
  }

  // Final
  snap({
    sortedUpTo: n,
    label: `<span class="msg-green">✓ Array fully sorted!</span> ${totalComps} comparisons, ${totalShifts} shifts.`,
    histLabel: 'sorted ✓',
    done: true,
    comparisons: totalComps,
    shifts: totalShifts,
  });

  return result;
}

// ── Render ────────────────────────────────────────────────────────────────────
function render(idx) {
  if (idx < 0 || idx >= steps.length) return;

  const s      = steps[idx];
  const arr    = s.array;
  const maxVal = Math.max(...arr);
  const total  = steps.length - 1;

  // Progress
  const pct = total > 0 ? (idx / total) * 100 : 0;
  document.getElementById('progressFill').style.width  = pct + '%';
  document.getElementById('progressThumb').style.left  = pct + '%';

  // Step info
  document.getElementById('stepInfo').textContent = `STEP ${idx} / ${total}`;

  // HUD counters
  updateStat('compCount',  s.comparisons);
  updateStat('shiftCount', s.shifts);

  // Message
  document.getElementById('msgText').innerHTML = s.label;

  // Bars
  const barsStage = document.getElementById('barsStage');
  const barsNums  = document.getElementById('barsNums');

  // Preserve existing bar elements and patch them (avoids full re-create flicker)
  const existingBars = barsStage.children;
  const existingNums = barsNums.children;

  arr.forEach((val, i) => {
    const heightPct = (val / maxVal) * 100;
    const cls = getBarClass(s, i);
    const numCls = getNumClass(s, i);

    if (existingBars[i]) {
      const bar = existingBars[i];
      bar.style.height = heightPct + '%';
      bar.className    = 'bar ' + cls;
    } else {
      const bar = document.createElement('div');
      bar.className    = 'bar ' + cls;
      bar.style.height = heightPct + '%';
      barsStage.appendChild(bar);
    }

    if (existingNums[i]) {
      const num = existingNums[i];
      num.textContent = val;
      num.className   = 'bar-num ' + numCls;
    } else {
      const num = document.createElement('div');
      num.className   = 'bar-num ' + numCls;
      num.textContent = val;
      barsNums.appendChild(num);
    }
  });

  // Remove extra bars if array shrank
  while (barsStage.children.length > arr.length) barsStage.lastChild.remove();
  while (barsNums.children.length  > arr.length) barsNums.lastChild.remove();

  // Done glow
  const vizWrap = document.querySelector('.visualizer-wrap');
  if (s.done) {
    vizWrap.classList.add('done-glow');
    setTimeout(() => vizWrap.classList.remove('done-glow'), 1700);
  }

  // History
  renderHistory(idx);

  // Button states
  syncButtons();
}

function getBarClass(s, i) {
  if (s.done)             return 'b-done';
  if (i === s.activeIdx)  return 'b-active';
  if (i === s.compareIdx) return 'b-compare';
  if (i < s.sortedUpTo)   return 'b-sorted';
  return 'b-default';
}

function getNumClass(s, i) {
  if (s.done)             return 'n-sorted';
  if (i === s.activeIdx)  return 'n-active';
  if (i === s.compareIdx) return 'n-compare';
  if (i < s.sortedUpTo)   return 'n-sorted';
  return '';
}

// ── History Panel ─────────────────────────────────────────────────────────────
// Stable reference — never null regardless of innerHTML clears
const _emptyEl = document.getElementById('historyEmpty') || makeEmptyEl();

function renderHistory(currentStepIdx) {
  const histSteps = steps.slice(0, currentStepIdx + 1).filter(s => s.histLabel !== null);
  const scroll    = document.getElementById('historyScroll');

  document.getElementById('passCount').textContent = histSteps.length;

  if (histSteps.length === 0) {
    scroll.innerHTML = '';
    scroll.appendChild(_emptyEl);
    return;
  }

  // Safe remove — only if it's actually in the DOM right now
  if (_emptyEl.parentNode) _emptyEl.remove();

  // Re-build only if count changed (optimisation)
  if (scroll.children.length !== histSteps.length) {
    scroll.innerHTML = '';

    histSteps.forEach((hs, ri) => {
      const sortedCount = hs.done ? hs.array.length : hs.sortedUpTo;

      const row = document.createElement('div');
      row.className = 'h-row' + (ri === histSteps.length - 1 && !hs.done ? ' h-row-current' : '');

      const meta = document.createElement('div');
      meta.className = 'h-row-meta';
      meta.innerHTML = `<span class="h-row-idx">#${ri}</span><span class="h-row-label">${hs.histLabel}</span>`;
      row.appendChild(meta);

      const cells = document.createElement('div');
      cells.className = 'h-row-cells';

      hs.array.forEach((val, ci) => {
        const cell = document.createElement('div');
        cell.className = 'h-cell ' + (ci < sortedCount ? 'h-cell-sorted' : 'h-cell-unsorted');
        cell.textContent = val;
        cells.appendChild(cell);
      });

      row.appendChild(cells);
      scroll.appendChild(row);
    });

    scroll.scrollTop = scroll.scrollHeight;
  }
}

// ── HUD stat flash ────────────────────────────────────────────────────────────
const _statPrev = {};

function updateStat(id, val) {
  const el = document.getElementById(id);
  if (!el) return;

  const prev = _statPrev[id];
  el.textContent = val;

  if (prev !== undefined && val !== prev) {
    el.classList.remove('flash');
    void el.offsetWidth; // reflow
    el.classList.add('flash');
    setTimeout(() => el.classList.remove('flash'), 400);
  }

  _statPrev[id] = val;
}

// ── Controls ──────────────────────────────────────────────────────────────────
function stepForward() {
  if (stepIndex < steps.length - 1) {
    stepIndex++;
    render(stepIndex);
  }
}

function stepBack() {
  if (stepIndex > 0) {
    stepIndex--;
    render(stepIndex);
  }
}

function togglePlay() {
  if (playTimer) {
    stopPlay();
  } else {
    if (stepIndex >= steps.length - 1) resetSort();
    startPlay();
  }
}

function startPlay() {
  Music.resume();
  document.getElementById('playLabel').textContent = 'PAUSE';
  document.getElementById('playIcon').innerHTML = '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>';

  playTimer = setInterval(() => {
    if (stepIndex >= steps.length - 1) {
      stopPlay();
      return;
    }
    stepForward();
  }, playDelay);
}

function stopPlay() {
  Music.pause();
  clearInterval(playTimer);
  playTimer = null;
  document.getElementById('playLabel').textContent = 'PLAY';
  document.getElementById('playIcon').innerHTML = '<polygon points="5,3 19,12 5,21"/>';
}

function resetSort() {
  stopPlay();
  steps     = computeSteps(originalArray);
  stepIndex = 0;

  // Clear bar DOM so render() builds fresh
  document.getElementById('barsStage').innerHTML = '';
  document.getElementById('barsNums').innerHTML  = '';
  const scroll = document.getElementById('historyScroll');
  scroll.innerHTML = '';
  scroll.appendChild(_emptyEl);  // always use the stable reference

  render(0);
}

function makeEmptyEl() {
  const d = document.createElement('div');
  d.className  = 'history-empty';
  d.id         = 'historyEmpty';
  d.textContent = 'No passes yet.';
  return d;
}

function syncButtons() {
  document.getElementById('btnBack').disabled = stepIndex <= 0;
  document.getElementById('btnStep').disabled = stepIndex >= steps.length - 1;
  if (stepIndex >= steps.length - 1 && playTimer) stopPlay();
}

function updateSpeed(val) {
  const v = parseInt(val);
  document.getElementById('speedVal').textContent = v + '×';
  playDelay = Math.round(1200 / v);
  if (playTimer) {
    stopPlay();
    startPlay();
  }
}

// ── Custom array ──────────────────────────────────────────────────────────────
function loadCustomArray() {
  const raw    = document.getElementById('arrayInput').value;
  const parsed = raw.split(/[\s,]+/).map(v => parseInt(v)).filter(v => !isNaN(v));

  if (parsed.length >= 2 && parsed.length <= 20) {
    originalArray = parsed;
    resetSort();
  } else {
    document.getElementById('msgText').innerHTML =
      '<span class="msg-amber">Array must have 2–20 integers.</span>';
  }
}

function randomArray() {
  const n   = Math.floor(Math.random() * 7) + 6;
  const arr = Array.from({ length: n }, () => Math.floor(Math.random() * 88) + 10);

  originalArray = arr;
  document.getElementById('arrayInput').value = arr.join(', ');
  resetSort();
}

// ── Keyboard shortcuts ────────────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'TEXTAREA') return;

  switch (e.key) {
    case 'ArrowRight': case 'l': stepForward(); break;
    case 'ArrowLeft':  case 'h': stepBack();    break;
    case ' ':          e.preventDefault(); togglePlay(); break;
    case 'r':          resetSort();        break;
  }
});

// ── Ambient Music Engine (Web Audio API) ─────────────────────────────────────
//
//  Design:
//    • The audio graph is built ONCE on first play, then lives forever.
//    • Play/Pause  →  ctx.resume() / ctx.suspend()  (no node rebuilding)
//    • Mute/Unmute →  muteGain 0/1  (context keeps running, no click noise)
//    • This avoids the InvalidAccessError caused by disconnecting nodes
//      that were already replaced on a second start() call.
//
const Music = (() => {

  // ── Internal state ─────────────────────────────────────────────────────────
  let ctx       = null;   // AudioContext — created once on first user gesture
  let masterGain = null;  // overall volume (fades in on first play)
  let muteGain   = null;  // 0 = muted, 1 = audible — sits after masterGain
  let graphBuilt = false; // true after buildGraph() runs
  let muted      = false; // current mute state

  // Drone chord: A-minor pentatonic (A1 E2 A2 D3 E3)
  const DRONE_FREQS   = [55, 82.41, 110, 146.83, 164.81];
  const LFO_RATES     = [0.07, 0.11, 0.05, 0.13, 0.09];
  const OVERTONES     = [1, 2, 3, 4.02];
  const OVERTONE_GAIN = [0.18, 0.07, 0.04, 0.02];

  // ── Boot: create AudioContext once ────────────────────────────────────────
  function boot() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();

    // masterGain → muteGain → destination
    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, ctx.currentTime);

    muteGain = ctx.createGain();
    muteGain.gain.setValueAtTime(1, ctx.currentTime);

    masterGain.connect(muteGain);
    muteGain.connect(ctx.destination);
  }

  // ── Build the full audio graph (called only once) ─────────────────────────
  function buildGraph() {
    if (graphBuilt) return;
    graphBuilt = true;

    // Synthetic reverb IR
    const convolver = ctx.createConvolver();
    const irLen  = ctx.sampleRate * 3.5;
    const irBuf  = ctx.createBuffer(2, irLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = irBuf.getChannelData(ch);
      for (let i = 0; i < irLen; i++)
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 2.5);
    }
    convolver.buffer = irBuf;

    // Wet / dry buses — both feed into masterGain
    const dry = ctx.createGain(); dry.gain.value = 0.72;
    const wet = ctx.createGain(); wet.gain.value = 0.35;
    dry.connect(masterGain);
    wet.connect(masterGain);
    convolver.connect(wet);

    // Helper: connect an oscillator chain into both buses
    function wire(oscNode) {
      oscNode.connect(dry);
      oscNode.connect(convolver);
    }

    // ── Drone pads (sawtooth + lowpass + LFO) ─────────────────────────────
    DRONE_FREQS.forEach((freq, i) => {
      const osc     = ctx.createOscillator();
      const gain    = ctx.createGain();
      const filter  = ctx.createBiquadFilter();
      const lfo     = ctx.createOscillator();
      const lfoGain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.value = freq;
      osc.detune.setValueAtTime(-4, ctx.currentTime);
      osc.detune.linearRampToValueAtTime(4, ctx.currentTime + 14);

      filter.type = 'lowpass';
      filter.frequency.value = 600;
      filter.Q.value = 1.8;

      lfo.type = 'sine';
      lfo.frequency.value = LFO_RATES[i % LFO_RATES.length];
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const offset = i * 1.2;
      gain.gain.setValueAtTime(0, ctx.currentTime + offset);
      gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + offset + 4);

      osc.connect(filter);
      filter.connect(gain);
      wire(gain);

      osc.start(ctx.currentTime + offset);
      lfo.start(ctx.currentTime + offset);
    });

    // ── Overtone shimmer (sine partials) ──────────────────────────────────
    [DRONE_FREQS[0], DRONE_FREQS[2]].forEach((base, bi) => {
      OVERTONES.forEach((ratio, oi) => {
        const osc    = ctx.createOscillator();
        const gain   = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.type = 'sine';
        osc.frequency.value = base * ratio;
        osc.detune.setValueAtTime(-2, ctx.currentTime);
        osc.detune.linearRampToValueAtTime(2, ctx.currentTime + 20);

        filter.type = 'bandpass';
        filter.frequency.value = base * ratio;
        filter.Q.value = 3;

        const offset = bi * 2 + oi * 0.5;
        gain.gain.setValueAtTime(0, ctx.currentTime + offset);
        gain.gain.linearRampToValueAtTime(OVERTONE_GAIN[oi], ctx.currentTime + offset + 6);

        osc.connect(filter);
        filter.connect(gain);
        wire(gain);
        osc.start(ctx.currentTime + offset);
      });
    });

    // ── Filtered noise pad ────────────────────────────────────────────────
    const noiseLen = ctx.sampleRate * 4;
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) nd[i] = Math.random() * 2 - 1;

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuf;
    noiseSrc.loop   = true;

    const nf1 = ctx.createBiquadFilter();
    nf1.type = 'bandpass'; nf1.frequency.value = 200; nf1.Q.value = 0.4;
    const nf2 = ctx.createBiquadFilter();
    nf2.type = 'lowpass';  nf2.frequency.value = 400;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0, ctx.currentTime);
    nGain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 5);

    const nLfo     = ctx.createOscillator();
    const nLfoGain = ctx.createGain();
    nLfo.frequency.value  = 0.08;
    nLfoGain.gain.value   = 0.025;
    nLfo.connect(nLfoGain);
    nLfoGain.connect(nGain.gain);

    noiseSrc.connect(nf1); nf1.connect(nf2); nf2.connect(nGain);
    wire(nGain);
    noiseSrc.start();
    nLfo.start();

    // ── Sub pulse ─────────────────────────────────────────────────────────
    const pulseOsc    = ctx.createOscillator();
    const pulseGain   = ctx.createGain();
    const pulseFilter = ctx.createBiquadFilter();

    pulseOsc.type = 'sine';
    pulseOsc.frequency.value = 55;
    pulseFilter.type = 'lowpass';
    pulseFilter.frequency.value = 120;
    pulseGain.gain.value = 0;

    function schedulePulse(t) {
      pulseGain.gain.setValueAtTime(0, t);
      pulseGain.gain.linearRampToValueAtTime(0.18, t + 0.06);
      pulseGain.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
      // reschedule only if context is still running
      setTimeout(() => {
        if (ctx && ctx.state === 'running') schedulePulse(ctx.currentTime);
      }, 3200);
    }
    schedulePulse(ctx.currentTime + 2);

    pulseOsc.connect(pulseFilter);
    pulseFilter.connect(pulseGain);
    wire(pulseGain);
    pulseOsc.start();
  }

  // ── Public API ─────────────────────────────────────────────────────────────

  // resume() — called when sort playback starts
  function resume() {
    boot();
    buildGraph();  // no-op after first call
    ctx.resume().then(() => {
      // Fade master up
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setValueAtTime(masterGain.gain.value, ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(1, ctx.currentTime + 2);
    });
  }

  // pause() — called when sort playback pauses/stops
  function pause() {
    if (!ctx) return;
    // Fade out then suspend (keeps all oscillators alive at their current phase)
    masterGain.gain.cancelScheduledValues(ctx.currentTime);
    masterGain.gain.setValueAtTime(masterGain.gain.value, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.2);
    setTimeout(() => { if (ctx) ctx.suspend(); }, 1300);
  }

  // toggleMute() — mute/unmute without affecting play state
  function toggleMute() {
    if (!ctx) return;  // nothing playing yet, nothing to mute
    muted = !muted;
    muteGain.gain.cancelScheduledValues(ctx.currentTime);
    muteGain.gain.setValueAtTime(muteGain.gain.value, ctx.currentTime);
    muteGain.gain.linearRampToValueAtTime(muted ? 0 : 1, ctx.currentTime + 0.3);
    syncMuteBtn();
  }

  function syncMuteBtn() {
    const btn  = document.getElementById('btnMute');
    const icon = document.getElementById('muteIcon');
    if (!btn) return;
    if (muted) {
      btn.classList.add('muted');
      btn.title = 'Unmute music';
      icon.innerHTML = `
        <line x1="1"  y1="1"  x2="23" y2="23"/>
        <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"/>
        <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"/>
        <line x1="12" y1="19" x2="12" y2="23"/>
        <line x1="8"  y1="23" x2="16" y2="23"/>`;
    } else {
      btn.classList.remove('muted');
      btn.title = 'Mute music';
      icon.innerHTML = `
        <path d="M9 18V5l12-2v13"/>
        <circle cx="6" cy="18" r="3"/>
        <circle cx="18" cy="16" r="3"/>`;
    }
  }

  return { resume, pause, toggleMute };
})();

// ── Init ──────────────────────────────────────────────────────────────────────
resetSort();
