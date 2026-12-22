import { describe, expect, it, vi } from 'vitest';

import { fixedClockFactory } from '../../clocks/fixedClock.js';
import { DummyModule } from '../../testing/dummyModule.js';
import { ManualTicker } from '../../testing/index.js';
import { EngineCore } from '../core.js';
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

function createManualCore(): [core: EngineCore, ticker: ManualTicker] {
  const ticker = new ManualTicker();
  const core = new EngineCore(fixedClockFactory(60), ticker.tickerRequest);
  return [core, ticker];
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
      expect(() => core.start()).toThrow();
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
        expect(() => core.addModule(mod)).toThrow();
      });
      expect(core.moduleIds).toHaveLength(1);
      core.dispose();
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
  });

  describe('start() + stop()', () => {
    it('should prevent multiple tick loops from being started', () => {
      const startStopCount = 100;
      const ticks = 100;
      const [core, ticker] = createManualCore();
      const module = createDummyModule(ModuleId.create('module'));
      module.tick = vi.fn();
      core.addModule(module);

      for (let i = 0; i < startStopCount; i++) {
        core.start();
        core.stop();
      }
      core.start();
      for (let i = 0; i < ticks; i++) ticker.step();
      expect(module.tick).toHaveBeenCalledTimes(ticks);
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
      expect(() => core.start()).toThrow();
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
      expect(() => core.addModule(createDummyModule(ModuleId.create('mod')))).toThrow();
    });
  });

  describe('dispose() + addModule()', () => {
    it('should throw when adding a module to a disposed module', () => {
      const [core] = createManualCore();
      core.dispose();
      expect(() => core.addModule(createDummyModule(ModuleId.create('mod')))).toThrow();
    });
  });

  describe('start() + removeModule()', () => {
    it('should throw when removing a module to a running engine', () => {
      const [core] = createManualCore();
      core.start();
      expect(() => core.removeModule(ModuleId.create('mod'))).toThrow();
    });
  });

  describe('dispose() + removeModule()', () => {
    it('should throw when removing a module to a disposed module', () => {
      const [core] = createManualCore();
      core.dispose();
      expect(() => core.removeModule(ModuleId.create('mod'))).toThrow();
    });
  });
});
