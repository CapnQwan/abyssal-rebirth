import type { ModuleId } from './modules/moduleId/index.js';

type ModuleTickFailure = { kind: 'moduleTick'; id: ModuleId };
type ModuleDisposalFailure = { kind: 'moduleDisposal'; id: ModuleId };

type DisposedCoreFailure = { kind: 'disposedCore'; source: 'start' | 'addModule' | 'removeModule' };
type RunningCoreFailure = { kind: 'runningCore'; source: 'addModule' | 'removeModule' };
type ProcessingTickFailure = { kind: 'processingTick'; source: 'addModule' | 'removeModule' };

export type EngineCoreFailure =
  | ModuleTickFailure
  | ModuleDisposalFailure
  | DisposedCoreFailure
  | RunningCoreFailure
  | ProcessingTickFailure;
