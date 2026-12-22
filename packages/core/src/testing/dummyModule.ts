import { ModuleId } from '../core/modules/moduleId/index.js';

import type { EngineModule } from '../core/modules/module.types.js';

/**
 * A "dummy" module, intended for testing purposes to help reduce boiler plate code.
 *
 * The idea behind this class is you can initialize it and all of the fields are set to default
 * values so depending on what you are testing you can just set those values for the module
 *
 * This module always has the same {@link DummyModule.id} so if adding multiple instances of it to
 * the engine. Then it is recommended to manually set it's id to something else after initialization
 *
 * @example <caption>Using the module to test if the module was ticked</caption>
 * ```ts
 * const tickTestModule = new DummyModule();
 * module.tick = vi.fn();
 * module.tick();
 * expect(module.tick).toHaveBeenCalled();
 * ```
 *
 *
 * @example <caption>Switching out the id if multiple of this module are bound to the engine</caption>
 * ```ts
 * const module = new DummyModule();
 * module.id = ModuleId.create('module_2');
 * ```
 */
export class DummyModule implements EngineModule {
  public id = ModuleId.create('dummy');
  public requires: ModuleId[] = [];
  public tick = (): void => {};
  public dispose = (): void => {};
}
