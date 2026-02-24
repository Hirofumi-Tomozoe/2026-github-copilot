// timer-core.js
// Pure timer logic, testable and independent of DOM

export class TimeProvider {
  now() {
    return performance.now();
  }
}

export class TimerCore {
  constructor({ durationSeconds = 1500, timeProvider = new TimeProvider() } = {}) {
    this.duration = durationSeconds * 1000;
    this.timeProvider = timeProvider;
    this._running = false;
    this._startTimestamp = null; // high-res timestamp when started
    this._elapsedBefore = 0; // ms elapsed before last start
    this.onTick = null; // callback(remainingMs)
    this.onStateChange = null; // callback(state)
  }

  start() {
    if (this._running) return;
    this._startTimestamp = this.timeProvider.now();
    this._running = true;
    this._emitState();
  }

  pause() {
    if (!this._running) return;
    const now = this.timeProvider.now();
    this._elapsedBefore += now - this._startTimestamp;
    this._startTimestamp = null;
    this._running = false;
    this._emitState();
  }

  reset() {
    this._running = false;
    this._startTimestamp = null;
    this._elapsedBefore = 0;
    this._emitState();
  }

  getElapsedMs() {
    if (this._running && this._startTimestamp != null) {
      return this._elapsedBefore + (this.timeProvider.now() - this._startTimestamp);
    }
    return this._elapsedBefore;
  }

  getRemainingMs() {
    const rem = Math.max(0, this.duration - this.getElapsedMs());
    return rem;
  }

  isRunning() {
    return this._running;
  }

  _emitState() {
    if (typeof this.onStateChange === 'function') {
      this.onStateChange({ running: this._running, remainingMs: this.getRemainingMs() });
    }
  }

  tick() {
    if (typeof this.onTick === 'function') {
      this.onTick(this.getRemainingMs());
    }
  }
}
