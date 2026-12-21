import { describe, expect, it, vi } from 'vitest';

import { fixedClockFactory } from '../../clocks/fixedClock.js';
import { DummyModule } from '../../testing/dummyModule.js';
import { ManualTicker } from '../../testing/index.js';
import { EngineCore } from '../core.js';
import { EngineStatus } from '../status.js';

import type { RequestTick } from '../_types/requestTick.js';

function createManualCore(): [core: EngineCore, ticker: ManualTicker] {
  const ticker = new ManualTicker();
  const core = new EngineCore(fixedClockFactory(60), ticker.tickerRequest);
  return [core, ticker];
}

/** @todo - this should be a proper scheduler this version blocks I/O and causes vitest to hang if the engine is not stopped */
/** @todo - also a manual ticker schedule would be nice to have for testing too */
const REQUEST_TICK: RequestTick = (callback: () => void) => void Promise.resolve().then(callback);

describe('core', () => {
  describe('construction', () => {
    it('should be halted right after creation', () => {
      const [core] = createManualCore();
      expect(core.status).toBe(EngineStatus.Halted);
    });
  });

  describe('status', () => {
    it.todo('todo implement tests');
  });

  describe('moduleIds', () => {
    it.todo('todo implement tests');
  });

  describe('start()', () => {
    it.todo('todo implement tests');
  });

  describe('stop()', () => {
    it.todo('todo implement tests');
  });

  describe('dispose()', () => {
    it.todo('todo implement tests');
  });

  describe('addModule()', () => {
    it.todo('todo implement tests');
  });

  describe('removeModule()', () => {
    it.todo('todo implement tests');
  });

  describe('start() + status', () => {
    it.todo('todo implement tests');
  });

  describe('start() + moduleIds', () => {
    it.todo('todo implement tests');
  });

  describe('start() + stop()', () => {
    it.todo('todo implement tests');
  });

  describe('start() + dispose()', () => {
    it.todo('todo implement tests');
  });

  describe('start() + addModule()', () => {
    it.todo('todo implement tests');
  });

  describe('start() + removeModule()', () => {
    it.todo('todo implement tests');
  });

  it('should register a module', () => {
    const module = new DummyModule();
    const core = new EngineCore(fixedClockFactory(60), REQUEST_TICK);

    expect(core.moduleIds).toHaveLength(0);
    expect(core.moduleIds).not.toContain(module.id);
    core.addModule(module);

    expect(core.moduleIds).toHaveLength(1);
    expect(core.moduleIds).toContain(module.id);
    core.dispose();
  });

  it('should start the engine', () => {
    const core = new EngineCore(fixedClockFactory(60), REQUEST_TICK);

    core.start();
    expect(core.status).toBe(EngineStatus.Running);
    core.dispose();
  });

  it('should tick the engine', async () => {
    const ticks = 1000;
    let tickCount = 0;

    const module = new DummyModule();
    const core = new EngineCore(fixedClockFactory(60), REQUEST_TICK);
    core.addModule(module);

    await new Promise((resolve) => {
      module.tick = vi.fn(() => {
        tickCount++;
        if (tickCount === ticks) {
          resolve(true);
          core.stop();
        }
      });
      core.start();
    });

    expect(tickCount).toBe(ticks);
    expect(core.status).toBe(EngineStatus.Halted);
  });

  it('should allow the host to handle inputs', async () => {
    const core = new EngineCore(fixedClockFactory(60), REQUEST_TICK);

    core.start();
    expect(core.status).toBe(EngineStatus.Running);
    core.stop();
    expect(core.status).toBe(EngineStatus.Halted);
  });

  it('should be restricted to one tick loop at a time', () => {
    const scheduledTicks: (() => void)[] = [];
    const scheduleTick = (callback: () => void): void => {
      scheduledTicks.push(callback);
    };
    const stepTick = (): void => {
      if (scheduledTicks.length === 0) return;
      scheduledTicks.shift()?.();
    };

    let tickCount = 0;

    const module = new DummyModule();
    module.tick = vi.fn(() => {
      tickCount++;
    });
    const core = new EngineCore(fixedClockFactory(60), scheduleTick);
    core.addModule(module);

    // Starting / Stopping the engine should increment the tick version
    // making it so that any ticks still to be handled when the engine is
    // stopped are not processed.
    core.start();
    core.stop();
    core.start();
    core.stop();

    core.start();
    expect(core.status).toBe(EngineStatus.Running);

    // The engine should not have ticked yet, the manual ticker should be
    // the only way to tick the engine and it's modules.
    expect(tickCount).toBe(0);
    // Should be one queued tick for each start that was called.
    expect(scheduledTicks.length).toBe(3);

    // The first two ticks should be "dead", I.E. there tick version should
    // not match the current tick version. so they should not be processed.
    // The number of scheduled ticks should be decreased by one each time
    // confirming that the next tick was not scheduled.
    stepTick();
    expect(tickCount).toBe(0);
    expect(scheduledTicks.length).toBe(2);

    stepTick();
    expect(tickCount).toBe(0);
    expect(scheduledTicks.length).toBe(1);

    // Now that all of the dead ticks have been skipped over, the next tick should be processed correctly
    // The length of scheduled ticks from hence forth should be one, confirming that the next tick was scheduled.
    stepTick();
    expect(tickCount).toBe(1);
    expect(scheduledTicks.length).toBe(1);

    stepTick();
    expect(tickCount).toBe(2);
    expect(scheduledTicks.length).toBe(1);

    stepTick();
    expect(tickCount).toBe(3);
    expect(scheduledTicks.length).toBe(1);
  });
});
