/**
 * A manual ticker for testing purposes.
 * This ticker is used to manually request a tick and step through the tick loop.
 */
export class ManualTicker {
  #requested: (() => void) | null = null;

  /**
   * Wether the manual ticker currently has a requested tick queues up
   */
  public get hasRequest(): boolean {
    return this.#requested !== null;
  }

  /**
   * Queues a tick request to be executed on the next step.
   * Pass to Core so that every tick cores scheduled tick is added to the queue.
   */
  public requestTick(callback: () => void): void {
    this.#requested = callback;
  }

  /**
   * Executes a requested tick if one has been queued.
   *
   * If no request was queued then this method will return early with the output of false to specify
   * that the request was not invoked
   *
   * Otherwise if there is a request queued then it will invoke the request, clearing it so that
   * {@link ManualTicker.hasRequest} now reports that there is no request and returns true to
   * specify the the step was successful
   *
   * @returns boolean - true if there was a request false if not
   */
  public step(): boolean {
    if (!this.#requested) return false;
    this.#requested();
    this.#requested = null;
    return true;
  }
}
