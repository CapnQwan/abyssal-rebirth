import type { Clock, ClockFactory } from './_types/clock.js';

function validateRefreshRate(refreshRate: number): void {
  /** @todo - should this be an integer? Or not? Okay for the meantime but something to think about */
  if (!(Number.isSafeInteger(refreshRate) && refreshRate > 0))
    throw new RangeError(`Invalid refresh rate, must be a positive integer, got ${refreshRate}`);
}

/**
 * A fixed clock that derives its delta time from a fixed refresh rate.
 *
 * Each {@link Clock.tick} the clock will increment the elapsed time by the {@link Clock.deltaTimeMs}.
 *
 * Calling {@link Clock.reset} will set the elapsed time to 0.
 *
 * This clock promises its drift will not be more than a millisecond every hour.
 * This claim is just derived from something that sounds about right and might need further refinement.
 *
 * It also promises that the deltas will not drift by the same relative value (1 / 3_600_000) which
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
    validateRefreshRate(refreshRate);

    this._deltaTimeMs = 1000 / refreshRate;
    this._deltaTime = this._deltaTimeMs / 1000;
  }

  /**
   * Resets the clock
   *
   * Sets the elapsed time to 0.
   */
  public reset(): void {
    this._elapsedTime = 0;
  }

  /**
   * Ticks the clock one step
   *
   * Increments the elapsed time by the fixed delta time in milliseconds.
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
   * A constant value that is derived from the refresh rate.
   * (1000 / refreshRate) / 1000
   */
  public get deltaTime(): number {
    return this._deltaTime;
  }

  /**
   * How much time has passed since the clock was created or was last reset.
   *
   * the elapsed time is derived from the number of ticks the clock has received. incrementing
   * by the fixed delta each tick.
   *
   * the elapsed time should be reset to 0 when the clock is reset.
   *
   * The elapsed time is always in milliseconds.
   */
  public get elapsedTime(): number {
    return this._elapsedTime;
  }
}

/**
 * A factory function that creates a new method for creating a fixed clock with the given refresh rate.
 *
 * This is the public api for the creation of a fixed clock. helping to enforce external applications don't hold
 * references to the clock itself.
 *
 * @throws {RangeError} If the refresh rate is not a positive integer
 * @param refreshRate - The refresh rate of the clock in hertz, must be a positive integer
 * @returns A {@link ClockFactory} for creating a new fixed clock.
 */
export function fixedClockFactory(refreshRate: number): ClockFactory {
  validateRefreshRate(refreshRate);
  return () => new FixedClock(refreshRate);
}
