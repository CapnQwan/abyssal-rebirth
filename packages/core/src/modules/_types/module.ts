import type { Lifecycle, Tickable } from '@abyssal-rebirth/shared';
import type { ModuleId } from './moduleId.js';

export interface EngineModule extends Tickable, Lifecycle {
  /**
   * This modules unique identifier.
   * Modules registered against the engine must have a unique id.
   */
  id: ModuleId;
  /**
   * The ids of the modules that this module requires to run.
   *
   * @todo - This is intended to be used for sorting the modules which is not yet implemented.
   */
  requires: ModuleId[];
}
