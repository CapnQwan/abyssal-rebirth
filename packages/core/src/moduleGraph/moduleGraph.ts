import type { EngineModule, ModuleId } from '../modules/index.js';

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
  private _modules: EngineModule[] = [];

  /**
   * Live view into the graphs ordered modules.
   *
   * @todo - potentially update the docs for this depending on the test findings
   * This class guarantees no safety whilst operating on the ordered modules.
   * Whilst operating on this remove() and add() should not be called opting for
   * only calling them before or after any iteration logic has run
   *
   * @todo - address what would actually happen if someone breaks the rules so that
   * they are able to see "oh I have this issue because I iterated over order and removed modules"
   */
  public get ordered(): readonly EngineModule[] {
    return this._modules;
  }

  /**
   * Add a module to the graph.
   *
   * Currently the order for the modules is determined based on the
   * order they are added by. So add() just appends the module to the
   * end of the array.
   *
   * Only one module with the same id can be present in the graph at a
   * time. so calling add() for a module that is currently in the graph
   * will throw
   *
   * @param module - The {@link EngineModule} to add to the graph
   * @throws {Error} If a module with the same id already exists.
   */
  public add(module: EngineModule): void {
    if (this._modules.some((m) => m.id === module.id))
      throw new Error(`Module with id ${module.id} already exists.`);

    this._modules.push(module);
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
    const moduleIndex = this._modules.findIndex((mod) => mod.id === id);
    if (moduleIndex === -1) return undefined;
    const [module] = this._modules.splice(moduleIndex, 1);
    return module;
  }
}
