import { describe, expect, it, vi } from 'vitest';

import { fixedClockFactory } from '../../clocks/fixedClock.js';
import { DummyModule } from '../../testing/dummyModule.js';
import { ManualTicker } from '../../testing/index.js';
import { EngineCore } from '../engineCore.js';
import { EngineCoreError } from '../engineCoreErrors.js';
import { ModuleGraphError } from '../moduleGraph/moduleGraphErrors.js';
import { ModuleId } from '../modules/moduleId/index.js';
import { EngineStatus } from '../status.js';

import type { EngineModule } from '../modules/module.types.js';

const MODULE_NAMES = ['module_a', 'module_b', 'module_c', 'module_d', 'module_e', 'module_f'];
const MODULE_IDS = MODULE_NAMES.map(ModuleId.create);
const MODULES: readonly EngineModule[] = MODULE_IDS.map(createDummyModule);

function createDummyModule(id: ModuleId): DummyModule {
  const module = new DummyModule();
  module.id = id;
  return module;
}

const createModuleError = (): Error => new Error('dummy module error');

function createManualCore(): [core: EngineCore, ticker: ManualTicker] {
  const ticker = new ManualTicker();
  const core = new EngineCore(fixedClockFactory(60), ticker.tickerRequest);
  return [core, ticker];
}

const ERROR_CALLBACK = (): void => {
  throw createModuleError();
};

function createRequestQueue(): [
  queueRequest: (callback: () => void) => void,
  step: () => void,
  length: () => number,
] {
  const queue: (() => void)[] = [];
  const queueRequest = (callback: () => void): void => {
    queue.push(callback);
  };
  const step = (): void => {
    queue.shift()?.();
  };
  const length = (): number => queue.length;
  return [queueRequest, step, length];
}

