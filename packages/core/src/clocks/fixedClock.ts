import type { Clock } from './_types/index.js';

export class FixedClock implements Clock {
  /** The delta time of the clock in milliseconds */
  private _deltaTimeMs: number = 0;
  /** The delta time of the clock in seconds */
  private _deltaTime: number;
  /** The timestamp of the last tick in milliseconds */
  private _timestamp = 0;
  /** The elapsed time of the clock in milliseconds */
  private _elapsedTime = 0;

  public constructor(refreshRate: number) {
    if (!(Number.isSafeInteger(refreshRate) && refreshRate > 0))
      throw new RangeError(`Invalid refresh rate, must be a positive interger, got ${refreshRate}`);

    this._deltaTimeMs = 1000 / refreshRate;
    this._deltaTime = this._deltaTimeMs / 1000;
  }

  public start(): void {
    this._elapsedTime = 0;
    this._timestamp = 0;
  }

  public tick(): void {
    this._elapsedTime += this._deltaTimeMs;
    this._timestamp += this._deltaTimeMs;
  }

  public get deltaTimeMs(): number {
    return this._deltaTimeMs;
  }

  public get deltaTime(): number {
    return this._deltaTime;
  }

  public get timestamp(): number {
    return this._timestamp;
  }

  public get elapsedTime(): number {
    return this._elapsedTime;
  }
}
