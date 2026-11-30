import { describe, expect, it, vi } from 'vitest';

import { FixedClock } from '../clocks/index.js';
import { EngineCore } from '../core.js';
import { EngineStatus } from '../status.js';

import type { EngineModule } from '../_types/module.js';
import type { RequestTick } from '../_types/requestTick.js';
import type { Clock } from '../clocks/index.js';
import type { Scheduler } from '../scheduler/index.js';

class DummyModule implements EngineModule {
  public name = 'dummy';
  public requires: string[] = [];
  public tickCount = 0;
  public tick = vi.fn();
  public initialize = vi.fn();
  public dispose = vi.fn();
}

const clock = new FixedClock(60);

/** @todo - this should be a proper scheduler this version blocks I/O and causes vitest to hang if the engine is not stopped */
/** @todo - also a manual ticker schedule would be nice to have for testing too */
const schedule: RequestTick = (callback: () => void) => void Promise.resolve().then(callback);

/** @todo - this is currently unused but could be useful for testing in the future, potentially move it somewhere else? */
class ManualScheduler {
  private _scheduled: (() => void) | null = null;

  public schedule(callback: () => void): void {
    this._scheduled = callback;
  }

  public step(): void {
    if (!this._scheduled) return;
    this._scheduled();
    this._scheduled = null;
  }
}

interface PublicEngineCore {
  _status: EngineStatus;
  _scheduler: Scheduler;
  _clock: Clock;
  _tickVersion: number;
  _tick: (version: number) => void;
  start: () => void;
  stop: () => void;
  dispose: () => void;
  registerModule: (module: EngineModule) => void;
}

function toPublic(core: EngineCore): PublicEngineCore {
  return core as unknown as PublicEngineCore;
}

describe('core', () => {
  it('should register a module', () => {
    const module = new DummyModule();
    const core = new EngineCore(clock, schedule);

    core.registerModule(module);
    expect(toPublic(core)._scheduler.modules).toContain(module);
    core.dispose();
  });

  it('should start the engine', () => {
    const core = new EngineCore(clock, schedule);

    core.start();
    expect(toPublic(core)._status).toBe(EngineStatus.Running);
    core.dispose();
  });

  it('should tick the engine', async () => {
    const ticks = 1000;

    const module = new DummyModule();
    const core = new EngineCore(clock, schedule);
    core.registerModule(module);

    await new Promise((resolve) => {
      module.tick = vi.fn(() => {
        module.tickCount++;
        if (module.tickCount === ticks) {
          resolve(true);
          core.stop();
        }
      });
      core.start();
    });

    expect(module.tickCount).toBe(ticks);
    expect(toPublic(core)._status).toBe(EngineStatus.Halted);
  }, 10000);

  it('should allow the host to handle inputs', async () => {
    const core = new EngineCore(clock, schedule);

    core.start();
    expect(toPublic(core)._status).toBe(EngineStatus.Running);
    core.stop();
    expect(toPublic(core)._status).toBe(EngineStatus.Halted);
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
    const core = new EngineCore(clock, scheduleTick);
    core.registerModule(module);

    // Starting / Stopping the engine should increment the tick version
    // making it so that any ticks still to be handled when the engine is
    // stopped are not processed.
    core.start();
    core.stop();
    core.start();
    core.stop();

    core.start();
    expect(toPublic(core)._status).toBe(EngineStatus.Running);

    // The engine should not have ticked yet, the manual ticker should be
    // the only way to tick the engine and it's modules.
    expect(tickCount).toBe(0);
    // Should be one queued tick for each start that was called.
    expect(scheduledTicks.length).toBe(3);

    // The first two ticks should be "dead", I.E. there tick version should
    // not match the current tick version. so they should not be processed.
    // The number of scheduled ticks should be decrecased by one each time
    // confirming that the next tick was not scheduled.
    stepTick();
    expect(tickCount).toBe(0);
    expect(scheduledTicks.length).toBe(2);

    stepTick();
    expect(tickCount).toBe(0);
    expect(scheduledTicks.length).toBe(1);

    // Now that all of the dead ticks have been skipped over, the next tick should be processed correctly
    // The lengeth of scheduled ticks from hence forth should be one, confirming that the next tick was scheduled.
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
