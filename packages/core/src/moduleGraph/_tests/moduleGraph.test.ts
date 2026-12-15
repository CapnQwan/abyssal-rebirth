import { describe, expect, it } from 'vitest';

import { ModuleId } from '../../modules/index.js';
import { DummyModule } from '../../testing/dummyModule.js';
import { ModuleGraph } from '../moduleGraph.js';

import type { EngineModule } from '../../modules/index.js';

const DUPLICATED_MODULE_NAMES = ['duplicate_id', 'duplicate_id', 'duplicate_id'];
const DUPLICATED_MODULE_IDS = DUPLICATED_MODULE_NAMES.map(ModuleId.create);

const MODULE_NAMES = ['module_a', 'module_b', 'module_c', 'module_d', 'module_e', 'module_f'];
const MODULE_IDS = MODULE_NAMES.map(ModuleId.create);

function createDummyModule(id: ModuleId): DummyModule {
  const module = new DummyModule();
  module.id = id;
  return module;
}

describe('moduleGraph', () => {
  /** Constructor() */
  it('should not have any registered modules right after construction', () => {
    expect(new ModuleGraph().ordered.length).toBe(0);
  });

  /** order */
  it('should be a live view into the module graph', () => {
    const modules: EngineModule[] = [];
    const graph = new ModuleGraph();
    const view = graph.ordered;

    expect(view).toEqual([]);
    for (const id of MODULE_IDS) {
      const module = createDummyModule(id);
      graph.add(module);
      modules.push(module);
      expect(view).toEqual(graph.ordered);
      expect(view).toEqual(modules);
    }

    for (const module of modules) {
      expect(graph.remove(module.id)).toBe(module);
      expect(view.length).toBe(graph.ordered.length);
      expect(view).toEqual(graph.ordered);
    }

    expect(view).toHaveLength(0);
    expect(graph.ordered).toHaveLength(0);
  });

  /** Add() */

  it('should append registered modules to the end of the modules array', () => {
    const graph = new ModuleGraph();
    expect(graph.ordered).toHaveLength(0);

    let i = 0;
    for (const id of MODULE_IDS) {
      i++;
      const module = createDummyModule(id);
      graph.add(module);
      expect(graph.ordered).toHaveLength(i);
      expect(graph.ordered[graph.ordered.length - 1]).toBe(module);
    }
  });

  it('should register the modules in order', () => {
    const graph = new ModuleGraph();
    for (const id of MODULE_IDS) graph.add(createDummyModule(id));

    const graphModuleIds = graph.ordered.map((mod) => mod.id);
    expect(graphModuleIds).toEqual(MODULE_IDS);
  });

  it('should throw if multiple modules with the same id are registered to it', () => {
    const graph = new ModuleGraph();
    expect(() =>
      DUPLICATED_MODULE_IDS.forEach((id) => {
        graph.add(createDummyModule(id));
      })
    ).toThrow();
  });

  /** remove() */

  it('should remove a module array when the remove method is called with a registered modules id', () => {
    const graph = new ModuleGraph();
    const modules: DummyModule[] = [];
    MODULE_IDS.forEach((id) => {
      const module = createDummyModule(id);
      modules.push(module);
      graph.add(module);
    });

    expect(graph.ordered).toHaveLength(MODULE_IDS.length);

    let i = 0;
    modules.forEach((module) => {
      i++;
      graph.remove(module.id);
      expect(graph.ordered).toHaveLength(MODULE_IDS.length - i);
    });
  });

  it('should not change the a module array when the remove method is called with a id that is not registered', () => {
    const graph = new ModuleGraph();
    MODULE_IDS.forEach((id) => {
      graph.add(createDummyModule(id));
    });

    expect(graph.ordered).toHaveLength(MODULE_IDS.length);

    for (let i = 0; i < 10; i++) {
      graph.remove(ModuleId.create(`${i}`));
      expect(graph.ordered).toHaveLength(MODULE_IDS.length);
    }
  });

  it('should return the removed module if it was present in the graph', () => {
    const graph = new ModuleGraph();
    const modules: DummyModule[] = [];
    MODULE_IDS.forEach((id) => {
      const module = createDummyModule(id);
      modules.push(module);
      graph.add(module);
    });
    modules.forEach((module) => {
      expect(graph.remove(module.id)).toBe(module);
    });
  });

  it('should return undefined if a removed module is not present in the graph', () => {
    const graph = new ModuleGraph();
    MODULE_IDS.forEach((id) => {
      expect(graph.remove(id)).toBe(undefined);
    });
  });

  it('should keep the modules in order when removing a module', () => {
    const graph = new ModuleGraph();
    let modules: DummyModule[] = [];

    MODULE_IDS.forEach((id) => {
      const module = createDummyModule(id);
      modules.push(module);
      graph.add(module);
    });

    // biome-ignore lint/style/noNonNullAssertion: Module id is defined in the constants
    const removedModule = modules[2]!;
    expect(removedModule).toBeDefined();
    graph.remove(removedModule.id);
    modules = modules.filter((module) => module.id !== removedModule.id);

    for (let i = 0; i < modules.length; i++) expect(graph.ordered[i]).toBe(modules[i]);
  });

  it.todo('should order modules based on the modules that they are after');

  it.todo('should not throw if a module it is after is not present');

  it.todo('should order modules based on the modules they require');

  it.todo('should throw if a required module is not present');

  it.todo('should throw if a cycle is detected');
});
