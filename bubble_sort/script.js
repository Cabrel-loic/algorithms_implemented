const DEFAULT_ARRAY = [6, 2, 8, 4, 10];
const MAX_ITEMS = 18;

const els = {
  input: document.getElementById('arrayInput'),
  loadBtn: document.getElementById('loadBtn'),
  randomBtn: document.getElementById('randomBtn'),
  bestBtn: document.getElementById('bestBtn'),
  worstBtn: document.getElementById('worstBtn'),
  speed: document.getElementById('speedSlider'),
  speedValue: document.getElementById('speedValue'),
  bars: document.getElementById('bars'),
  numbers: document.getElementById('numbers'),
  message: document.getElementById('message'),
  phaseTitle: document.getElementById('phaseTitle'),
  comparisons: document.getElementById('comparisonCount'),
  swaps: document.getElementById('swapCount'),
  passCount: document.getElementById('passCount'),
  stepCount: document.getElementById('stepCount'),
  historyCount: document.getElementById('historyCount'),
  history: document.getElementById('history'),
  progress: document.getElementById('progressFill'),
  backBtn: document.getElementById('backBtn'),
  playBtn: document.getElementById('playBtn'),
  playIcon: document.getElementById('playIcon'),
  playText: document.getElementById('playText'),
  stepBtn: document.getElementById('stepBtn'),
  resetBtn: document.getElementById('resetBtn'),
};

let sourceArray = [...DEFAULT_ARRAY];
let steps = [];
let currentStep = 0;
let timer = null;
let delay = 220;

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function parseArray(text) {
  return text
    .split(/[\s,]+/)
    .map(Number)
    .filter(Number.isFinite)
    .map(Math.trunc);
}

