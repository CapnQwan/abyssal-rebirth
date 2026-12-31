import { ModuleGraphError } from './moduleGraphErrors.js';

import type { EngineModule } from '../modules/module.types.js';
import type { ModuleId } from '../modules/moduleId/moduleId.types.js';

/**
 * The ModuleGraph for the engine.
 * Used for ordering the modules so that they are called in the correct order.
 *
 * Currently the module graph order is built in the same order that modules are added in.
 *
 * @todo - Add DAG support {@link https://github.com/CapnQwan/abyssal-rebirth/blob/main/docs/development/roadmap.md}
 */
export class ModuleGraph {
  /** The modules that have been registered to the graph */
  #modules: EngineModule[] = [];

  /**
   * Live view into the graphs ordered modules.
   *
   * This class does not guard against using {@link ModuleGraph.add} or {@link ModuleGraph.remove}
   * whilst iterating over ordered. Because of this {@link ModuleGraph.add} or
   * {@link ModuleGraph.remove} should only ever be called before or after iterating over ordered
   *
   * Because ordered is a live view of the modules array, using {@link ModuleGraph.add} will append
   * to the array. Causing the array to grow as you are iterating over it. Where as using
   * {@link ModuleGraph.remove} will shift the array potentially causing modules to be skipped
   * entirely.
   */
  public get ordered(): readonly EngineModule[] {
    return this.#modules;
  }

  /**
   * Add a module to the graph.
   *
   * Currently the order for the modules is determined based on the order they are added by. So this
   * method just appends the module to the end of the array.
   *
   * Only one module with the same id can be present in the graph at a time. so calling this method
   * with a module whose id id is already in the graph will thrown an error
   *
   * @param module - The {@link EngineModule} to add to the graph
   * @throws {ModuleGraphError} If a module with the same id already exists.
   */
  public add(module: EngineModule): void {
    if (this.#modules.some((m) => m.id === module.id))
      throw new ModuleGraphError({ kind: 'duplicateModule', id: module.id });
    this.#modules.push(module);
  }

  /**
   * Removes a module from the graph.
   *
   * This frees the id of the module allowing it to be registered via {@link ModuleGraph.add}
   * afterwards
   *
   * All other modules are left in place with any modules after the removed module being shifted
   * down. So all the modules should keep there order with the single module removed
   *
   * If there is no module with the same id present in the graph then
   * nothing is removed and it returns undefined.
   *
   * @param id - The id of the module that is to be removed if present
   * @returns The removed module if it was found, otherwise undefined.
   */
  public remove(id: ModuleId): EngineModule | undefined {
    const moduleIndex = this.#modules.findIndex((mod) => mod.id === id);
    if (moduleIndex === -1) return undefined;
    const [module] = this.#modules.splice(moduleIndex, 1);
    return module;
  }
}
