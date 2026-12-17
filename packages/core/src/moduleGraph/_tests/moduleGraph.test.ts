import { describe, expect, it } from 'vitest';

import { ModuleId } from '../../modules/index.js';
import { DummyModule } from '../../testing/dummyModule.js';
import { ModuleGraph } from '../moduleGraph.js';

import type { EngineModule } from '../../modules/index.js';

const MODULE_NAMES = ['module_a', 'module_b', 'module_c', 'module_d', 'module_e', 'module_f'];
const MODULE_IDS = MODULE_NAMES.map(ModuleId.create);
const MODULES: readonly EngineModule[] = MODULE_IDS.map(createDummyModule);

function createDummyModule(id: ModuleId): DummyModule {
  const module = new DummyModule();
  module.id = id;
  return module;
}

describe('moduleGraph', () => {
  /** Constructor() */

  it('should not have any registered modules right after construction', () => {
    expect(new ModuleGraph().ordered).toHaveLength(0);
  });

  /** order */

  it('should be a live view into the module graph', () => {
    const graph = new ModuleGraph();
    const view = graph.ordered;

    const compareView = (): void => {
      expect(view).toHaveLength(graph.ordered.length);
      view.forEach((mod, index) => {
        expect(mod).toBe(graph.ordered[index]);
      });
    };

    compareView();

    MODULES.forEach((mod) => {
      graph.add(mod);
      compareView();
    });

    MODULES.forEach((mod) => {
      expect(graph.remove(mod.id)).toBe(mod);
      compareView();
    });

    expect(view).toHaveLength(0);
  });

  /** Add() */

  it('should register the modules in order, new modules being added to the end of the array', () => {
    const graph = new ModuleGraph();

    MODULES.forEach((module, index) => {
      graph.add(module);
      expect(graph.ordered).toHaveLength(index + 1);
      graph.ordered.forEach((mod, i) => {
        expect(mod).toBe(MODULES[i]);
      });
    });
  });

  it('should throw if multiple modules with the same id are registered to it', () => {
    const graph = new ModuleGraph();

    const module = createDummyModule(ModuleId.create('module'));

    graph.add(module);
    expect(() => graph.add(createDummyModule(ModuleId.create('module')))).toThrow(Error);
    expect(() => graph.add(createDummyModule(ModuleId.create('module')))).toThrow(Error);

    expect(graph.ordered).toHaveLength(1);
    graph.ordered.forEach((mod) => {
      expect(mod).toBe(module);
    });
  });

  /** remove() */

  it('should return the removed module if it was present in the graph', () => {
    const graph = new ModuleGraph();

    MODULES.forEach((mod) => {
      graph.add(mod);
    });
    MODULES.forEach((mod, i) => {
      expect(graph.remove(mod.id)).toBe(mod);
      expect(graph.ordered).toHaveLength(MODULES.length - i - 1);
    });
  });

  it('should not change the a module array when the remove method is called with a id that is not registered', () => {
    const graph = new ModuleGraph();
    MODULES.forEach((mod) => {
      graph.add(mod);
    });

    for (let i = 0; i < 10; i++) {
      graph.remove(ModuleId.create(`${i}`));
      expect(graph.ordered).toHaveLength(MODULES.length);
      MODULES.forEach((mod, j) => {
        expect(graph.ordered[j]).toBe(mod);
      });
    }
  });

  it('should return undefined if a removed module is not present in the graph', () => {
    const graph = new ModuleGraph();
    MODULES.forEach((mod) => {
      expect(graph.remove(mod.id)).toBe(undefined);
    });
  });

  it('should keep the modules in order when removing a module', () => {
    const graph = new ModuleGraph();

    // biome-ignore lint/style/noNonNullAssertion: Module id is defined in the constants
    const removedModule = MODULES[2]!;
    expect(removedModule).toBeDefined();

    const modules = MODULES.filter((mod) => mod.id !== removedModule.id);

    MODULES.forEach((mod) => {
      graph.add(mod);
    });

    graph.remove(removedModule.id);
    modules.forEach((mod, i) => {
      expect(graph.ordered[i]).toBe(mod);
    });
  });

  // removed() + add()

  it('should free the id of the module during remove() allowing for modules with that id to be added again', () => {
    const graph = new ModuleGraph();

    MODULES.forEach((mod) => {
      graph.add(mod);
    });

    MODULES.forEach((mod) => {
      graph.remove(mod.id);
    });

    expect(graph.ordered).toHaveLength(0);

    MODULES.forEach((mod, index) => {
      graph.add(mod);
      expect(graph.ordered).toHaveLength(index + 1);
    });
  });

  // ordered + add()

  /** @todo - give a proper name to this once how the current iteration and
   * potentially the desired interaction of iteration + remove() are resolved
   */
  it('does something when calling add() whilst operating on the ordered modules', () => {
    const graph = new ModuleGraph();
    const additionalModules = MODULES.map((_, index) =>
      createDummyModule(ModuleId.create(`additional_module_${index}`))
    );

    MODULES.forEach((mod) => {
      graph.add(mod);
    });

    const visitedModules: EngineModule[] = [];
    let index = 0;
    for (const mod of graph.ordered) {
      const additionalModule = additionalModules[index];
      if (additionalModule) graph.add(additionalModule);
      visitedModules.push(mod);
      index++;
    }

    expect(visitedModules).toHaveLength(MODULES.length + additionalModules.length);
  });

  // ordered + remove()

  /** @todo - give a proper name to this once how the current iteration and
   * potentially the desired interaction of iteration + remove() are resolved
   */
  it('does something when calling remove() whilst operating on the ordered modules', () => {});

  it.todo('should order modules based on the modules that they are after');

  it.todo('should not throw if a module it is after is not present');

  it.todo('should order modules based on the modules they require');

  it.todo('should throw if a required module is not present');

  it.todo('should throw if a cycle is detected');
});
