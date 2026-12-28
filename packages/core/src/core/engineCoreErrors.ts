import type { EngineCoreFailure } from './engineCoreFailures.type.js';

export class EngineCoreError extends Error {
  public override readonly name = 'EngineCoreError';
  public readonly failure: EngineCoreFailure;
  public readonly cleanupErrors: unknown[] | undefined;

  public constructor(
    failure: EngineCoreFailure,
    cleanupErrors?: unknown[] | undefined,
    options?: ErrorOptions
  ) {
    super(EngineCoreError.describe(failure), options);
    this.failure = failure;
    this.cleanupErrors = cleanupErrors;
  }

  public static describe(failure: EngineCoreFailure): string {
    switch (failure.kind) {
      case 'moduleTick':
        return `Module ${failure.id} threw during tick`;
      case 'moduleDisposal':
        return `Module ${failure.id} threw during disposal`;
      case 'disposedCore':
        return `Illegal operation ${failure.source}. Core has been disposed`;
      case 'runningCore':
        return `Illegal operation ${failure.source}. Core is running`;
      case 'processingTick':
        return `Illegal operation ${failure.source}. A tick is currently being processed`;
      default:
        throw new Error('Invalid failure type');
    }
  }
}
