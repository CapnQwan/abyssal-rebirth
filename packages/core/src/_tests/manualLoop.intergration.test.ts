import { describe, expect, it, vi } from 'vitest';

import { fixedClockFactory } from '../clocks/fixedClock.js';
import { EngineCore } from '../core/engineCore.js';
import { EngineStatus } from '../core/status.js';
import { DummyModule } from '../testing/dummyModule.js';
import { ManualTicker } from '../testing/manualTicker.js';

describe('A manual loop. Using ManualTicker, EngineCore', () => {
  it('A manual loop to be able to be wired up using EngineCore by passing ManualTicker.tickerRequest to it', () => {
    const ticker = new ManualTicker();
    const core = new EngineCore(fixedClockFactory(60), ticker.tickerRequest);
    const dummyModule = new DummyModule();
    dummyModule.tick = vi.fn();

    core.addModule(dummyModule);
    expect(core.status).toBe(EngineStatus.Halted);
    expect(ticker.hasRequest).toBe(false);
    core.start();
    expect(core.status).toBe(EngineStatus.Running);
    expect(ticker.hasRequest).toBe(true);

    for (let i = 0; i < 100; i++) ticker.step();
    expect(dummyModule.tick).toHaveBeenCalledTimes(100);
  });
});