describe('core', () => {
  describe('construction', () => {
    it('should be halted right after creation', () => {
      const [core] = createManualCore();
      expect(core.status).toBe(EngineStatus.Halted);
      core.dispose();
    });

    it('should have no modules right after construction', () => {
      const [core] = createManualCore();
      expect(core.moduleIds).toHaveLength(0);
      core.dispose();
    });

    it('should start with a fresh clock', () => {
      const [core] = createManualCore();
      expect(core.clock.elapsedTime).toBe(0);
      core.dispose();
    });
  });

  describe('moduleIds', () => {
    it('should create a new array each time its called', () => {
      const [core] = createManualCore();
      expect(core.moduleIds).not.toBe(core.moduleIds);
      core.dispose();
    });

    it('should only contain the modules that were registered to core at the moment it was read', () => {
      const [core] = createManualCore();
      MODULES.forEach((mod) => {
        core.addModule(mod);
      });

      const moduleIds = core.moduleIds;

      const additionalModule = createDummyModule(ModuleId.create('additionalModule'));
      core.addModule(additionalModule);

      expect(moduleIds).not.toContain(additionalModule.id);
      core.dispose();
    });
  });

  describe('start()', () => {
    it('should set cores status to running', () => {
      const [core] = createManualCore();
      core.start();
      expect(core.status).toBe(EngineStatus.Running);
      core.dispose();
    });

    it('should throw if core has been disposed of', () => {
      const [core] = createManualCore();
      core.dispose();
      expect(() => core.start()).toThrow(
        new EngineCoreError({ kind: 'disposedCore', source: 'start' })
      );
    });

    it('should schedule a tick', () => {
      const [core, ticker] = createManualCore();
      expect(ticker.hasRequest).toBe(false);
      core.start();
      expect(ticker.hasRequest).toBe(true);
      core.dispose();
    });

    it('should allow core to be ticked', () => {
      const ticks = 100;
      const [core, ticker] = createManualCore();
      const module = createDummyModule(ModuleId.create('module'));
      module.tick = vi.fn();
      core.addModule(module);

      core.start();
      expect(module.tick).not.toHaveBeenCalled();
      for (let i = 0; i < ticks; i++) ticker.step();
      expect(module.tick).toHaveBeenCalledTimes(ticks);
    });

    it('should tick all of the modules in order', () => {
      const [core, ticker] = createManualCore();
      const tickedModules: ModuleId[] = [];
      MODULES.forEach((mod) => {
        mod.tick = (): void => {
          tickedModules.push(mod.id);
        };
        core.addModule(mod);
      });

      core.start();
      ticker.step();
      core.moduleIds.forEach((id, index) => {
        expect(id).toBe(tickedModules[index]);
      });
    });
  });

  describe('stop()', () => {
    it('should set status to halted', () => {
      const [core] = createManualCore();
      core.start();
      core.stop();
      expect(core.status).toBe(EngineStatus.Halted);
      core.dispose();
    });

    it('should prevent core to be ticked', () => {
      const [core, ticker] = createManualCore();
      const module = createDummyModule(ModuleId.create('module'));
      module.tick = vi.fn();
      core.addModule(module);

      core.start();
      core.stop();
      ticker.step();
      expect(module.tick).not.toHaveBeenCalled();
    });
  });

  describe('tick()', () => {
    it('should increase the clocks elapsed time every tick', () => {
      const ticks = 100;
      const [core, ticker] = createManualCore();
      core.start();
      for (let i = 0; i < ticks; i++) {
        expect(core.clock.elapsedTime).toBeCloseTo(core.clock.deltaTimeMs * i);
        ticker.step();
      }
    });
  });

  describe('dispose()', () => {
    it('should set status to disposed', () => {
      const [core] = createManualCore();
      core.dispose();
      expect(core.status).toBe(EngineStatus.Disposed);
    });

    it('should remove all modules registered to the engine', () => {
      const [core] = createManualCore();
      MODULES.forEach((mod) => {
        core.addModule(mod);
      });
      core.dispose();
      expect(core.moduleIds).toHaveLength(0);
    });

    it('should call dispose on all modules that were registered to core', () => {
      const [core] = createManualCore();
      const modules = MODULE_IDS.map((id) => createDummyModule(id));
      modules.forEach((mod) => {
        mod.dispose = vi.fn();
        core.addModule(mod);
      });
      core.dispose();
      modules.forEach((mod) => {
        expect(mod.dispose).toHaveBeenCalled();
      });
    });

    it('should throw an error if a module throws during disposal', () => {
      const [core] = createManualCore();
      const modules = MODULE_IDS.map((id) => createDummyModule(id));
      modules.forEach((mod) => {
        mod.dispose = ERROR_CALLBACK;
        core.addModule(mod);
      });
      const errors = modules.map(() => createModuleError());
      const errorMessage = `Error disposing of engine: ${errors.length} modules failed to dispose properly`;

      expect(() => core.dispose()).toThrow(new AggregateError(errors, errorMessage));
    });

    it('should still remove the modules from core if an error was thrown during modules disposal', () => {
      const [core] = createManualCore();
      const modules = MODULE_IDS.map((id) => createDummyModule(id));
      modules.forEach((mod) => {
        mod.dispose = ERROR_CALLBACK;
        core.addModule(mod);
      });

      expect(() => core.dispose()).toThrow(AggregateError);
      expect(core.moduleIds).toHaveLength(0);
    });
  });

  describe('addModule()', () => {
    it('should register modules', () => {
      const [core] = createManualCore();
      MODULES.forEach((mod) => {
        core.addModule(mod);
      });
      core.moduleIds.forEach((modId, index) => {
        expect(modId).toBe(MODULE_IDS[index]);
      });
      core.dispose();
    });

    it('should throw when registering modules with the same id', () => {
      const modId = ModuleId.create('duplicate_module');
      const duplicateModules = Array.from({ length: 10 }).map(() => createDummyModule(modId));
      const [core] = createManualCore();

      core.addModule(createDummyModule(modId));
      duplicateModules.forEach((mod) => {
        expect(() => core.addModule(mod)).toThrow(
          new ModuleGraphError({ kind: 'duplicateModule', id: mod.id })
        );
      });
      expect(core.moduleIds).toHaveLength(1);
      core.dispose();
    });

    it('should throw when called whilst modules are being ticked', () => {
      const [core, ticker] = createManualCore();
      const module = createDummyModule(ModuleId.create('module_a'));
      module.tick = (): void => {
        core.stop();
        expect(() => core.addModule(createDummyModule(ModuleId.create('module_b')))).toThrow(
          new EngineCoreError({ kind: 'processingTick', source: 'addModule' })
        );
        core.start();
      };
      core.addModule(module);
      const fn = vi.spyOn(module, 'tick');
      core.start();
      ticker.step();
      expect(fn).toHaveBeenCalled();
    });
  });

  describe('removeModule()', () => {
    it('should remove registered modules from core', () => {
      const [core] = createManualCore();
      MODULES.forEach((mod) => {
        core.addModule(mod);
      });
      expect(core.moduleIds).toHaveLength(MODULES.length);
      MODULES.forEach((mod) => {
        core.removeModule(mod.id);
      });
      expect(core.moduleIds).toHaveLength(0);
    });

    it('should do nothing when removing a module that is not registered to core', () => {
      const [core] = createManualCore();
      MODULES.forEach((mod) => {
        core.addModule(mod);
      });
      expect(core.moduleIds).toHaveLength(MODULES.length);
      core.removeModule(ModuleId.create('other_module'));
      expect(core.moduleIds).toHaveLength(MODULES.length);
    });

    it('should call dispose on any modules that are removed from core', () => {
      const [core] = createManualCore();
      const modules = MODULE_IDS.map((id) => createDummyModule(id));
      modules.forEach((mod) => {
        mod.dispose = vi.fn();
        core.addModule(mod);
      });
      modules.forEach((mod) => {
        core.removeModule(mod.id);
      });
      modules.forEach((mod) => {
        expect(mod.dispose).toHaveBeenCalled();
      });
    });

    it('should propagate the error up if the modules dispose throws', () => {
      const [core] = createManualCore();
      const module = createDummyModule(ModuleId.create('module'));
      module.dispose = ERROR_CALLBACK;
      core.addModule(module);
      expect(() => core.removeModule(module.id)).toThrow(
        new EngineCoreError({ kind: 'moduleDisposal', id: module.id }, undefined, {
          cause: createModuleError(),
        })
      );
    });

    it('should propagate a aggregate error if both the removal failed and the following engine disposal fails too', () => {
      const [core] = createManualCore();

      const module = createDummyModule(ModuleId.create('module'));
      module.dispose = ERROR_CALLBACK;
      core.addModule(module);

      const modules = MODULE_IDS.map((id) => createDummyModule(id));
      modules.forEach((mod) => {
        mod.dispose = ERROR_CALLBACK;
        core.addModule(mod);
      });

      const cleanupErrors = modules.map(() => createModuleError());

      expect(() => core.removeModule(module.id)).toThrow(
        new EngineCoreError({ kind: 'moduleDisposal', id: module.id }, cleanupErrors, {
          cause: createModuleError(),
        })
      );
    });

    it('should still remove the module if the modules dispose threw', () => {
      const [core] = createManualCore();
      const modules = MODULE_IDS.map((id) => createDummyModule(id));
      modules.forEach((mod) => {
        mod.dispose = ERROR_CALLBACK;
        core.addModule(mod);
      });
      modules.forEach((mod) => {
        try {
          core.removeModule(mod.id);
        } catch {}
        expect(core.moduleIds).not.toContain(mod.id);
      });
    });

    it('should throw when called whilst modules are being ticked', () => {
      const [core, ticker] = createManualCore();
      const module = createDummyModule(ModuleId.create('module_a'));
      module.tick = (): void => {
        core.stop();
        expect(() => core.removeModule(ModuleId.create('module_b'))).toThrow(
          new EngineCoreError({ kind: 'processingTick', source: 'removeModule' })
        );
        core.start();
      };
      core.addModule(module);
      const fn = vi.spyOn(module, 'tick');
      core.start();
      ticker.step();
      expect(fn).toHaveBeenCalled();
    });
  });

  describe('start() + start()', () => {
    it('should not throw when calling start on an already running engine', () => {
      const [core] = createManualCore();
      core.start();
      expect(() => core.start()).not.toThrow();
    });

    it('should still be running if you call start on an already running engine', () => {
      const [core] = createManualCore();
      core.start();
      core.start();
      expect(core.status).toBe(EngineStatus.Running);
    });

    it('should not start a new tick cycle', () => {
      const [queueRequest, , length] = createRequestQueue();
      const core = new EngineCore(fixedClockFactory(60), queueRequest);

      for (let i = 0; i < 10; i++) {
        core.start();
        expect(length()).toBe(1);
      }
    });
  });

  describe('start() + stop()', () => {
    it('should prevent multiple tick loops from being started', () => {
      const startStopCount = 100;
      const ticks = startStopCount;
      const [queueRequest, step] = createRequestQueue();
      const core = new EngineCore(fixedClockFactory(60), queueRequest);
      const module = createDummyModule(ModuleId.create('module'));
      module.tick = vi.fn();
      core.addModule(module);

      for (let i = 0; i < startStopCount; i++) {
        core.start();
        core.stop();
      }
      core.start();
      for (let i = 0; i < ticks; i++) step();
      expect(module.tick).not.toHaveBeenCalled();
      step();
      expect(module.tick).toHaveBeenCalled();
    });

    it('should reset the clock', () => {
      const [core, ticker] = createManualCore();
      core.start();
      for (let i = 0; i < 100; i++) ticker.step();
      expect(core.clock.elapsedTime).not.toBe(0);
      core.stop();
      core.start();
      expect(core.clock.elapsedTime).toBe(0);
    });
  });

  describe('start() + dispose()', () => {
    it('should stop the engine core to be ticked', () => {
      const [core, ticker] = createManualCore();
      const module = createDummyModule(ModuleId.create('module'));
      module.tick = vi.fn();
      core.addModule(module);

      core.start();
      core.dispose();
      ticker.step();
      expect(module.tick).not.toHaveBeenCalled();
    });

    it('should throw if starting a core that has been disposed of', () => {
      const [core] = createManualCore();
      core.dispose();
      expect(() => core.start()).toThrow(
        new EngineCoreError({ kind: 'disposedCore', source: 'start' })
      );
    });
  });

  describe('stop() + dispose()', () => {
    it('should not update the engines status when calling stop on a disposed engine', () => {
      const [core] = createManualCore();
      core.dispose();
      core.stop();
      expect(core.status).toBe(EngineStatus.Disposed);
    });
  });

  describe('start() + addModule()', () => {
    it('should throw when adding a module to a running engine', () => {
      const [core] = createManualCore();
      core.start();
      expect(() => core.addModule(createDummyModule(ModuleId.create('mod')))).toThrow(
        new EngineCoreError({ kind: 'runningCore', source: 'addModule' })
      );
    });
  });

  describe('dispose() + addModule()', () => {
    it('should throw when adding a module to a disposed module', () => {
      const [core] = createManualCore();
      core.dispose();
      expect(() => core.addModule(createDummyModule(ModuleId.create('mod')))).toThrow(
        new EngineCoreError({ kind: 'disposedCore', source: 'addModule' })
      );
    });
  });

  describe('start() + removeModule()', () => {
    it('should throw when removing a module to a running engine', () => {
      const [core] = createManualCore();
      core.start();
      expect(() => core.removeModule(ModuleId.create('mod'))).toThrow(
        new EngineCoreError({ kind: 'runningCore', source: 'removeModule' })
      );
    });
  });

  describe('dispose() + removeModule()', () => {
    it('should throw when removing a module to a disposed module', () => {
      const [core] = createManualCore();
      core.dispose();
      expect(() => core.removeModule(ModuleId.create('mod'))).toThrow(
        new EngineCoreError({ kind: 'disposedCore', source: 'removeModule' })
      );
    });
  });

  describe('dispose() + dispose()', () => {
    it('should not throw when calling dispose on an already disposed module', () => {
      const [core] = createManualCore();
      core.dispose();
      expect(() => core.dispose()).not.toThrow();
    });

    it('should still be in a disposed state when dispose has been called multiple times', () => {
      const [core] = createManualCore();
      core.dispose();
      core.dispose();
      expect(core.status).toBe(EngineStatus.Disposed);
    });
  });

  function createCoreWithThrowingModule(): [
    core: EngineCore,
    ticker: ManualTicker,
    module: DummyModule,
  ] {
    const [core, ticker] = createManualCore();
    const module = createDummyModule(ModuleId.create('module'));
    module.tick = ERROR_CALLBACK;
    core.addModule(module);
    return [core, ticker, module];
  }

  describe('Module error handling', () => {
    it('should propagate errors caused by module.tick() up to the caller', () => {
      const [core, ticker, module] = createCoreWithThrowingModule();
      core.start();
      expect(() => ticker.step()).toThrow(
        new EngineCoreError({ kind: 'moduleTick', id: module.id }, undefined, {
          cause: createModuleError(),
        })
      );
    });

    it('should call dispose on its self if a module throws during its tick', () => {
      const [core, ticker, module] = createCoreWithThrowingModule();
      const dispose = vi.spyOn(core, 'dispose');
      core.start();
      expect(() => ticker.step()).toThrow(
        new EngineCoreError({ kind: 'moduleTick', id: module.id }, undefined, {
          cause: createModuleError(),
        })
      );
      expect(dispose).toHaveBeenCalled();
    });

    it('should leave the engine in an unrecoverable state if a module throws during tick', () => {
      const [core, ticker, module] = createCoreWithThrowingModule();
      core.start();
      expect(() => ticker.step()).toThrow(
        new EngineCoreError({ kind: 'moduleTick', id: module.id }, undefined, {
          cause: createModuleError(),
        })
      );
      expect(core.status).toBe(EngineStatus.Disposed);
    });

    it('Should not queue another tick to be processed after a module throws during tick', () => {
      const [core, ticker, module] = createCoreWithThrowingModule();
      core.start();
      expect(() => ticker.step()).toThrow(
        new EngineCoreError({ kind: 'moduleTick', id: module.id }, undefined, {
          cause: createModuleError(),
        })
      );
      expect(ticker.hasRequest).toBe(false);
    });
  });
});
