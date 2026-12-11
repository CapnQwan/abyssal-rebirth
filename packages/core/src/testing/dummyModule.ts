import { ModuleId } from '../modules/index.js';

import type { EngineModule } from '../modules/index.js';

export class DummyModule implements EngineModule {
  public id = ModuleId.create('dummy');
  public requires: ModuleId[] = [];
  public tickCount = 0;
  public tick = (): void => {};
  public initialize = (): void => {};
  public dispose = (): void => {};
}
