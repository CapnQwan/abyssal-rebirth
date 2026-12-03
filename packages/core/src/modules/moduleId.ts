import type { ModuleId } from './_types/moduleId.js';

export function create(id: string): ModuleId {
  return id as ModuleId;
}
