import type { ModuleId } from './moduleId/index.js';

/**
 * The shape that every engine module must take.
 *
 * @note - the enforcement of the tick and initialize methods might be too much. I like the idea of
 * enforcing the dispose method as it forces that dispose method to at least be included in the
 * modules so hopefully this will prevent
 */
export interface EngineModule {
  /**
   * This modules unique identifier.
   *
   * ModuleId should be derived from the {@link ModuleId} namespace as ModuleId is a branded type
   * and it's namespace is meant to be the single point of entry for that type
   *
   * @example <caption>Creating A new module with a module id</caption>
   * ```ts
   * class ExampleClass implements EngineModule {
   *  public id: ModuleId = ModuleId.create('example_module');
   *  }
   * ```
   */
  id: ModuleId;

  /**
   * The ids of the modules that this module requires to run.
   *
   * If the module accesses another module, then that module should be added to the requires field
   * of the module that imports it
   */
  requires: ModuleId[];

  /**
   * The main entry point for modules.
   *
   * Called every frame so that the module is able to run it's main logic.
   */
  tick(): void;

  /**
   * Dispose of any resources that the module might be holding on to.
   *
   * Any event listeners should be cleared. Any resources that are no longer needed should and any
   * clean up logic that needs to run should be run during dispose()
   */
  dispose(): void;
}
