import type { EngineModule } from '../_types/module.js';

/**
 * The scheduler for the engine. Used for ordering the modules so that
 * they are called in the correct order. depending on their dependencies.
 */
export class Scheduler {
  /** The modules to be scheduled. */
  private _modules: EngineModule[] = [];

  public get modules(): readonly EngineModule[] {
    return this._modules;
  }

  public registerModule(module: EngineModule): void {
    // @todo - add DAG support
    this._modules.push(module);
  }
}