function computeBubbleSteps(input) {
  const arr = [...input];
  const snapshots = [];
  let comparisons = 0;
  let swaps = 0;
  let completedPasses = 0;

  function snap(options) {
    snapshots.push({
      array: [...arr],
      compare: options.compare ?? [],
      swapped: options.swapped ?? [],
      sortedFrom: options.sortedFrom ?? arr.length,
      pass: completedPasses,
      title: options.title,
      message: options.message,
      comparisons,
      swaps,
      history: options.history ?? false,
      done: options.done ?? false,
    });
  }

  snap({
    title: 'Ready',
    message: 'The array is loaded. Bubble sort starts by comparing the first adjacent pair.',
  });

  for (let pass = 0; pass < arr.length - 1; pass++) {
    let swappedThisPass = false;

    snap({
      sortedFrom: arr.length - pass,
      title: `Pass ${pass + 1}`,
      message: `Pass ${pass + 1} scans the unsorted zone from index 0 to ${arr.length - pass - 1}.`,
    });

    for (let i = 0; i < arr.length - pass - 1; i++) {
      comparisons++;
      snap({
        compare: [i, i + 1],
        sortedFrom: arr.length - pass,
        title: `Compare ${arr[i]} and ${arr[i + 1]}`,
        message: `<b>${escapeHtml(arr[i])}</b> and <b>${escapeHtml(arr[i + 1])}</b> are neighbors. ${arr[i] > arr[i + 1] ? 'They are out of order.' : 'They can stay where they are.'}`,
      });

      if (arr[i] > arr[i + 1]) {
        [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
        swaps++;
        swappedThisPass = true;
        snap({
          swapped: [i, i + 1],
          sortedFrom: arr.length - pass,
          title: `Swap ${arr[i]} and ${arr[i + 1]}`,
          message: `<em>Swap made.</em> The smaller value moves left and the larger value bubbles right.`,
        });
      }
    }

    completedPasses++;
    snap({
      sortedFrom: arr.length - pass - 1,
      title: `Pass ${pass + 1} complete`,
      message: swappedThisPass
        ? `The largest unsorted value is now locked at index ${arr.length - pass - 1}.`
        : 'No swaps happened in this pass, so the array is already sorted.',
      history: true,
    });

    if (!swappedThisPass) break;
  }

  snap({
    sortedFrom: 0,
    title: 'Sorted',
    message: `<strong>Array sorted.</strong> Bubble sort finished with ${comparisons} comparisons and ${swaps} swaps.`,
    history: true,
    done: true,
  });

  return snapshots;
}

function render() {
  const step = steps[currentStep];
  const max = Math.max(...step.array.map(Math.abs), 1);
  const total = Math.max(steps.length - 1, 1);

  els.phaseTitle.textContent = step.title;
  els.message.innerHTML = step.message;
  els.comparisons.textContent = step.comparisons;
  els.swaps.textContent = step.swaps;
  els.passCount.textContent = step.pass;
  els.stepCount.textContent = `${currentStep} / ${steps.length - 1}`;
  els.progress.style.width = `${(currentStep / total) * 100}%`;

  els.bars.innerHTML = '';
  els.numbers.innerHTML = '';

  step.array.forEach((value, index) => {
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.dataset.value = value;
    bar.style.height = `${Math.max(9, (Math.abs(value) / max) * 100)}%`;

    if (step.compare.includes(index)) bar.classList.add('compare');
    if (step.swapped.includes(index)) bar.classList.add('swap');
    if (index >= step.sortedFrom) bar.classList.add('sorted');
    if (index < step.sortedFrom) bar.classList.add('current-pass');

    const num = document.createElement('div');
    num.className = 'num';
    num.textContent = value;

    els.bars.appendChild(bar);
    els.numbers.appendChild(num);
  });

  renderHistory();
  syncButtons();
}

function renderHistory() {
  const historySteps = steps
    .slice(0, currentStep + 1)
    .filter(step => step.history);

  els.historyCount.textContent = historySteps.length;

  if (!historySteps.length) {
    els.history.innerHTML = '<p class="empty">No completed passes yet.</p>';
    return;
  }

  els.history.innerHTML = '';
  historySteps.forEach((step, index) => {
    const card = document.createElement('article');
    card.className = `history-card${index === historySteps.length - 1 ? ' active' : ''}`;
    card.innerHTML = `<h3>${escapeHtml(step.title)}</h3>`;

    const mini = document.createElement('div');
    mini.className = 'mini-array';
    step.array.forEach((value, itemIndex) => {
      const cell = document.createElement('span');
      cell.textContent = value;
      if (itemIndex >= step.sortedFrom) cell.classList.add('done');
      mini.appendChild(cell);
    });

    card.appendChild(mini);
    els.history.appendChild(card);
  });

  els.history.scrollTop = els.history.scrollHeight;
}

function syncButtons() {
  els.backBtn.disabled = currentStep === 0;
  els.stepBtn.disabled = currentStep >= steps.length - 1;
  if (currentStep >= steps.length - 1) stop();
}

function setPlayIcon(isPlaying) {
  els.playText.textContent = isPlaying ? 'Pause' : 'Play';
  els.playIcon.innerHTML = isPlaying
    ? '<path d="M8 5h3v14H8zM13 5h3v14h-3z"/>'
    : '<path d="M8 5v14l11-7z"/>';
}

function stepForward() {
  if (currentStep < steps.length - 1) {
    currentStep++;
    render();
  }
}

function stepBack() {
  if (currentStep > 0) {
    currentStep--;
    render();
  }
}

function play() {
  if (currentStep >= steps.length - 1) reset();
  setPlayIcon(true);
  timer = window.setInterval(stepForward, delay);
}

function stop() {
  if (!timer) return;
  window.clearInterval(timer);
  timer = null;
  setPlayIcon(false);
}

function togglePlay() {
  timer ? stop() : play();
}

function reset() {
  stop();
  steps = computeBubbleSteps(sourceArray);
  currentStep = 0;
  render();
}

function loadCustomArray() {
  const parsed = parseArray(els.input.value);
  if (parsed.length < 2 || parsed.length > MAX_ITEMS) {
    els.message.innerHTML = `<em>Use 2 to ${MAX_ITEMS} integers.</em>`;
    return;
  }

  sourceArray = parsed;
  reset();
}

function randomArray() {
  const length = Math.floor(Math.random() * 7) + 8;
  sourceArray = Array.from({ length }, () => Math.floor(Math.random() * 91) + 10);
  els.input.value = sourceArray.join(', ');
  reset();
}

function setBestCase() {
  sourceArray = [3, 8, 14, 21, 34, 55, 89];
  els.input.value = sourceArray.join(', ');
  reset();
}

function setWorstCase() {
  sourceArray = [89, 55, 34, 21, 14, 8, 3];
  els.input.value = sourceArray.join(', ');
  reset();
}

function updateSpeed() {
  const value = Number(els.speed.value);
  els.speedValue.textContent = `${value}x`;
  delay = Math.round(900 / value);
  if (timer) {
    stop();
    play();
  }
}

els.loadBtn.addEventListener('click', loadCustomArray);
els.randomBtn.addEventListener('click', randomArray);
els.bestBtn.addEventListener('click', setBestCase);
els.worstBtn.addEventListener('click', setWorstCase);
els.speed.addEventListener('input', updateSpeed);
els.backBtn.addEventListener('click', stepBack);
els.playBtn.addEventListener('click', togglePlay);
els.stepBtn.addEventListener('click', stepForward);
els.resetBtn.addEventListener('click', reset);

document.addEventListener('keydown', event => {
  if (event.target === els.input) return;

  if (event.key === 'ArrowRight') stepForward();
  if (event.key === 'ArrowLeft') stepBack();
  if (event.key.toLowerCase() === 'r') reset();
  if (event.key === ' ') {
    event.preventDefault();
    togglePlay();
  }
});

updateSpeed();
reset();
