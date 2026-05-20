/* ═══════════════════════════════════════════════
   SORTOS — Neural Insertion Sort Visualizer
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
        label: `Shifted <span class="msg-amber">${a[j]}</span> → position ${j + 1}.`,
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
        label: `<span class="msg-amber">${a[j]}</span> ≤ <span class="msg-pink">${key}</span> — found insertion point at index ${j + 1}.`,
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
function renderHistory(currentStepIdx) {
  const histSteps = steps.slice(0, currentStepIdx + 1).filter(s => s.histLabel !== null);
  const scroll    = document.getElementById('historyScroll');
  const empty     = document.getElementById('historyEmpty');

  document.getElementById('passCount').textContent = histSteps.length;

  if (histSteps.length === 0) {
    scroll.innerHTML = '';
    scroll.appendChild(empty);
    return;
  }

  empty.remove();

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
  Music.start();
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
  document.getElementById('historyScroll').innerHTML = '';
  document.getElementById('historyScroll').appendChild(document.getElementById('historyEmpty') || makeEmptyEl());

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
const Music = (() => {
  let ctx        = null;
  let masterGain = null;
  let isPlaying  = false;
  let nodes      = [];   // all running source nodes

  // Drone chord frequencies (Amin pentatonic — spacious, non-tonal clash)
  const DRONE_FREQS = [55, 82.41, 110, 146.83, 164.81];  // A1 E2 A2 D3 E3

  // Pad overtone ratios layered on each drone
  const OVERTONES = [1, 2, 3, 4.02];
  const OVERTONE_GAINS = [0.18, 0.07, 0.04, 0.02];

  // LFO rates for slow filter / gain modulation
  const LFO_RATES = [0.07, 0.11, 0.05, 0.13];

  function boot() {
    if (ctx) return;
    ctx        = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, ctx.currentTime);
    masterGain.connect(ctx.destination);
  }

  // ── Slowly morphing drone pad ──────────────────────────────────────────────
  function buildDrone(freq, lfoRate, delayOffset) {
    const osc      = ctx.createOscillator();
    const oscGain  = ctx.createGain();
    const filter   = ctx.createBiquadFilter();
    const lfo      = ctx.createOscillator();
    const lfoGain  = ctx.createGain();

    osc.type      = 'sawtooth';
    osc.frequency.value = freq;

    // slight detune drift — makes it breathe
    osc.detune.setValueAtTime(-4, ctx.currentTime);
    osc.detune.linearRampToValueAtTime(4, ctx.currentTime + 14);

    filter.type            = 'lowpass';
    filter.frequency.value = 600;
    filter.Q.value         = 1.8;

    lfo.type           = 'sine';
    lfo.frequency.value = lfoRate;
    lfoGain.gain.value  = 180;   // modulates filter cutoff ±180 Hz

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    oscGain.gain.value = 0.0;
    // fade in with offset so drones don't all appear at once
    oscGain.gain.setValueAtTime(0, ctx.currentTime + delayOffset);
    oscGain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + delayOffset + 4);

    osc.connect(filter);
    filter.connect(oscGain);
    oscGain.connect(masterGain);

    osc.start(ctx.currentTime + delayOffset);
    lfo.start(ctx.currentTime + delayOffset);

    return [osc, lfo];
  }

  // ── Shimmering overtone layer ─────────────────────────────────────────────
  function buildOvertone(baseFreq, ratio, gainVal, startOffset) {
    const osc      = ctx.createOscillator();
    const gain     = ctx.createGain();
    const filter   = ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.value = baseFreq * ratio;
    osc.detune.setValueAtTime(-2, ctx.currentTime);
    osc.detune.linearRampToValueAtTime(2, ctx.currentTime + 20);

    filter.type = 'bandpass';
    filter.frequency.value = baseFreq * ratio;
    filter.Q.value = 3;

    gain.gain.setValueAtTime(0, ctx.currentTime + startOffset);
    gain.gain.linearRampToValueAtTime(gainVal, ctx.currentTime + startOffset + 6);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    osc.start(ctx.currentTime + startOffset);

    return osc;
  }

  // ── Filtered noise pad (space texture) ────────────────────────────────────
  function buildNoisePad() {
    const bufferSize = ctx.sampleRate * 4;
    const buffer     = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data       = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const source  = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop   = true;

    const filter1 = ctx.createBiquadFilter();
    filter1.type  = 'bandpass';
    filter1.frequency.value = 200;
    filter1.Q.value = 0.4;

    const filter2 = ctx.createBiquadFilter();
    filter2.type  = 'lowpass';
    filter2.frequency.value = 400;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 5);

    // LFO on noise gain — makes it swell gently
    const lfo     = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.08;
    lfoGain.gain.value  = 0.025;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);

    source.connect(filter1);
    filter1.connect(filter2);
    filter2.connect(gain);
    gain.connect(masterGain);

    source.start();
    lfo.start();

    return [source, lfo];
  }

  // ── Subtle pulse (heartbeat of the algo) ──────────────────────────────────
  function buildPulse() {
    const osc    = ctx.createOscillator();
    const gain   = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.value = 55;   // very low sub thud

    filter.type = 'lowpass';
    filter.frequency.value = 120;

    gain.gain.value = 0;

    // Schedule repeating soft pulse every ~3.2s
    function schedulePulse(t) {
      gain.gain.setValueAtTime(0,    t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
      setTimeout(() => { if (isPlaying) schedulePulse(ctx.currentTime); }, 3200);
    }
    schedulePulse(ctx.currentTime + 2);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    osc.start();

    return osc;
  }

  // ── Reverb (convolver with synthetic IR) ─────────────────────────────────
  function buildReverb() {
    const convolver = ctx.createConvolver();
    const rate      = ctx.sampleRate;
    const length    = rate * 3.5;
    const impulse   = ctx.createBuffer(2, length, rate);

    for (let ch = 0; ch < 2; ch++) {
      const d = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.5);
      }
    }

    convolver.buffer = impulse;

    const wet  = ctx.createGain();
    const dry  = ctx.createGain();
    wet.gain.value = 0.35;
    dry.gain.value = 0.72;

    // Insert reverb between masterGain and destination
    masterGain.disconnect(ctx.destination);

    masterGain.connect(dry);
    masterGain.connect(convolver);
    convolver.connect(wet);

    dry.connect(ctx.destination);
    wet.connect(ctx.destination);
  }

  // ── Public API ────────────────────────────────────────────────────────────
  function start() {
    if (isPlaying) return;
    boot();
    if (ctx.state === 'suspended') ctx.resume();
    isPlaying = true;

    buildReverb();

    // Drones — staggered entry
    DRONE_FREQS.forEach((freq, i) => {
      const ns = buildDrone(freq, LFO_RATES[i % LFO_RATES.length], i * 1.2);
      nodes.push(...ns);
    });

    // Overtones on root and fifth
    [DRONE_FREQS[0], DRONE_FREQS[2]].forEach((base, bi) => {
      OVERTONES.forEach((ratio, oi) => {
        const n = buildOvertone(base, ratio, OVERTONE_GAINS[oi], bi * 2 + oi * 0.5);
        nodes.push(n);
      });
    });

    // Noise pad + pulse
    nodes.push(...buildNoisePad());
    nodes.push(buildPulse());

    // Fade master in
    masterGain.gain.cancelScheduledValues(ctx.currentTime);
    masterGain.gain.setValueAtTime(masterGain.gain.value, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(1, ctx.currentTime + 3);

    updateMuteBtn(false);
  }

  function stop() {
    if (!isPlaying || !ctx) return;

    // Fade out then kill all nodes
    masterGain.gain.cancelScheduledValues(ctx.currentTime);
    masterGain.gain.setValueAtTime(masterGain.gain.value, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 2);

    setTimeout(() => {
      nodes.forEach(n => { try { n.stop(); } catch(_) {} });
      nodes = [];
      isPlaying = false;
    }, 2200);

    updateMuteBtn(true);
  }

  function toggle() {
    isPlaying ? stop() : start();
  }

  function setVolume(v) {
    if (!masterGain) return;
    masterGain.gain.cancelScheduledValues(ctx.currentTime);
    masterGain.gain.setValueAtTime(masterGain.gain.value, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(v, ctx.currentTime + 0.3);
  }

  function updateMuteBtn(muted) {
    const btn  = document.getElementById('btnMute');
    const icon = document.getElementById('muteIcon');
    if (!btn) return;
    if (muted) {
      btn.classList.add('muted');
      btn.title = 'Unmute';
      icon.innerHTML = `<line x1="1" y1="1" x2="23" y2="23"/>
        <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"/>
        <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"/>
        <line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>`;
    } else {
      btn.classList.remove('muted');
      btn.title = 'Mute';
      icon.innerHTML = `<path d="M9 18V5l12-2v13"/>
        <circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>`;
    }
  }

  return { start, stop, toggle, setVolume };
})();

// ── Init ──────────────────────────────────────────────────────────────────────
resetSort();