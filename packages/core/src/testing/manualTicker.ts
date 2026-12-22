/**
 * A manual ticker intended to testing purposes.
 *
 * This class queues requests, then allows for the requests to be manually stepped through.
 *
 * The manual ticker can easily be wired up to core by passing {@link ManualTicker.tickerRequest} as
 * EngineCores requestTick argument
 *
 * @example <caption>Wiring up with EngineCore</caption>
 * ```ts
 * const ticker = new ManualTicker();
 * const core = new EngineCore(fixedClockFactory(60), ticker.tickerRequest);
 * ```
 */
export class ManualTicker {
  #requested: (() => void) | null = null;

  /**
   * Wether the manual ticker currently has a requested tick queues up
   *
   * @returns whether a request is currently queued
   */
  public get hasRequest(): boolean {
    return this.#requested !== null;
  }

  /**
   * Creates a new callback for {@link ManualTicker.queuedRequest} where this class is already bound
   */
  public get tickerRequest(): (callback: () => void) => void {
    return this.queueRequest.bind(this);
  }

  /**
   * Queues a request to be executed on the next {@link ManualTicker.step}.
   *
   * Calling this whilst another request is queued will overwrite the previous queued request
   * replacing it with the new request
   */
  public queueRequest(callback: () => void): void {
    this.#requested = callback;
  }

  /**
   * Invoke a requested tick if one has been queued.
   *
   * If no request was queued then this method will return early with the output of false to specify
   * that the request was not invoked.
   *
   * Otherwise if there is a request queued then it will invoke the request, clearing it so that
   * {@link ManualTicker.hasRequest} now reports that there is no request and returns true to
   * specify the the step was successful
   *
   * This methods makes sure that the request is cleared before the actual request method is invoked
   * So that means that during the request {@link ManualTicker.hasRequest} should report false
   * unless a method was queued during the steps request
   *
   * This method will propagate any errors thrown from the request up so if the request can throw
   * then it's recommended to wrap this method in a try catch. It will still clear the queued method
   * if the queued request throws. If the queued request does throw, but prior to queueing throwing
   * it queued a requests then it will still be queued and can still be invoked via calling step()
   *
   * @returns true if there was a request false if not
   */
  public step(): boolean {
    if (this.#requested === null) return false;
    const request = this.#requested;
    this.#requested = null;
    request();
    return true;
  }
}
