let TimerCore;

class MockTimeProvider {
  constructor() {
    this._now = 0;
  }
  now() {
    return this._now;
  }
  advance(ms) {
    this._now += ms;
  }
}

describe('TimerCore', () => {
  beforeAll(async () => {
    const mod = await import('../static/js/timer-core.js');
    TimerCore = mod.TimerCore;
  });

  test('start, pause, reset, remaining calculation', () => {
    const tp = new MockTimeProvider();
    const timer = new TimerCore({ durationSeconds: 10, timeProvider: tp }); // 10s

    // initial
    expect(timer.isRunning()).toBe(false);
    expect(timer.getRemainingMs()).toBe(10000);

    // start and advance 3s
    timer.start();
    expect(timer.isRunning()).toBe(true);
    tp.advance(3000);
    // tick may be called by UI loop; we call getRemainingMs directly
    expect(timer.getElapsedMs()).toBe(3000);
    expect(timer.getRemainingMs()).toBe(7000);

    // pause and advance more (shouldn't affect elapsed)
    timer.pause();
    expect(timer.isRunning()).toBe(false);
    tp.advance(2000);
    expect(timer.getElapsedMs()).toBe(3000);
    expect(timer.getRemainingMs()).toBe(7000);

    // resume and advance to completion
    timer.start();
    tp.advance(7000);
    expect(timer.getRemainingMs()).toBe(0);

    // reset
    timer.reset();
    expect(timer.isRunning()).toBe(false);
    expect(timer.getRemainingMs()).toBe(10000);
  });

  test('elapsed does not exceed duration', () => {
    const tp = new MockTimeProvider();
    const timer = new TimerCore({ durationSeconds: 2, timeProvider: tp }); // 2s
    timer.start();
    tp.advance(5000);
    expect(timer.getElapsedMs()).toBeGreaterThanOrEqual(2000);
    expect(timer.getRemainingMs()).toBe(0);
  });
});
