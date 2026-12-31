import type { ModuleId } from '../modules/moduleId/index.js';

type DuplicateModuleFailure = { kind: 'duplicateModule'; id: ModuleId };
type MissingDependencyFailure = { kind: 'missingDependency'; id: ModuleId; dependency: ModuleId };

export type ModuleGraphFailure = DuplicateModuleFailure | MissingDependencyFailure;
