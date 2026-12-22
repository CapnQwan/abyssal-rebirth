import type { Lifecycle, Tickable } from '@abyssal-rebirth/shared';
import type { ModuleId } from './moduleId.js';

/**
 * The shape that every engine module must take.
 *
 * @note - the enforcement of the tick and initialize methods might be too much. I like the idea of
 * enforcing the dispose method as it forces that dispose method to at least be included in the
 * modules so hopefully this will prevent
 */
export interface EngineModule extends Tickable, Lifecycle {
  /**
   * This modules unique identifier.
   */
  id: ModuleId;
  /**
   * The ids of the modules that this module requires to run.
   */
  requires: ModuleId[];
}
