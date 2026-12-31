import type { ModuleId } from './moduleId.types.js';

/**
 * Create a new branded module id.
 * preventing miss use of the value at a type level.
 *
 * @param id the unique identifier of the module
 * @returns a branded id
 */
export function create(id: string): ModuleId {
  return id as ModuleId;
}
