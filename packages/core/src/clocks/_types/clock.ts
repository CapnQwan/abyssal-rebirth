/**
 * The view of the clock. Used to expose the time related information to the engine.
 * in a immutable way.
 */
export interface ClockView {
  /** The delta time of the clock in milliseconds */
  readonly deltaTimeMs: number;
  /** The delta time of the clock in seconds */
  readonly deltaTime: number;
  /** The timestamp of the last tick in milliseconds */
  readonly timestamp: number;
  /** The elapsed time of the clock in milliseconds */
  readonly elapsedTime: number;
}

/**
 * The clock interface. Used to track the time elapsed since the last tick.
 * and all other time related information. platform specific implementations
 * are responsible for the actual implementation of the clock.
 */
export interface Clock extends ClockView {
  tick(): void;
  start(): void;
}
