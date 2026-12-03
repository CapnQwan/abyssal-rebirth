/**
 * A manual ticker for testing purposes.
 * This ticker is used to manually request a tick and step through the tick loop.
 */
export class ManualTicker {
  private _requested: (() => void) | null = null;

  /**
   * Queues a tick request to be executed on the next step.
   * Pass to Core so that every tick cores scheduled tick is added to the queue.
   */
  public requestTick(callback: () => void): void {
    this._requested = callback;
  }

  /**
   * Executes the next tick request.
   * This should be called by the test runner to advance the tick loop.
   */
  public step(): void {
    if (!this._requested) return;
    this._requested();
    this._requested = null;
  }
}
