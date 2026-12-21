import type { Lifecycle, Tickable } from '@abyssal-rebirth/shared';
import type { ModuleId } from './moduleId.js';

/**
 * The shape that an engine module must take.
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
