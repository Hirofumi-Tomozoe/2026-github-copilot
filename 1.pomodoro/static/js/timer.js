import { TimerCore, TimeProvider } from './timer-core.js';

const DEFAULT_SECONDS = 25 * 60;

const timeDisplay = document.getElementById('timeDisplay');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const ringFg = document.querySelector('.ring-fg');

// restore state from localStorage
function loadState() {
  try {
    const raw = localStorage.getItem('pomodoro.state');
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

function saveState(state) {
  try {
    localStorage.setItem('pomodoro.state', JSON.stringify(state));
  } catch (e) {}
}

const saved = loadState();
const timer = new TimerCore({ durationSeconds: DEFAULT_SECONDS, timeProvider: new TimeProvider() });

if (saved) {
  // restore basic state
  if (saved.elapsedBefore) timer._elapsedBefore = saved.elapsedBefore;
  if (saved.running && !timer.isRunning()) {
    // start with preserved start timestamp offset so elapsed remains correct
    timer._startTimestamp = timer.timeProvider.now() - (saved.elapsedBefore || 0);
    timer._running = true;
  }
}

function formatMs(ms) {
  const total = Math.ceil(ms / 1000);
  const minutes = Math.floor(total / 60).toString().padStart(2, '0');
  const seconds = (total % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function updateUI(remainingMs) {
  timeDisplay.textContent = formatMs(remainingMs);
  const progress = 1 - remainingMs / (DEFAULT_SECONDS * 1000);
  const circumference = 2 * Math.PI * 50; // r=50
  const dash = Math.max(0, Math.min(1, progress)) * circumference;
  ringFg.style.strokeDasharray = `${circumference}`;
  ringFg.style.strokeDashoffset = `${circumference - dash}`;
}

function persist() {
  saveState({ elapsedBefore: timer._elapsedBefore, running: timer._running });
}

startBtn.addEventListener('click', () => {
  if (timer.isRunning()) {
    timer.pause();
    startBtn.textContent = '開始';
  } else {
    timer.start();
    startBtn.textContent = '一時停止';
  }
  persist();
});

resetBtn.addEventListener('click', () => {
  timer.reset();
  startBtn.textContent = '開始';
  persist();
  updateUI(timer.getRemainingMs());
});

timer.onTick = (remainingMs) => {
  updateUI(remainingMs);
};

timer.onStateChange = (state) => {
  // persist on state changes
  persist();
};

function loop() {
  timer.tick();
  requestAnimationFrame(loop);
}

// initialize UI
updateUI(timer.getRemainingMs());
requestAnimationFrame(loop);
