import type { ModuleGraphFailure } from './moduleGraphFailures.types.js';

export class ModuleGraphError extends Error {
  public override readonly name = 'ModuleGraphError';
  public readonly failure: ModuleGraphFailure;

  public constructor(failure: ModuleGraphFailure, options?: ErrorOptions) {
    super(ModuleGraphError.describe(failure), options);
    this.failure = failure;
  }

  public static describe(failure: ModuleGraphFailure): string {
    switch (failure.kind) {
      case 'duplicateModule':
        return `Module ${failure.id} is already registered`;
      case 'missingDependency':
        return `Module ${failure.id} requires missing module ${failure.dependency}`;
      default:
        throw new Error('Invalid failure type');
    }
  }
}
