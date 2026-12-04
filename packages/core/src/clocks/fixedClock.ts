import type { Clock, ClockBuilder } from './_types/clock.js';

/**
 * A fixed clock that derives its delta time from a fixed refresh rate.
 *
 * Each tick the clock will increment the elapsed time by the delta time in milliseconds.
 *
 * This clock promises it's drift will not be more than a millisecond every hour.
 * This claim is just derived from something that sounds about right and might need further refinement.
 *
 * It also promises that the deltas will not drift by the same realtive value (1 / 3_600_000) which
 * may need further refinement too.
 */
class FixedClock implements Clock {
  /** The delta time of the clock in milliseconds */
  private _deltaTimeMs: number;
  /** The delta time of the clock in seconds */
  private _deltaTime: number;
  /** The elapsed time of the clock in milliseconds */
  private _elapsedTime = 0;

  public constructor(refreshRate: number) {
    /** @todo - should this be an interger? Or not? Okay for the mean time but something to think about */
    if (!(Number.isSafeInteger(refreshRate) && refreshRate > 0))
      throw new RangeError(`Invalid refresh rate, must be a positive integer, got ${refreshRate}`);

    this._deltaTimeMs = 1000 / refreshRate;
    this._deltaTime = this._deltaTimeMs / 1000;
  }

  /**
   * Resets the clock
   *
   * For the fixed clock this simply sets the elapsed time to 0
   */
  public reset(): void {
    this._elapsedTime = 0;
  }

  /**
   * Ticks the clock one step
   *
   * For the fixed clock this simplily just increments the elapsed time by the delta time in milliseconds
   */
  public tick(): void {
    this._elapsedTime += this._deltaTimeMs;
  }

  /**
   * The constant delta time of the clock in milliseconds.
   *
   * A constant value that is derived from the refresh rate.
   * 1000 / refreshRate
   */
  public get deltaTimeMs(): number {
    return this._deltaTimeMs;
  }

  /**
   * The constant delta time of the clock in seconds.
   *
   * A constant value that is derived from the delta time in milliseconds.
   * (1000 / refreshRate) / 1000
   */
  public get deltaTime(): number {
    return this._deltaTime;
  }

  /**
   * How much time has passed since the clock was started.
   * As this is a fixed clock, the elapsed time is derived from the number of ticks the clock has received.
   */
  public get elapsedTime(): number {
    return this._elapsedTime;
  }
}

/**
 * A factory function that creates a new fixed clock with the given refresh rate.
 *
 * This is the public interface for creating a fixed clock. helping to enforce the
 * idea the at the engine should be the only owner of the clock.
 *
 * @param refreshRate - The refresh rate of the clock in hertz, must be a positive integer
 * @returns A new fixed clock builder function
 */
export function fixedClockBuilder(refreshRate: number): ClockBuilder {
  return () => new FixedClock(refreshRate);
}
