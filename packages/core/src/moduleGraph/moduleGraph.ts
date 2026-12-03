import type { EngineModule, ModuleId } from '../modules/index.js';

/**
 * The ModuleGraph for the engine. Used for ordering the modules so that
 * they are called in the correct order. depending on their dependencies.
 *
 * @todo - Add DAG support, currently the modules are added in the order they are added.
 */
export class ModuleGraph {
  /** The modules to be scheduled. */
  private _modules: EngineModule[] = [];

  public get ordered(): readonly EngineModule[] {
    return this._modules;
  }

  /**
   * Add a module to the graph.
   *
   * Only one module with the same id can be added to the graph.
   *
   * @todo - Add DAG support, currently the modules are added in the order they are added.
   *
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
   * @returns The removed module if it was found, otherwise undefined.
   */
  public remove(id: ModuleId): EngineModule | undefined {
    const module = this._modules.find((m) => m.id === id);
    if (!module) return undefined;
    this._modules = this._modules.filter((m) => m.id !== id);
    return module;
  }
}
