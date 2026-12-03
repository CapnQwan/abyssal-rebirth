import type { Clock, ClockBuilder } from './_types/clock.js';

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

  public start(): void {
    this._elapsedTime = 0;
  }

  public tick(): void {
    this._elapsedTime += this._deltaTimeMs;
  }

  /**
   * The delta time of the clock in milliseconds.
   * This is the fixed delta time of the clock in milliseconds.
   */
  public get deltaTimeMs(): number {
    return this._deltaTimeMs;
  }

  /**
   * The delta time of the clock in seconds.
   * This is the fixed delta time of the clock in seconds.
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

export function fixedClockBuilder(refreshRate: number): ClockBuilder {
  return () => new FixedClock(refreshRate);
}
